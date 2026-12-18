<script setup>
import IconOverride from './IconOverride.vue';
import { WysiwygEditor } from '@cape-ui/cape-ui/vue/wysiwyg';
import { ref } from 'vue';
import {
    Alert,
    Avatar,
    Badge,
    Button,
    ButtonGroup,
    Card,
    Checkbox,
    Collapsible,
    Combobox,
    EditSegment,
    FieldSegment,
    SearchInput,
    ConfirmHost,
    DateRangeField,
    DateTimeField,
    FormField,
    Icon,
    IconButton,
    InlineEdit,
    Kbd,
    List,
    ListItem,
    Menu,
    MenuItem,
    MenuSeparator,
    Modal,
    MultiCombobox,
    MultiSelect,
    NumberField,
    OptionStrip,
    PersonChip,
    Popover,
    Progress,
    Radio,
    RadioGroup,
    SelectMenu,
    Separator,
    Skeleton,
    Slider,
    Switch,
    Table,
    Pagination,
    Tabs,
    TextArea,
    TextField,
    TreeSelect,
    ToastHost,
    Tooltip,
    provideConfirm,
    provideIcons,
    provideToasts,
    useConfirm,
    useToast,
} from '@cape-ui/cape-ui/vue';
import SignInPanel from '../../src/blocks/vue/sign-in/SignInPanel.vue';
import { ICONS } from './icons.js';

provideIcons(ICONS);
provideConfirm();
provideToasts();

const toast = useToast();
const confirm = useConfirm();

const name = ref('Coral');
const amount = ref(12);
const notes = ref('');
const agreed = ref(true);
const notify = ref(false);
const volume = ref(40);
const plan = ref('team');
const country = ref('de');
const status = ref('open');
const tags = ref(['vue']);
const noTags = ref([]);
const letter = ref('<p>Dear guest,</p>');
const surfaceText = ref('');
const surfaceDay = ref('');
const surfaceAnchor = ref(null);
const surfaceOpen = ref(false);
const noCategory = ref(null);
const stockLevel = ref(0);
const shelves = Array.from({ length: 340 }, (_, i) => ({ id: i + 1, name: `Shelf ${i + 1}`, path: `Warehouse » Shelf ${i + 1}`, depth: 1, selectable: true }));
const noShelf = ref(null);
const shelfTerm = ref('');
const stockLevels = [{ value: 0, label: "Sold out" }, { value: 1, label: "Last piece" }, { value: 2, label: "In stock" }];
const noDay = ref(null);
const noRange = ref({ from: null, to: null });
const categoryTree = [{ id: 'tools', name: 'Tools', path: 'Tools', depth: 0, selectable: true }];
const density = ref('comfortable');
const moment = ref('2026-12-04T09:30');
const range = ref({ from: '2026-12-01', to: '2026-12-04' });
const archiveDay = ref(null);
const archiveRange = ref({ from: null, to: null });
const tab = ref('overview');
const modalOpen = ref(false);
const detailsOpen = ref(false);
const price = ref(49);
const lastConfirm = ref('');
const signInStep = ref('credentials');
const region = ref('');
const smallSwitch = ref(false);
const barePage = ref(1);
const boxes = ref(0);
const depot = ref('');
const pace = ref('standard');

const regions = [
    { value: 'north', label: 'North' },
    { value: 'south', label: 'South' },
];

const depots = [
    { value: 'coast', label: 'Coast', depth: 0 },
    { value: 'harbour', label: 'Harbour depot', depth: 1 },
    { value: 'pier', label: 'Pier 4', depth: 2 },
    { value: 'inland', label: 'Inland', depth: 0 },
    { value: 'mill', label: 'Mill depot', depth: 1 },
];

const carrier = ref('');

const carriers = [
    { value: 'tern', label: 'Tern Freight', dot: 'bg-emerald-500' },
    { value: 'gull', label: 'Gull Express', dot: 'bg-amber-500' },
];

const paces = [
    { value: 'standard', label: 'Standard', hint: 'Arrives in three to five days' },
    { value: 'express', label: 'Express', hint: 'Arrives the next working day' },
];

const countries = [
    { value: 'de', label: 'Germany' },
    { value: 'fr', label: 'France' },
    { value: 'it', label: 'Italy' },
    { value: 'es', label: 'Spain' },
];

const statuses = [
    { value: 'open', label: 'Open' },
    { value: 'paid', label: 'Paid' },
    { value: 'void', label: 'Void' },
];

const frameworks = [
    { value: 'vue', label: 'Vue' },
    { value: 'react', label: 'React' },
    { value: 'svelte', label: 'Svelte' },
];

const densities = [
    { value: 'compact', label: 'Compact' },
    { value: 'comfortable', label: 'Comfortable' },
];

const tabs = [
    { key: 'overview', label: 'Overview' },
    { key: 'activity', label: 'Activity' },
    { key: 'settings', label: 'Settings' },
];

const rows = [
    { ref: 'INV-1042', customer: 'Atoll GmbH', total: '1,240.00' },
    { ref: 'INV-1043', customer: 'Lagoon Ltd', total: '380.50' },
    { ref: 'INV-1044', customer: 'Tide & Co', total: '92.00' },
];

function slowCountries(query) {
    return new Promise((resolve) => {
        setTimeout(() => resolve(countries.filter((country) => country.label.toLowerCase().includes(query.toLowerCase()))), 1500);
    });
}

async function askToDelete() {
    lastConfirm.value = (await confirm({ title: 'Delete invoice?', message: 'This cannot be undone.', variant: 'danger' })) ? 'confirmed' : 'declined';
}

function savePrice(next) {
    price.value = next;
}
</script>

<template>
    <main class="mx-auto flex max-w-6xl flex-col gap-6 p-6">
        <header>
            <h1 class="text-2xl font-bold tracking-tight">Cape UI</h1>
            <p class="text-sm text-gray-500 dark:text-gray-400">Every area of the library, running without a backend.</p>
        </header>

        <section id="actions" class="rounded-xl bg-white p-4 ring-1 ring-gray-200 dark:bg-gray-900 dark:ring-white/10">
            <h2 class="mb-3 text-base font-semibold">Actions</h2>
            <div class="flex flex-wrap items-center gap-3">
                <Button variant="cta" @click="toast.success({ title: 'Saved', message: 'Your changes are stored.' })">Save changes</Button>
                <Button variant="primary">Primary</Button>
                <Button variant="secondary">Secondary</Button>
                <Button variant="outlined">Outlined</Button>
                <Button variant="ghost">Ghost</Button>
                <Button variant="danger" @click="askToDelete">Delete</Button>
                <Button variant="primary" loading>Loading</Button>
                <ButtonGroup>
                    <Button variant="outlined">Day</Button>
                    <Button variant="outlined">Week</Button>
                    <Button variant="outlined">Month</Button>
                </ButtonGroup>
                <IconButton label="Run now"><Icon name="bolt" class="size-5" /></IconButton>
                <span id="confirm-result" class="text-sm text-gray-500 dark:text-gray-400">{{ lastConfirm }}</span>
            </div>
        </section>

        <section id="forms" class="rounded-xl bg-white p-4 ring-1 ring-gray-200 dark:bg-gray-900 dark:ring-white/10">
            <h2 class="mb-3 text-base font-semibold">Forms</h2>
            <div class="grid grid-cols-3 gap-4">
                <FormField label="Name" hint="Shown on invoices"><TextField v-model="name" /></FormField>
                <div><TextField id="narrow-field" v-model="name" class="w-64" aria-label="Narrow name" /></div>
                <FormField label="Amount"><NumberField v-model="amount" suffix="pcs" stepper decrease-label="Less" increase-label="More" /></FormField>
                <FormField label="Email" error="Enter a valid email address"><TextField model-value="coral@" invalid /></FormField>
                <FormField label="Notes" class="col-span-2"><TextArea v-model="notes" placeholder="Anything to add" /></FormField>
                <FormField label="Volume"><Slider v-model="volume" aria-label="Volume" /></FormField>
            </div>
            <div class="mt-4 flex flex-wrap items-center gap-6 text-sm">
                <label class="flex items-center gap-2"><Checkbox v-model="agreed" /> Accept terms</label>
                <label class="flex items-center gap-2"><Switch v-model="notify" aria-label="Notifications" /> Notifications</label>
                <RadioGroup v-model="plan" orientation="horizontal" aria-label="Plan">
                    <label class="flex items-center gap-2"><Radio value="solo" /> Solo</label>
                    <label class="flex items-center gap-2"><Radio value="team" /> Team</label>
                </RadioGroup>
            </div>
        </section>

        <section id="selects" class="rounded-xl bg-white p-4 ring-1 ring-gray-200 dark:bg-gray-900 dark:ring-white/10">
            <h2 class="mb-3 text-base font-semibold">Selects and dates</h2>
            <div class="grid grid-cols-3 gap-4">
                <FormField label="Country"><Combobox id="country" v-model="country" :options="countries" empty-value="" /></FormField>
                <FormField label="Status"><SelectMenu v-model="status" :options="statuses" empty-value="" /></FormField>
                <FormField label="Frameworks"><MultiCombobox v-model="tags" :options="frameworks" /></FormField>
                <FormField label="Remote country"><Combobox id="remote-country" model-value="" :fetch-options="slowCountries" empty-value="" /></FormField>
                <FormField label="Due"><DateTimeField v-model="moment" /></FormField>
                <FormField label="Period"><DateRangeField v-model="range" /></FormField>
                <FormField label="Archive day"><DateTimeField v-model="archiveDay" mode="date" min="2019-03-01" max="2019-05-31" locale="en-GB" /></FormField>
                <FormField label="Archive period"><DateRangeField v-model="archiveRange" min="2019-03-01" max="2019-05-31" locale="en-GB" /></FormField>
            </div>
            <div class="mt-4"><OptionStrip v-model="density" :options="densities" variant="segmented" aria-label="Density" /></div>
        </section>

        <section id="display" class="rounded-xl bg-white p-4 ring-1 ring-gray-200 dark:bg-gray-900 dark:ring-white/10">
            <h2 class="mb-3 text-base font-semibold">Display</h2>
            <div class="flex flex-wrap items-center gap-3">
                <Badge variant="success">Paid</Badge>
                <Badge variant="warning">Due</Badge>
                <Badge variant="danger">Overdue</Badge>
                <Badge variant="neutral" numeric>12</Badge>
                <Avatar name="Coral Cape" />
                <PersonChip name="Marina Tide" />
                <Kbd>Esc</Kbd>
                <div class="w-40"><Progress :value="64" aria-label="Upload" /></div>
                <div class="w-40"><Skeleton variant="text" :lines="2" /></div>
            </div>
            <div class="mt-4 grid grid-cols-2 gap-4">
                <Alert variant="warning" title="Payment overdue" description="The invoice passed its due date three days ago." />
                <Alert variant="success" title="Invoice sent" description="The customer received a copy by email." />
            </div>
            <Tabs v-model="tab" :items="tabs" class="mt-4" />
            <Tabs id="tinted-tabs" v-model="tab" :items="tabs" variant="tinted" class="mt-4" />
            <Tabs id="faded-tabs" v-model="tab" :items="tabs" variant="faded" class="mt-4" />
            <IconOverride class="mt-4" />
            <Tabs id="icon-tabs" v-model="tab" :items="tabs.map((item) => ({ ...item, icon: 'cape:solid:star' }))" variant="tinted" icon-only class="mt-4" />
            <Tabs id="button-tabs" v-model="tab" :items="tabs.map((item) => ({ ...item, icon: 'cape:solid:star' }))" variant="pill" icon-only class="mt-4" />
            <Tabs id="icon-count-tabs" v-model="tab" :items="tabs.map((item, index) => ({ ...item, icon: 'cape:solid:star', count: index === 1 ? 7 : null }))" icon-only class="mt-4" />
            <Tabs id="button-count-tabs" v-model="tab" :items="tabs.map((item, index) => ({ ...item, icon: 'cape:solid:star', count: index === 1 ? 7 : null }))" variant="pill" icon-only class="mt-4" />
            <Tabs id="pill-tabs" v-model="tab" :items="tabs" variant="pill" class="mt-4" />
            <Tabs id="disabled-tabs" v-model="tab" :items="tabs.map((item, index) => ({ ...item, disabled: index === 1 }))" class="mt-4" />
            <div id="bare-pagination" class="mt-4"><Pagination :meta="{ paginated: true, total: 90, page: barePage, perPage: 10, lastPage: 9, from: (barePage - 1) * 10 + 1, to: barePage * 10 }" :per-page="10" :per-page-options="[10]" @page-change="barePage = $event" /></div>
            <Tabs id="small-tabs" v-model="tab" :items="tabs" size="sm" class="mt-4" />
            <Tabs id="large-tabs" v-model="tab" :items="tabs" size="lg" class="mt-4" />
            <Table dividers class="mt-3">
                <thead><tr><th>Invoice</th><th>Customer</th><th class="text-right">Total</th></tr></thead>
                <tbody>
                    <tr v-for="row in rows" :key="row.ref"><td>{{ row.ref }}</td><td>{{ row.customer }}</td><td class="text-right tabular-nums">{{ row.total }}</td></tr>
                </tbody>
            </Table>
            <div class="mt-4 grid grid-cols-2 gap-4">
                <Card :interactive="false">
                    <template #header><span class="text-sm font-semibold">Card</span></template>
                    <List>
                        <ListItem label="Plan" description="Team, billed yearly"><Badge variant="primary">Active</Badge></ListItem>
                        <ListItem label="Seats" description="8 of 10 in use" />
                    </List>
                </Card>
                <div>
                    <Collapsible v-model:open="detailsOpen" label="More details">
                        <p class="text-sm text-gray-600 dark:text-gray-300">Collapsed content unfolds in place.</p>
                    </Collapsible>
                    <Separator class="my-3" />
                    <div class="flex items-center gap-2 text-sm">Price <InlineEdit id="price" :value="price" type="decimal" suffix=" €" label="Edit price" @save="savePrice" /></div>
                </div>
            </div>
        </section>

        <section id="overlays" class="rounded-xl bg-white p-4 ring-1 ring-gray-200 dark:bg-gray-900 dark:ring-white/10">
            <h2 class="mb-3 text-base font-semibold">Overlays</h2>
            <div class="flex flex-wrap items-center gap-3">
                <Button variant="secondary" @click="modalOpen = true">Open modal</Button>
                <Menu label="Row actions">
                    <template #trigger="{ toggle }"><Button variant="outlined" @click="toggle">Actions</Button></template>
                    <MenuItem @click="toast.info({ title: 'Duplicated' })">Duplicate</MenuItem>
                    <MenuItem>Archive</MenuItem>
                    <MenuSeparator />
                    <MenuItem variant="danger">Delete</MenuItem>
                </Menu>
                <Tooltip text="Shown on hover"><span class="text-sm underline decoration-dotted">Hover for a tooltip</span></Tooltip>
            </div>
            <Modal :open="modalOpen" title="Rename invoice" @close="modalOpen = false">
                <FormField label="Name"><TextField v-model="name" /></FormField>
                <template #footer>
                    <Button variant="secondary" @click="modalOpen = false">Cancel</Button>
                    <Button variant="cta" @click="modalOpen = false">Save</Button>
                </template>
            </Modal>
        </section>

        <section id="shapes" class="rounded-xl bg-white p-4 ring-1 ring-gray-200 dark:bg-gray-900 dark:ring-white/10">
            <h2 class="mb-3 text-base font-semibold">Shape and size</h2>
            <div class="flex flex-wrap items-center gap-4">
                <Button id="pill-button" shape="pill">Pill button</Button>
                <TextField id="sharp-field" v-model="name" shape="sharp" class="w-40" aria-label="Sharp name" />
                <NumberField id="sharp-stepper" v-model="boxes" stepper shape="sharp" decrease-label="Fewer" increase-label="More" class="w-32" />
                <div id="sharp-region" shape="sharp" class="flex items-center gap-4">
                    <Combobox id="sharp-choice" v-model="depot" :options="depots" empty-value="" class="w-40" />
                    <Badge id="sharp-badge" variant="success">Paid</Badge>
                </div>
                <Badge id="plain-badge" variant="success">Paid</Badge>
                <div id="sharp-tabs" shape="sharp"><Tabs v-model="tab" :items="tabs" variant="pill" /></div>
                <Badge id="small-badge" variant="success" size="sm">Paid</Badge>
                <Switch id="small-switch" v-model="smallSwitch" size="sm" aria-label="Small switch" />
                <Checkbox id="small-checkbox" v-model="smallSwitch" size="sm" aria-label="Small checkbox" />
                <RadioGroup id="large-radios" v-model="region" size="lg" aria-label="Large radios"><Radio value="north" /></RadioGroup>
                <Alert id="small-alert" size="sm" title="Small alert" class="w-48" />
                <Combobox id="small-filter" v-model="depot" :options="depots" empty-value="" variant="filter" size="sm" class="w-40" />
                <MultiCombobox id="small-multi" v-model="tags" :options="frameworks" variant="filter" size="sm" class="w-40" />
                <Combobox id="old-look" v-model="depot" :options="depots" empty-value="" variant="filter-pill" class="w-40" />
            </div>
        </section>

        <section id="picker-errors" class="rounded-xl bg-white p-4 ring-1 ring-gray-200 dark:bg-gray-900 dark:ring-white/10">
            <h2 class="mb-3 text-base font-semibold">Pickers with an error</h2>
            <div class="grid grid-cols-5 gap-4">
                <FormField label="Tags" error="Pick at least one"><MultiCombobox v-model="noTags" :options="frameworks" /></FormField>
                <FormField label="Channels" error="Pick at least one"><MultiSelect v-model="noTags" :options="frameworks" placeholder="Channels" /></FormField>
                <FormField label="Category" error="Choose a category"><TreeSelect v-model="noCategory" :options="categoryTree" placeholder="Category" /></FormField>
                <FormField label="Due" error="Choose a day"><DateTimeField v-model="noDay" mode="date" /></FormField>
                <FormField label="Period" error="Choose a period"><DateRangeField v-model="noRange" /></FormField>
            </div>
        </section>

        <section id="shared-tree" class="rounded-xl bg-white p-4 ring-1 ring-gray-200 dark:bg-gray-900 dark:ring-white/10">
            <h2 class="mb-3 text-base font-semibold">Two tree selects on one address</h2>
            <div class="grid grid-cols-2 gap-4">
                <TreeSelect id="tree-one" v-model="noCategory" options-url="/tree-options.json" placeholder="First" />
                <TreeSelect id="tree-two" v-model="noCategory" options-url="/tree-options.json" placeholder="Second" />
            </div>
        </section>

        <section id="fallbacks" class="rounded-xl bg-white p-4 ring-1 ring-gray-200 dark:bg-gray-900 dark:ring-white/10">
            <h2 class="mb-3 text-base font-semibold">Nothing set by the application</h2>
            <div class="grid grid-cols-4 gap-4">
                <FieldSegment id="mark-ok" label="Delivery" value="On time" state="success" indicator="icon" />
                <FieldSegment id="mark-warning" label="Customs" value="Held" state="warning" indicator="icon" />
                <FieldSegment id="mark-off" label="Insurance" value="None" state="neutral" indicator="icon" />
                <FieldSegment id="mark-edit" label="Weight" value="12 kg" affordance="edit" />
            </div>
            <div class="mt-4 grid grid-cols-3 gap-4">
                <TreeSelect id="tree-bare" v-model="noCategory" options-url="/missing-tree.json" />
                <Combobox id="stock-level" v-model="stockLevel" :options="stockLevels" :empty-value="null" />
                <MultiSelect id="multi-bare" v-model="noTags" :options="[]" placeholder="Channels" />
            </div>
        </section>

        <section id="long-tree" class="rounded-xl bg-white p-4 ring-1 ring-gray-200 dark:bg-gray-900 dark:ring-white/10">
            <h2 class="mb-3 text-base font-semibold">A long tree, a failed write, a search in three sizes</h2>
            <div class="grid grid-cols-2 gap-4">
                <TreeSelect id="tree-long" v-model="noShelf" :options="shelves" placeholder="Shelf" list-height="9rem" />
                <EditSegment id="failed-write" label="Weight" :value="12" suffix="kg" error="Could not save" />
            </div>
            <div id="search-sizes" class="mt-4 flex items-center gap-4">
                <SearchInput v-model="shelfTerm" size="sm" placeholder="Small" />
                <SearchInput v-model="shelfTerm" placeholder="Medium" />
                <SearchInput v-model="shelfTerm" size="lg" placeholder="Large" />
            </div>
        </section>

        <section id="field-surfaces" class="rounded-xl bg-white p-4 ring-1 ring-gray-200 dark:bg-gray-900 dark:ring-white/10">
            <h2 class="mb-3 text-base font-semibold">Fields on a card and in a popover</h2>
            <div class="grid grid-cols-2 gap-4" style="min-height: 20rem">
                <div id="fields-on-card" class="flex flex-col gap-2">
                    <TextField v-model="surfaceText" placeholder="Text" />
                    <NumberField v-model="boxes" />
                    <Combobox v-model="region" :options="regions" placeholder="Region" :empty-value="''" />
                    <DateTimeField v-model="surfaceDay" />
                    <TextArea v-model="surfaceText" :rows="2" placeholder="Note" />
                    <div data-quiet-row class="flex items-center gap-2">
                        <Button variant="secondary">Cancel</Button>
                        <IconButton variant="secondary" label="More"><Icon name="cape:solid:menu" /></IconButton>
                        <Badge variant="neutral">Draft</Badge>
                        <Button variant="cta">Save</Button>
                    </div>
                </div>
                <div>
                    <span ref="surfaceAnchor" class="inline-flex"><Button id="surface-toggle" variant="secondary" @click="surfaceOpen = !surfaceOpen">Fields in a popover</Button></span>
                    <Popover :anchor="surfaceAnchor" :open="surfaceOpen" :width="360" @close="surfaceOpen = false">
                        <div id="fields-in-popover" class="flex flex-col gap-2 p-3">
                            <TextField v-model="surfaceText" placeholder="Text" />
                            <NumberField v-model="boxes" />
                            <Combobox v-model="region" :options="regions" placeholder="Region" :empty-value="''" />
                            <DateTimeField v-model="surfaceDay" />
                            <TextArea v-model="surfaceText" :rows="2" placeholder="Note" />
                            <div data-quiet-row class="flex items-center gap-2">
                                <Button variant="secondary">Cancel</Button>
                                <IconButton variant="secondary" label="More"><Icon name="cape:solid:menu" /></IconButton>
                                <Badge variant="neutral">Draft</Badge>
                                <Button variant="cta">Save</Button>
                            </div>
                        </div>
                    </Popover>
                </div>
            </div>
        </section>

        <section id="editor" class="rounded-xl bg-white p-4 ring-1 ring-gray-200 dark:bg-gray-900 dark:ring-white/10">
            <h2 class="mb-3 text-base font-semibold">Rich text</h2>
            <WysiwygEditor v-model="letter" />
            <Button id="editor-reset" size="sm" variant="secondary" class="mt-3" @click="letter = '<p>Start over</p>'">Reset letter</Button>
            <pre id="editor-html" class="mt-3 whitespace-pre-wrap text-xs text-gray-500">{{ letter }}</pre>
        </section>

        <section id="states" class="rounded-xl bg-white p-4 ring-1 ring-gray-200 dark:bg-gray-900 dark:ring-white/10">
            <h2 class="mb-3 text-base font-semibold">States</h2>
            <div class="grid grid-cols-3 gap-4">
                <FormField label="Region" error="Choose a region"><Combobox id="region-choice" v-model="region" :options="regions" placeholder="Choose" :empty-value="''" /></FormField>
                <FormField label="Boxes" error="Order at least one box"><NumberField v-model="boxes" stepper decrease-label="Fewer boxes" increase-label="More boxes" class="w-full" /></FormField>
                <FormField label="Depot"><Combobox id="depot" v-model="depot" :options="depots" empty-value="" /></FormField>
                <FormField label="Closed depot"><Combobox id="closed-depot" model-value="harbour" :options="depots" empty-value="" disabled /></FormField>
                <FormField label="Closed day"><DateTimeField model-value="2026-12-04T09:30" disabled /></FormField>
                <FormField label="Closed name"><TextField model-value="Harbour depot" disabled /></FormField>
                <FormField label="Carrier">
                    <Combobox id="carrier" v-model="carrier" :options="carriers" empty-value="">
                        <template #option="{ label, option }">
                            <span class="flex items-center gap-2"><span class="carrier-dot size-2 rounded-full" :class="option?.dot" />{{ label }}</span>
                        </template>
                    </Combobox>
                </FormField>
            </div>
            <div class="mt-4 flex flex-wrap items-center gap-4">
                <Button id="glyph-button" variant="secondary">
                    <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M10.75 4.25a.75.75 0 0 0-1.5 0v5h-5a.75.75 0 0 0 0 1.5h5v5a.75.75 0 0 0 1.5 0v-5h5a.75.75 0 0 0 0-1.5h-5v-5Z" /></svg>
                    Add depot
                </Button>
                <OptionStrip v-model="pace" :options="paces" variant="segmented" aria-label="Delivery pace" />
            </div>
        </section>

        <section id="blocks" class="rounded-xl bg-gray-900 p-8 ring-1 ring-gray-200 dark:ring-white/10">
            <h2 class="mb-6 text-base font-semibold text-white">Block: sign-in</h2>
            <div class="mx-auto max-w-xl">
                <SignInPanel v-model:step="signInStep" password-icon="key" @password="signInStep = 'two-factor'" />
            </div>
        </section>

        <ConfirmHost />
        <ToastHost />
    </main>
</template>
