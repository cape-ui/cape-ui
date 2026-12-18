<script setup>
import { computed, onBeforeUnmount, onMounted, reactive, watch } from 'vue';
import { Button, FormField, NumberField, Switch, TextField, useTranslator, useViewWidth } from '@cape-ui/cape-ui/vue';

/**
 * A view that is not a list: a settings page, a small dashboard, a form. Copy the folder, rename it after what it
 * shows, and replace the figures and fields. The view starts from the values it is given and emits what the person
 * wants stored — sending it, and reporting errors back, is the caller's.
 */
const props = defineProps({
    title: { type: String, required: true },
    description: { type: String, default: '' },
    /** @type {{ key: string, label: string, value: string, href?: string }[]} */
    figures: { type: Array, default: () => [] },
    /** @type {{ name: string, dailyGoal: number, notify: boolean }} */
    values: { type: Object, required: true },
    /** One sentence per field name, as the server reported it. */
    errors: { type: Object, default: () => ({}) },
    busy: { type: Boolean, default: false },
});

const emit = defineEmits(['save']);

const { t } = useTranslator();
const { root, rootStyle } = useViewWidth();

const form = reactive({ ...props.values });

watch(() => props.values, (next) => Object.assign(form, next));

const changed = computed(() => Object.keys(form).some((key) => form[key] !== props.values[key]));
const weeklyGoal = computed(() => (Number(form.dailyGoal) || 0) * 5);

function save() {
    if (changed.value && !props.busy) {
        emit('save', { ...form });
    }
}

function onKeydown(event) {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 's') {
        event.preventDefault();
        save();
    }
}

onMounted(() => window.addEventListener('keydown', onKeydown));
onBeforeUnmount(() => window.removeEventListener('keydown', onKeydown));
</script>

<template>
    <div ref="root" class="cape-view cape-free-view mx-auto flex w-full flex-col gap-4" :style="rootStyle">
        <header>
            <h1 class="text-2xl font-bold tracking-tight text-cape-neutral-950 dark:text-white">{{ title }}</h1>
            <p v-if="description" class="mt-1 max-w-prose text-sm text-cape-neutral-500 dark:text-cape-neutral-400">{{ description }}</p>
        </header>

        <section v-if="figures.length" class="grid gap-3" style="grid-template-columns: repeat(auto-fit, minmax(12rem, 1fr))">
            <component
                :is="figure.href ? 'a' : 'div'"
                v-for="figure in figures"
                :key="figure.key"
                :href="figure.href || undefined"
                class="rounded-cape-card bg-white p-4 ring-1 ring-cape-neutral-200 dark:bg-cape-neutral-900 dark:ring-white/10"
                :class="figure.href ? 'transition-colors duration-[var(--cape-duration-hover)] ease-out hover:bg-cape-neutral-50 dark:hover:bg-white/5' : ''"
            >
                <p class="text-sm text-cape-neutral-500 dark:text-cape-neutral-400">{{ figure.label }}</p>
                <p class="mt-1 text-2xl font-semibold tabular-nums text-cape-neutral-950 dark:text-white">{{ figure.value }}</p>
            </component>
        </section>

        <form class="rounded-cape-card bg-white p-4 ring-1 ring-cape-neutral-200 dark:bg-cape-neutral-900 dark:ring-white/10" @submit.prevent="save">
            <h2 class="text-sm font-semibold text-cape-neutral-950 dark:text-white">{{ t('Settings') }}</h2>

            <div class="mt-4 grid max-w-2xl items-end gap-4 sm:grid-cols-2">
                <FormField :label="t('Name')" :error="errors.name" required>
                    <TextField v-model="form.name" required />
                </FormField>

                <FormField :label="t('Daily goal')" :error="errors.dailyGoal" :description="t(':count per week', { count: weeklyGoal })">
                    <NumberField v-model="form.dailyGoal" :min="0" />
                </FormField>

                <label class="flex items-center gap-3 text-sm text-cape-neutral-700 sm:col-span-2 dark:text-cape-neutral-200">
                    <Switch v-model="form.notify" />
                    {{ t('Notify me when the goal is reached') }}
                </label>
            </div>

            <div class="mt-4 flex justify-end border-t border-cape-neutral-200 pt-4 dark:border-white/10">
                <Button type="submit" variant="cta" :loading="busy" :disabled="!changed">{{ t('Save changes') }}</Button>
            </div>
        </form>
    </div>
</template>
