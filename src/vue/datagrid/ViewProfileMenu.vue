<script setup>
import Icon from '../icons/Icon.vue';
import { computed, ref } from 'vue';
import FieldCaption from '../forms/FieldCaption.vue';
import IconButton from '../actions/IconButton.vue';
import Button from '../actions/Button.vue';
import Menu from '../overlays/Menu.vue';
import MenuGroup from '../overlays/MenuGroup.vue';
import MenuItem from '../overlays/MenuItem.vue';
import TextField from '../forms/TextField.vue';
import Tooltip from '../overlays/Tooltip.vue';
import { vRipple } from '../directives/ripple.js';
import { createViewProfileMenu } from '../../core/datagrid/viewProfileMenu.js';
import { useController } from '../composables/useController.js';
import { useTranslator } from '../context/translator.js';

const props = defineProps({
    /**
     * The stored views of the person, in the order of the list.
     *
     * @type {Array<{ ref: string, name: string, is_default?: boolean }>}
     */
    profiles: { type: Array, required: true },
    /**
     * The open view. One that is not `owned` came through a link of somebody else and can only be saved as a new one.
     *
     * @type {{ ref: string, name: string, owned: boolean }|null}
     */
    active: { type: Object, default: null },
    /** The table no longer matches the active view: the name gets an asterisk and saving is offered. */
    changed: { type: Boolean, default: false },
    /** With no view active: the table differs from its default, so there is something to save as a new view. */
    dirty: { type: Boolean, default: false },
    /** Locks the button that confirms a name while a view is being saved. */
    busy: { type: Boolean, default: false },
    /** Replaces single texts of the menu. Keys: menu, save, saveAsNew, update, rename, remove, reset, shared, yours, changed, placeholder, empty, setDefault, unsetDefault, defaultTitle. */
    labels: { type: Object, default: () => ({}) },
});

const emit = defineEmits([
    /** A stored view was picked in the list. Carries that view. */
    'apply',
    /** The cross on the pill of the open view was clicked, to leave the view. */
    'reset',
    /** A name for a new view was confirmed, by "Save view" or "Save as new". Carries the trimmed name. */
    'save',
    /** "Save changes" was picked, to overwrite the open view with the current state. */
    'update',
    /** A new name for the open view was confirmed. Carries the trimmed name. */
    'rename',
    /** "Delete" was picked for the open view. */
    'remove',
    /** "Set as default" was picked for the open view. */
    'set-default',
    /** "Unset default" was picked for the open view, which is the default. */
    'unset-default',
]);

const { t } = useTranslator();

const nameInput = ref(null);

const text = computed(() => ({
    menu: props.labels.menu || t('Views'),
    save: props.labels.save || t('Save view'),
    saveAsNew: props.labels.saveAsNew || t('Save as new'),
    update: props.labels.update || t('Save changes'),
    rename: props.labels.rename || t('Rename'),
    remove: props.labels.remove || t('Delete'),
    reset: props.labels.reset || t('Reset view'),
    shared: props.labels.shared || t('Shared with you'),
    yours: props.labels.yours || t('Your views'),
    changed: props.labels.changed || t('unsaved'),
    placeholder: props.labels.placeholder || t('Name this view'),
    empty: props.labels.empty || t('No saved views yet. Apply filters or change the sort order, then save the current view.'),
    setDefault: props.labels.setDefault || t('Set as default'),
    unsetDefault: props.labels.unsetDefault || t('Unset default'),
    defaultTitle: props.labels.defaultTitle || t('Default view'),
}));

const { controller, view } = useController(createViewProfileMenu, {
    read: () => props,
    emit,
    elements: { nameInput: () => nameInput.value },
});

const shared = computed(() => view.value.shared);
const canSave = computed(() => view.value.canSave);

const saveLabel = computed(() => (props.active ? text.value.saveAsNew : text.value.save));
</script>

<template>
    <div class="cape-view-profile-menu view-profile-menu relative">
        <Menu :open="view.open" @update:open="controller.setOpen" width="content" :min-width="208" :max-height="420" :label="text.menu">
            <template #trigger="{ toggle, open: shown }">
                <IconButton
                    v-if="!active"
                    :label="text.menu"
                    size="lg"
                    :variant="shown ? 'active' : 'quiet'"
                    :tooltip="false"
                    @click="toggle"
                >
                    <Icon name="cape:solid:views" />
                </IconButton>

                <div
                    v-else
                    v-ripple
                    class="relative flex h-cape-control max-w-[18rem] items-center overflow-hidden rounded-full bg-cape-primary-500/10 pl-2.5 pr-1 text-sm font-medium text-cape-primary-700 transition-colors dark:text-cape-primary-300"
                >
                    <!-- The whole pill ripples when the name is pressed; the reset button stops the press so it only ripples itself. -->
                    <button
                        type="button"
                        @click="toggle"
                        :aria-label="active.name"
                        class="flex h-cape-control min-w-0 flex-1 items-center gap-1.5 rounded-full pr-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cape-primary-500"
                    >
                        <Icon name="cape:solid:views" class="h-4 w-4 shrink-0 opacity-70" />

                        <!-- The mark sits against the name the way an editor writes it, so it reads as
                             belonging to this view rather than as a second control beside it. -->
                        <span class="flex min-w-0 items-center">
                            <!-- The name of the open view in the pill. -->
                            <slot name="label" :name="active.name">
                                <span class="min-w-0 truncate">{{ active.name }}</span>
                            </slot>

                            <Tooltip v-if="changed" :text="text.changed">
                                <span class="shrink-0 pl-0.5 text-base leading-none" :aria-label="text.changed">*</span>
                            </Tooltip>
                        </span>
                    </button>

                    <IconButton
                        :label="text.reset"
                        size="xs"
                        variant="plain"
                        :tooltip="false"
                        class="hover:bg-cape-primary-500/20"
                        @pointerdown.stop
                        @click.stop="emit('reset'); controller.close();"
                    >
                        <Icon name="cape:solid:x-mark" />
                    </IconButton>
                </div>
            </template>

            <div class="max-w-[22rem]">
                <!-- Typing a name must not reach the menu, which would read every letter as a jump to an entry. -->
                <div v-if="view.naming" class="cape-view-profile-menu__naming flex flex-col gap-2 p-2" @keydown.stop>
                    <TextField
                        ref="nameInput"
                        :model-value="view.draft"
                        @update:model-value="controller.setDraft"
                        size="sm"
                        maxlength="60"
                        :placeholder="text.placeholder"
                        @keydown.enter.prevent="controller.confirmName()"
                        @keydown.esc.prevent="controller.close()"
                    />
                    <Button variant="cta" size="sm" full-width :disabled="busy || view.draft.trim() === ''" @click="controller.confirmName()">{{ view.renaming ? text.rename : saveLabel }}</Button>
                </div>

                <template v-else>
                    <div
                        v-if="!profiles.length && !shared && !canSave && !(active && !shared)"
                        class="px-3 py-3 text-xs leading-relaxed text-cape-neutral-500 dark:text-cape-neutral-400"
                    >{{ text.empty }}</div>

                    <MenuGroup v-if="profiles.length" :label="text.yours">
                        <MenuItem v-for="profile in profiles" :key="profile.ref" :checked="active?.ref === profile.ref" @click="controller.pick(profile)">
                            <span class="min-w-0 flex-1 truncate">{{ profile.name }}</span>
                            <Icon name="cape:solid:star"
                                v-if="profile.is_default"
                                :aria-label="text.defaultTitle"
                                class="h-3.5 w-3.5 shrink-0 text-cape-warning-400" />
                        </MenuItem>
                    </MenuGroup>

                    <MenuGroup v-if="shared" :label="text.shared">
                        <MenuItem :checked="true" keep-open>
                            <span class="min-w-0 flex-1 truncate">{{ active.name }}</span>
                        </MenuItem>
                    </MenuGroup>

                    <div
                        v-if="canSave || (active && !shared)"
                        class="cape-view-profile-menu__actions"
                        :class="profiles.length || shared ? 'mt-1 border-t border-cape-neutral-100 pt-1 dark:border-white/10' : ''"
                    >
                        <MenuItem v-if="changed && active && !shared" @click="emit('update')">{{ text.update }}</MenuItem>
                        <MenuItem v-if="canSave" keep-open @click="controller.askSave()">{{ saveLabel }}</MenuItem>

                        <template v-if="active && !shared">
                            <MenuItem @click="emit(active.is_default ? 'unset-default' : 'set-default')">{{ active.is_default ? text.unsetDefault : text.setDefault }}</MenuItem>
                            <MenuItem keep-open @click="controller.askRename()">{{ text.rename }}</MenuItem>
                            <MenuItem variant="danger" @click="emit('remove')">{{ text.remove }}</MenuItem>
                        </template>
                    </div>
                </template>
            </div>
        </Menu>
    </div>
</template>
