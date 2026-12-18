import { createReactions } from '../state/reactions.js';
import { deferred } from '../state/store.js';
import { fitRows } from './autoGrow.js';

const COMPOSITION_GRACE = 50;

export function sendsOnEnter(event, submitOnEnter) {
    const modifier = event.metaKey || event.ctrlKey;

    return submitOnEnter ? !modifier && !event.shiftKey && !event.altKey : Boolean(modifier);
}

export function isComposing(event) {
    return Boolean(event.isComposing) || event.keyCode === 229;
}

export function createChatPrompt({ read, emit, elements = {}, afterRender = deferred }) {
    let compositionJustEnded = false;
    let compositionTimer;
    let focusTimer;

    function fit() {
        fitRows(elements.field?.(), read().maxRows);
    }

    function input(event) {
        emit('update:modelValue', event.target.value);
        fit();
    }

    function submit() {
        if (read().modelValue.trim() !== '') {
            emit('submit');
        }
    }

    function keydown(event) {
        if (event.key === 'Escape') {
            elements.field?.()?.blur();

            return;
        }

        if (event.key !== 'Enter') {
            return;
        }

        if (!sendsOnEnter(event, read().submitOnEnter) || compositionJustEnded || isComposing(event)) {
            return;
        }

        event.preventDefault();
        submit();
    }

    // Safari fires the Enter that confirms a composed word after compositionend, so that key must not send.
    function compositionEnd() {
        clearTimeout(compositionTimer);
        compositionJustEnded = true;
        compositionTimer = setTimeout(() => {
            compositionJustEnded = false;
        }, COMPOSITION_GRACE);
    }

    const reactions = createReactions();

    reactions.onSetting([() => read().modelValue, () => read().maxRows], () => afterRender(fit));

    function mount() {
        fit();

        if (read().autofocus) {
            focusTimer = setTimeout(() => elements.field?.()?.focus());
        }
    }

    function destroy() {
        clearTimeout(compositionTimer);
        clearTimeout(focusTimer);
    }

    return { view: () => ({}), subscribe: () => () => {}, mount, destroy, observed: reactions.observed, sync: reactions.sync, fit, input, submit, keydown, compositionEnd };
}
