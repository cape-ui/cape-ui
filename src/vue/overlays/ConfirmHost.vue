<script setup>
import { computed, inject } from 'vue';
import Button from '../actions/Button.vue';
import Modal from './Modal.vue';
import { CONFIRM_KEY } from './confirm.js';
import { useTranslator } from '../context/translator.js';

const { t } = useTranslator();

const confirm = inject(CONFIRM_KEY, null);

const options = computed(() => confirm?.options.value ?? {});
const confirmVariant = computed(() => options.value.variant === 'danger' ? 'danger' : 'cta');
</script>

<template>
    <Modal
        v-if="confirm"
        :open="confirm.open.value"
        size="sm"
        :close-label="options.cancelLabel || t('Cancel')"
        @close="confirm.answer(false)"
    >
        <p
            v-if="options.title"
            class="cape-confirm__title text-sm font-semibold"
            :class="options.variant === 'danger' ? 'text-cape-danger-600 dark:text-cape-danger-400' : 'text-cape-neutral-900 dark:text-cape-neutral-100'"
            :data-variant="options.variant || undefined"
        >{{ options.title }}</p>

        <p v-if="options.message" class="cape-confirm__message whitespace-pre-line text-sm text-cape-neutral-700 dark:text-cape-neutral-300" :class="options.title ? 'mt-2' : ''">{{ options.message }}</p>

        <template #footer>
            <Button variant="secondary" size="sm" @click="confirm.answer(false)">{{ options.cancelLabel || t('Cancel') }}</Button>
            <Button :variant="confirmVariant" size="sm" @click="confirm.answer(true)">{{ options.confirmLabel || t('Confirm') }}</Button>
        </template>
    </Modal>
</template>
