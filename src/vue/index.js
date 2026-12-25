// ----- Setup -----
export { cape } from './plugin.js';
export { defaultTheme, defineTheme, mergeTheme, provideTheme, resolveTheme, useTheme, THEME_KEY } from './context/theme.js';
export { provideTranslator, useTranslator, TRANSLATOR_KEY } from './context/translator.js';
export { provideButtonDefaults, useButtonDefaults, BUTTON_DEFAULTS_KEY } from './context/buttonDefaults.js';
export { provideCardDefaults, useCardDefaults, CARD_DEFAULTS_KEY } from './context/cardDefaults.js';
export { provideTeleportTarget, useTeleportTarget, TELEPORT_TARGET_KEY } from './context/teleportTarget.js';
export { provideHttpClient, useHttpClient, HTTP_CLIENT_KEY } from './context/http.js';
export { provideViewState, useViewState, VIEW_STATE_KEY } from './context/viewState.js';
export { provideNavigator, useNavigator, NAVIGATOR_KEY } from './context/navigator.js';

// ----- Actions -----
export { default as Button } from './actions/Button.vue';
export { default as ButtonGroup } from './actions/ButtonGroup.vue';
export { default as IconButton } from './actions/IconButton.vue';
export { default as EditButton } from './actions/EditButton.vue';
export { vRipple } from './directives/ripple.js';
export { vPreloadImage } from './directives/preloadImage.js';

// ----- Forms -----
export { default as FormField } from './forms/FormField.vue';
export { default as FieldCaption } from './forms/FieldCaption.vue';
export { default as TextField } from './forms/TextField.vue';
export { default as NumberField } from './forms/NumberField.vue';
export { default as TextArea } from './forms/TextArea.vue';
export { default as FileField } from './forms/FileField.vue';
export { default as Checkbox } from './forms/Checkbox.vue';
export { default as Radio } from './forms/Radio.vue';
export { default as RadioGroup } from './forms/RadioGroup.vue';
export { default as Switch } from './forms/Switch.vue';
export { default as Slider } from './forms/Slider.vue';
export { default as ColorPicker } from './forms/ColorPicker.vue';
export { default as ChatPrompt } from './forms/ChatPrompt.vue';
export { provideFormField, useFormFieldAttributes } from './forms/formField.js';
export { nextRadioGroupName, RADIO_GROUP_KEY } from './forms/radioGroup.js';

// ----- Selects -----
export { default as SelectField } from './selects/SelectField.vue';
export { default as SelectMenu } from './selects/SelectMenu.vue';
export { default as Combobox } from './selects/Combobox.vue';
export { default as MultiCombobox } from './selects/MultiCombobox.vue';
export { default as MultiSelect } from './selects/MultiSelect.vue';
export { default as TreeSelect } from './selects/TreeSelect.vue';
export { default as OptionStrip } from './selects/OptionStrip.vue';

// ----- Dates -----
export { default as DateTimeField } from './dates/DateTimeField.vue';
export { default as DateRangeField } from './dates/DateRangeField.vue';

// ----- Inline editing -----
export { default as InlineEdit } from './editing/InlineEdit.vue';
export { default as FieldGroup } from './editing/FieldGroup.vue';
export { default as FieldSegment } from './editing/FieldSegment.vue';
export { default as ChoiceSegment } from './editing/ChoiceSegment.vue';
export { default as EditSegment } from './editing/EditSegment.vue';

// ----- Overlays -----
export { default as Modal } from './overlays/Modal.vue';
export { default as FormModal } from './overlays/FormModal.vue';
export { default as Sheet } from './overlays/Sheet.vue';
export { default as Popover } from './overlays/Popover.vue';
export { default as Tooltip } from './overlays/Tooltip.vue';
export { default as HoverCard } from './overlays/HoverCard.vue';
export { default as Menu } from './overlays/Menu.vue';
export { default as MenuItem } from './overlays/MenuItem.vue';
export { default as MenuGroup } from './overlays/MenuGroup.vue';
export { default as MenuSeparator } from './overlays/MenuSeparator.vue';
export { default as MenuSub } from './overlays/MenuSub.vue';
export { default as ConfirmHost } from './overlays/ConfirmHost.vue';
export { createConfirm, provideConfirm, useConfirm, CONFIRM_KEY } from './overlays/confirm.js';
export { default as ToastHost } from './overlays/ToastHost.vue';
export { createToasts, provideToasts, useToast, TOASTS_KEY } from './overlays/toasts.js';

// ----- Display -----
export { default as Card } from './display/Card.vue';
export { default as CardMedia } from './display/CardMedia.vue';
export { default as Badge } from './display/Badge.vue';
export { default as Avatar } from './display/Avatar.vue';
export { default as Alert } from './display/Alert.vue';
export { default as Progress } from './display/Progress.vue';
export { default as Skeleton } from './display/Skeleton.vue';
export { default as Separator } from './display/Separator.vue';
export { default as Kbd } from './display/Kbd.vue';
export { default as List } from './display/List.vue';
export { default as ListItem } from './display/ListItem.vue';
export { default as PersonChip } from './display/PersonChip.vue';
export { default as RemovableChip } from './display/RemovableChip.vue';
export { default as ShimmerText } from './display/ShimmerText.vue';
export { default as Collapsible } from './display/Collapsible.vue';
export { default as Tabs } from './display/Tabs.vue';
export { default as Table } from './display/Table.vue';
export { default as SwipeRow } from './display/SwipeRow.vue';
export { default as SwipeSlide } from './display/SwipeSlide.vue';
export { SWIPE_ROW_KEY } from './display/swipeRow.js';

// ----- Layout -----
export { default as AppShell } from './layout/AppShell.vue';
export { default as NavTree } from './layout/NavTree.vue';
export { default as Breadcrumbs } from './layout/Breadcrumbs.vue';
export { default as TableOfContents } from './layout/TableOfContents.vue';
export { default as CodeBlock } from './layout/CodeBlock.vue';
export { default as Prose } from './layout/Prose.vue';
export { default as ThemeToggle } from './layout/ThemeToggle.vue';
export { default as ThemeSwitch } from './layout/ThemeSwitch.vue';
export { default as PageLinks } from './layout/PageLinks.vue';
export { default as PageFooter } from './layout/PageFooter.vue';

// ----- Datagrid -----
export { default as DataTable } from './datagrid/DataTable.vue';
export { default as Pagination } from './datagrid/Pagination.vue';
export { default as FilterPanel } from './datagrid/FilterPanel.vue';
export { default as ColumnPicker } from './datagrid/ColumnPicker.vue';
export { default as ViewProfileMenu } from './datagrid/ViewProfileMenu.vue';
export { default as SearchInput } from './datagrid/SearchInput.vue';
export { default as SelectionBox } from './datagrid/SelectionBox.vue';
export { default as SortButton } from './datagrid/SortButton.vue';
export { default as SortMenu } from './datagrid/SortMenu.vue';
export { useDataTable } from './datagrid/composables/useDataTable.js';
export { useSelection } from './datagrid/composables/useSelection.js';
export { useViewProfiles } from './datagrid/composables/useViewProfiles.js';
export { columnDeviationsFromDefaults, defaultColumnKeys, resolveColumnKeys, sameColumns, useColumnPicker, visibleColumnKeys } from './datagrid/composables/useColumnPicker.js';
export { useAutoMobileMode } from './datagrid/composables/useAutoMobileMode.js';
export { useFilterPanelDock } from './datagrid/composables/useFilterPanelDock.js';

// ----- Gallery -----
export { default as Gallery } from './gallery/Gallery.vue';
export { default as Lightbox } from './gallery/Lightbox.vue';
export { default as Thumbnails } from './gallery/Thumbnails.vue';
export { useSlider } from './gallery/composables/useSlider.js';
export { openLightbox } from './gallery/openLightbox.js';

// ----- File manager -----
export { default as FileManager } from './filemanager/FileManager.vue';

// ----- Search -----
export { default as GlobalSearch } from './search/GlobalSearch.vue';
export { default as SearchTrigger } from './search/SearchTrigger.vue';
export { registerSearchRows } from './search/rows.js';

// ----- Icons -----
export { default as Icon } from './icons/Icon.vue';
export { default as IconPicker } from './icons/IconPicker.vue';
export { provideIcons, useIcons, ICONS_KEY } from './icons/icons.js';
export { BUILTIN_ICONS, BUILTIN_ICON_PREFIX } from '../core/icons/builtin.js';

// ----- Composables -----
export { useOptionSearch } from './composables/useOptionSearch.js';
export { useSortableTiles } from './composables/useSortableTiles.js';
export { useViewWidth, VIEW_BASE_WIDTH, VIEW_TOOLBAR_HEIGHT } from './composables/useViewWidth.js';

// ----- Framework-free parts, re-exported for convenience -----
export { DEFAULT_PRESETS as COLOR_PRESETS, format as formatColour, parseHex, toHex } from '../core/format/colour.js';
export { formatDayRange, formatDisplay as formatDateTime, fromModel as parseDateTimeModel, parseTyped as parseTypedDateTime, toModel as toDateTimeModel } from '../core/format/dateTime.js';
export { lockPageScroll, unlockPageScroll } from '../core/behaviour/scrollLock.js';
export { createHttpClient, httpClient } from '../core/http/client.js';
export { GALLERY_LABELS } from '../core/gallery/labels.js';
export { isEmbed, isVideo } from '../core/gallery/media.js';
export { preloadImage } from '../core/gallery/preload.js';
export { SELECT_VARIANTS, selectVariant } from '../core/styles/selectVariants.js';
export { fieldClasses, textareaClasses, FIELD_SIZES } from '../core/styles/fieldStyles.js';
export { BADGE_VARIANTS, BUTTON_SIZES, BUTTON_SPLIT, BUTTON_VARIANTS, ICON_BUTTON_BOXES, ICON_BUTTON_GLYPHS, ICON_BUTTON_VARIANTS } from '../core/styles/buttonStyles.js';
export { EDIT_BUTTON_SIZES, FIELD_GROUP_SURFACES, FIELD_GROUP_VARIANTS, LIST_ITEM_VARIANTS, MENU_ITEM_VARIANTS, MODAL_SIZES, NAV_TREE_ITEMS, OPTION_STRIP_FRAMES, OPTION_STRIP_SIZES, OPTION_STRIP_VARIANTS, SWITCH_VARIANTS, TOAST_SURFACE, TOAST_VARIANTS } from '../core/styles/surfaceStyles.js';
