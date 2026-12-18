<script setup>
import { reactive, ref } from 'vue';
import { Pagination } from '@cape-ui/cape-ui/vue';

const TOTAL = 480;
const PER_PAGE = 20;

const loading = ref(false);
const meta = reactive({ paginated: true, total: TOTAL, page: 1, perPage: PER_PAGE, lastPage: TOTAL / PER_PAGE, from: 1, to: PER_PAGE });

async function load(page) {
    loading.value = true;
    await new Promise((resolve) => setTimeout(resolve, 900));
    Object.assign(meta, { page, from: (page - 1) * PER_PAGE + 1, to: page * PER_PAGE });
    loading.value = false;
}
</script>

<template>
    <div class="space-y-3">
        <div class="text-sm text-cape-neutral-600 dark:text-cape-neutral-300">
            Invoices {{ meta.from }} to {{ meta.to }} of the archive<span v-if="loading" class="text-cape-neutral-500 dark:text-cape-neutral-400"> · fetching…</span>
        </div>
        <div class="overflow-hidden rounded-cape-card ring-1 ring-cape-neutral-200 dark:ring-white/10 [&>*]:border-t-0">
            <Pagination :meta="meta" :per-page="PER_PAGE" :per-page-options="[PER_PAGE]" :page-count="5" :loading="loading" @page-change="load" />
        </div>
    </div>
</template>
