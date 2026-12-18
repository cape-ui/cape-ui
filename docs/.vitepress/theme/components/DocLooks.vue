<script setup>
import { computed, ref } from 'vue';
import * as library from '@cape-ui/cape-ui/vue';
import Named from './Named.vue';

const props = defineProps({
    component: { type: String, required: true },
    axis: { type: String, required: true },
    values: { type: Array, required: true },
    /** When each value fits, keyed by value. */
    usage: { type: Object, default: () => ({}) },
    /** @type {{ props: object, shapeProps: object, content: string, icon: string, class: string, wide: boolean, trigger: string, options: Record<string, object>, model?: unknown, empty?: unknown }} */
    config: { type: Object, required: true },
});

const copy = (value) => (value === undefined ? undefined : JSON.parse(JSON.stringify(value)));

const value = ref(copy(props.config.model));
const empty = ref(copy(props.config.empty));
const opened = ref(null);

const hasModel = props.config.model !== undefined;
const explained = Object.keys(props.usage).length > 0;
const showsEmpty = props.axis === 'variant' && props.config.empty !== undefined;

const shared = {
    ...props.config.props,
    ...(props.axis === 'shape' ? props.config.shapeProps : {}),
    ...(props.config.class ? { class: props.config.class } : {}),
};

function ownOf(name) {
    if (props.axis === 'option') {
        return props.config.options[name];
    }

    return props.axis === 'state' ? { [name]: true } : { [props.axis]: name };
}

const groups = computed(() => props.values.flatMap((name) => {
    const set = { name, own: ownOf(name), model: value };
    const members = showsEmpty ? [set, { ...set, name: `${name}, empty`, model: empty }] : [set];

    return explained ? [{ name, members }] : members.map((member) => ({ name: member.name, members: [member] }));
}));

function bound(item) {
    if (props.config.trigger) {
        return { ...shared, ...item.own, open: opened.value === item.name, onClose: () => { opened.value = null; } };
    }

    if (!hasModel) {
        return { ...shared, ...item.own };
    }

    return {
        ...shared,
        ...item.own,
        modelValue: item.model.value,
        'onUpdate:modelValue': (next) => { item.model.value = next; },
    };
}
</script>

<template>
    <div
        :class="config.wide ? 'space-y-4' : explained ? 'doc-looks-explained' : 'flex flex-wrap items-end gap-x-8 gap-y-4'"
        :data-axis="axis"
    >
        <Named v-for="group in groups" :key="group.name" :name="group.name" :hint="usage[group.name] ?? ''" :wide="config.wide">
            <div :class="group.members.length > 1 ? 'flex flex-wrap items-center gap-3' : 'contents'">
                <template v-for="item in group.members" :key="item.name">
                    <library.Button v-if="config.trigger" variant="outlined" @click="opened = item.name">{{ config.trigger }}</library.Button>
                    <component :is="library[component]" v-if="config.icon || config.content" v-bind="bound(item)">
                        <library.Icon v-if="config.icon" :name="config.icon" />
                        <template v-else>{{ config.content }}</template>
                    </component>
                    <component :is="library[component]" v-else v-bind="bound(item)" />
                </template>
            </div>
        </Named>
    </div>
</template>
