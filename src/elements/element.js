import { createApp, h, nextTick, reactive, ref, shallowRef, toRaw, unref } from 'vue';
import { PARK_TAG, captureSlots, copiedSlots, parkFor, slotsFrom } from './domSlot.js';
import { patternSlots, takePatterns } from './pattern/patternSlots.js';
import { camel, emittedNames, formValues, kebab, listenerName, valueOfAttribute } from './values.js';

const KEPT_ON_THE_ELEMENT = new Set(['id', 'slot', 'hidden']);
const FOCUSABLE = 'input, select, textarea, button, a[href], [tabindex]';

// Native events that pass through the element on their own; a component saying the same must not reach a listener twice.
const PASSING = ['click', 'input', 'change', 'submit'];

let started = 0;

function defaultOf(prop) {
    const preset = prop && typeof prop === 'object' && !Array.isArray(prop) ? prop.default : undefined;

    return typeof preset === 'function' && prop.type !== Function ? preset() : preset;
}
const NAMED_CONTROL = 'input[name], select[name], textarea[name]';

const SHEET_ID = 'cape-elements';

const registered = new Set();

export function isRegistered(tag) {
    return registered.has(tag);
}

function waitingPlace(element) {
    for (let node = element; node; node = node.parentNode ?? node.host) {
        if (node.capeProvides) {
            return null;
        }

        if (node !== element && (node.localName === PARK_TAG || (registered.has(node.localName) && !node.capeTaken))) {
            return node;
        }
    }

    return null;
}

function providedAround(element) {
    for (let node = element; node; node = node.parentNode ?? node.host) {
        if (node.capeProvides) {
            return node.capeProvides;
        }
    }

    return null;
}

function isRequired(prop) {
    return Boolean(prop && typeof prop === 'object' && !Array.isArray(prop) && prop.required);
}

/**
 * Makes an HTML element of a Vue component. Its options are attributes and properties of the
 * same names, what stands between its tags fills its slots, what it emits leaves as events, and a
 * value it holds follows the element the way the value of an input does.
 *
 * `read(element)` may turn markup between the tags into options before the slots are taken;
 * `setup(app)` prepares every application an element starts. `like` names the component whose
 * options and events the element has, for a component that only passes them on to another.
 *
 * @param {object} Component
 * @param {{read?: (element: HTMLElement) => object, setup?: (app: object) => void}} [options]
 */
export function elementOf(Component, { read = null, setup = () => {}, like = Component } = {}) {
    const declared = like.props ?? {};
    const names = Object.keys(declared);
    const needed = names.filter((name) => isRequired(declared[name]));
    const holdsValue = names.includes('modelValue');
    const events = emittedNames(like.emits);
    const attributeOf = Object.fromEntries(names.map((name) => [kebab(name), name]));

    if (holdsValue && !names.includes('value')) {
        attributeOf.value = 'modelValue';
    }

    class CapeElement extends HTMLElement {
        static observedAttributes = Object.keys(attributeOf);

        constructor() {
            super();
            this.capeProps = reactive({});
            this.capeAttributes = ref(0);
            this.capeNeedsInput = ref(false);
            this.capeSlots = null;
            this.capePatterns = {};
            this.capePark = shallowRef(null);
            this.capeInner = shallowRef(null);
            this.capeApp = null;
            this.capeTaken = false;
        }

        connectedCallback() {
            // Reached late for an element its outer one has just taken out of the page: it starts once it is shown.
            if (!this.isConnected || this.capeApp) {
                return;
            }

            const waiting = waitingPlace(this);

            // Parked content is read already, so what it holds, such as a selected option, is known before it is first shown.
            if (waiting?.localName === PARK_TAG && !this.capeTaken) {
                this.capeTake();
            }

            if (waiting) {
                return;
            }

            if (!this.capeTaken) {
                this.capeTake();
            }

            this.capeStart();
        }

        // An element missing an option it cannot do without waits for it, so a script may hand it over after the markup.
        capeStart() {
            if (!this.capeApp && this.capeTaken && this.isConnected && needed.every((name) => this.capeProps[name] !== undefined)) {
                this.capeMount();
            }
        }

        disconnectedCallback() {
            nextTick(() => {
                if (!this.isConnected && this.capeApp) {
                    this.capeApp.unmount();
                    this.capeApp = null;
                }
            });
        }

        attributeChangedCallback(attribute, before, text) {
            const name = attributeOf[attribute];

            if (attribute === 'title' && text === null && this.capeKeepsTitle) {
                return;
            }

            this.capeProps[name] = valueOfAttribute(text, declared[name], attribute === 'value' || attribute === 'model-value');
            this.capeStart();
        }

        capeTake() {
            [...names, 'value'].filter((name) => Object.hasOwn(this, name)).forEach((name) => {
                const early = this[name];

                delete this[name];
                this[name] = early;
            });

            // A `title` left on the element would show as the browser's tooltip over everything in it.
            if (names.includes('title') && this.hasAttribute('title')) {
                this.capeKeepsTitle = true;
                this.removeAttribute('title');
            }

            Object.assign(this.capeProps, read?.(this, declared) ?? {});
            this.capePatterns = takePatterns(this);
            this.capeSlots = captureSlots(this);
            this.capePark.value = parkFor(this, this.capeSlots);
            this.capeInitial = this.capeProps.modelValue;
            this.capeWatch();
        }

        capeWatch() {
            this.capeTaken = true;
            new MutationObserver(() => this.capeAttributes.value++).observe(this, { attributes: true });
            this.capePassing = {};
            PASSING.forEach((type) => this.addEventListener(type, (event) => {
                if (event.isTrusted || event.target !== this) {
                    this.capePassing[type] = event;
                    setTimeout(() => {
                        this.capePassing[type] = null;
                    });
                }
            }, true));

            if (events.includes('click')) {
                this.addEventListener('click', (event) => this.capeKeepOwnClick(event), true);
            }
        }

        // As in Vue, a component that tells of its own click is heard only when it does: a click on the chevron of a split button is none.
        capeKeepOwnClick(event) {
            const drawn = [...this.children].find((child) => child.contains(event.target));

            if (!drawn) {
                return;
            }

            this.capeSaidClick = false;
            drawn.addEventListener('click', (passing) => {
                if (passing === event && !this.capeSaidClick) {
                    event.stopPropagation();
                }
            }, { once: true });
        }

        capeMount() {
            const element = this;
            const outer = providedAround(this);

            this.capeApp = createApp({ render: () => element.capeDraw() });
            setup(this.capeApp, this);
            this.capeApp.config.idPrefix = `cape-${++started}`;

            if (outer) {
                Object.setPrototypeOf(this.capeApp._context.provides, outer);
            }

            this.capeApp.mount(this);
            this.append(this.capePark.value);
            this.capeExpose();
            this.closest('form')?.addEventListener('reset', this.capeReset ??= () => {
                this.capeProps.modelValue = this.capeInitial;
            });
            nextTick(() => {
                this.capeNeedsInput.value = holdsValue && this.hasAttribute('name') && !this.querySelector(NAMED_CONTROL);
            });
        }

        // A second one of this element for a slot that is drawn twice; what it tells is told on this one too.
        capeCopy(copy) {
            const twin = document.createElement(this.localName);

            [...this.attributes].forEach((attribute) => twin.setAttribute(attribute.name, attribute.value));
            twin.removeAttribute('id');
            Object.assign(twin.capeProps, toRaw(this.capeProps));
            twin.capePatterns = this.capePatterns;
            twin.capeSlots = copiedSlots(this.capeSlots ?? captureSlots(this.cloneNode(true)), copy);
            twin.capePark.value = parkFor(twin, twin.capeSlots);
            twin.capeInitial = this.capeInitial;
            twin.capeTwinOf = this;
            twin.capeWatch();

            return twin;
        }

        capeExpose() {
            Object.keys(this.capeInner.value?.$.exposed ?? {}).filter((name) => !(name in this)).forEach((name) => {
                Object.defineProperty(this, name, { configurable: true, get: () => unref(this.capeInner.value?.$.exposed?.[name]) });
            });
        }

        // The element itself has no box; what asks where it stands, such as a popover anchored to it, means what it draws.
        getBoundingClientRect() {
            const drawn = [...this.children].find((child) => child.localName !== PARK_TAG);

            return drawn ? drawn.getBoundingClientRect() : super.getBoundingClientRect();
        }

        focus(options) {
            this.querySelector(FOCUSABLE)?.focus(options);
        }

        capePasses(type) {
            const native = this.capePassing?.[type];

            return Boolean(native) && !native.cancelBubble;
        }

        capePassedOn() {
            this.capeAttributes.value;

            return Object.fromEntries([...this.attributes]
                .filter((attribute) => !(attribute.name in attributeOf) && !KEPT_ON_THE_ELEMENT.has(attribute.name) && !attribute.name.startsWith('cape-') && !attribute.name.startsWith('data-v-'))
                .map((attribute) => [attribute.name, attribute.value]));
        }

        capeGiven() {
            return Object.fromEntries(Object.entries(this.capeProps).filter(([, value]) => value !== undefined));
        }

        capeListeners() {
            return Object.fromEntries(events.map((event) => [listenerName(event), (...sent) => this.capeHeard(event, sent)]));
        }

        capeHeard(event, sent) {
            const kept = event.startsWith('update:') ? event.slice(7) : null;

            if (kept && names.includes(kept)) {
                this.capeProps[kept] = sent[0];
            }

            if (event === 'close' && names.includes('open')) {
                this.capeProps.open = false;
            }

            if (event === 'click') {
                this.capeSaidClick = true;
            }

            const told = sent.map((part) => toRaw(part));

            this.capeTwinOf?.capeHeard(event, sent);

            if (!this.capePasses(event)) {
                this.dispatchEvent(new CustomEvent(event, { detail: told.length > 1 ? told : told[0] }));
            }

            // Typing into a field inside already tells of itself, as an input does; a pick from a list tells nothing on its own.
            if (kept === 'modelValue' && !this.capePasses('input') && !this.capePasses('change')) {
                this.dispatchEvent(new Event('input', { bubbles: true }));
                this.dispatchEvent(new Event('change', { bubbles: true }));
            }
        }

        // A select cleared again holds the value it has for "nothing picked"; a form gets no entry for it, as before the first pick.
        capeEntries() {
            const value = this.capeProps.modelValue;

            return names.includes('emptyValue') && value === this.emptyValue ? [] : formValues(value);
        }

        capeFilled() {
            const written = slotsFrom(this.capeSlots, this.capePark.value);

            return { ...written, ...patternSlots(this.capePatterns, written) };
        }

        capeDraw() {
            const drawn = h(Component, { ...this.capePassedOn(), ...this.capeGiven(), ...this.capeListeners(), ref: this.capeInner }, this.capeFilled());

            if (!this.capeNeedsInput.value) {
                return drawn;
            }

            return [drawn, ...this.capeEntries().map((value) => h('input', { type: 'hidden', name: this.getAttribute('name'), value }))];
        }
    }

    names.forEach((name) => {
        Object.defineProperty(CapeElement.prototype, name, {
            configurable: true,
            get() {
                return this.capeProps[name] ?? defaultOf(declared[name]) ?? (name === 'modelValue' ? this.emptyValue : undefined);
            },
            set(value) {
                this.capeProps[name] = value;
                this.capeStart?.();
            },
        });
    });

    if (attributeOf.value === 'modelValue') {
        Object.defineProperty(CapeElement.prototype, 'value', {
            configurable: true,
            get() {
                return this.modelValue;
            },
            set(value) {
                this.capeProps.modelValue = value;
            },
        });
    }

    return CapeElement;
}

/** Defines the elements together, so one written inside another waits for the outer one whichever is defined first. */
export function defineElements(elements) {
    Object.keys(elements).forEach((tag) => registered.add(tag));

    if (!document.getElementById(SHEET_ID)) {
        const sheet = document.createElement('style');

        sheet.id = SHEET_ID;
        sheet.textContent = `${Object.keys(elements).join(',')}{display:contents}`;
        document.head.append(sheet);
    }

    Object.entries(elements).forEach(([tag, Element]) => {
        if (!customElements.get(tag)) {
            customElements.define(tag, Element);
        }
    });
}
