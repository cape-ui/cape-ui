<script setup>
import Icon from '../icons/Icon.vue';
import { ref } from 'vue';
import { createCodeBlock } from '../../core/layout/codeBlock.js';
import { useController } from '../composables/useController.js';
import IconButton from '../actions/IconButton.vue';
import { useTranslator } from '../context/translator.js';

const props = defineProps({
    /** The source as plain text. Shown as it is unless the default slot brings highlighted markup; always what the copy button copies. */
    code: { type: String, default: '' },
    /** Shown in the header, beside the file name. */
    language: { type: String, default: null },
    /** Shown in the header, before the language. */
    filename: { type: String, default: null },
    /** Shows the copy button. */
    copyable: { type: Boolean, default: true },
});

const { t } = useTranslator();

const body = ref(null);

const { controller, view } = useController(createCodeBlock, { read: () => props, elements: { body: () => body.value } });
</script>

<template>
    <div
        class="cape-code-block relative overflow-hidden rounded-cape-card bg-cape-neutral-900 text-cape-neutral-100 ring-1 ring-cape-neutral-900 dark:bg-cape-neutral-950 dark:text-cape-neutral-100 dark:ring-white/10"
        :data-language="language || undefined"
        data-prose-reset
    >
        <div
            v-if="filename || language"
            class="cape-code-block__header flex h-11 items-center gap-3 border-b border-white/10 pl-4 pr-12 text-xs text-cape-neutral-400 dark:border-white/10 dark:text-cape-neutral-400"
        >
            <span v-if="filename" class="cape-code-block__filename min-w-0 truncate font-mono text-cape-neutral-200 dark:text-cape-neutral-200">{{ filename }}</span>
            <span v-if="language" class="cape-code-block__language ml-auto shrink-0 font-medium uppercase tracking-wide">{{ language }}</span>
        </div>

        <div
            ref="body"
            class="cape-code-block__body scheme-dark overflow-x-auto p-4 font-mono text-[13px] leading-6 [&_pre]:m-0 [&_pre]:bg-transparent! [&_pre]:p-0 [&_pre]:font-mono"
            :class="copyable && !(filename || language) ? 'pr-14' : ''"
        >
            <!-- Highlighted markup, usually a `pre` with coloured spans; wins over `code` for what is shown, not for what is copied. -->
            <slot>
                <pre class="cape-code-block__pre"><code>{{ code }}</code></pre>
            </slot>
        </div>

        <div
            v-if="copyable"
            class="cape-code-block__copy absolute right-1 rounded-full bg-cape-neutral-900 dark:bg-cape-neutral-950"
            :class="filename || language ? 'top-1' : 'top-2.5'"
            :data-state="view.copied ? 'copied' : 'idle'"
        >
            <IconButton
                size="lg"
                variant="plain"
                :label="view.copied ? t('Copied') : t('Copy')"
                class="text-cape-neutral-400 hover:bg-white/10 hover:text-white active:bg-white/15 dark:text-cape-neutral-400 dark:hover:bg-white/10 dark:hover:text-white dark:active:bg-white/15"
                @click="controller.copy"
            >
                <Icon name="cape:solid:check-mark" v-if="view.copied" />
                <Icon name="cape:solid:copy" v-else />
            </IconButton>
        </div>
    </div>
</template>
