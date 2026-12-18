<script setup>
import { reactive } from 'vue';
import { Pagination } from '@cape-ui/cape-ui/vue';

const TOTAL = 240;
const PER_PAGE = 20;
const meta = reactive({ paginated: true, total: TOTAL, page: 3, perPage: PER_PAGE, lastPage: TOTAL / PER_PAGE, from: 41, to: 60 });

function turn(page) {
    Object.assign(meta, { page, from: (page - 1) * PER_PAGE + 1, to: page * PER_PAGE });
}
</script>

<template>
    <div class="space-y-6">
        <Named name="compact" off wide>
            <div class="overflow-hidden rounded-cape-card ring-1 ring-cape-neutral-200 dark:ring-white/10 [&>*]:border-t-0">
                <Pagination :meta="meta" :per-page="PER_PAGE" :per-page-options="[PER_PAGE]" @page-change="turn" />
            </div>
        </Named>
        <Named name="compact" wide>
            <div class="overflow-hidden rounded-cape-card ring-1 ring-cape-neutral-200 dark:ring-white/10 [&>*]:border-t-0">
                <Pagination :meta="meta" :per-page="PER_PAGE" :per-page-options="[PER_PAGE]" compact @page-change="turn" />
            </div>
        </Named>
    </div>
</template>
