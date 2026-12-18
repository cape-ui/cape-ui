<script setup>
import { Badge } from '@cape-ui/cape-ui/vue';

defineProps({
    row: { type: Object, required: true },
    columns: { type: Array, required: true },
});

const STATUS_VARIANTS = { open: 'warning', paid: 'success', void: 'neutral' };
</script>

<template>
    <tr>
        <td
            v-for="column in columns"
            :key="column.key"
            class="px-3 py-2 text-sm text-cape-neutral-700 dark:text-cape-neutral-200"
            :class="[column.align === 'right' ? 'text-right tabular-nums' : '', column.key === 'number' ? 'font-medium text-cape-neutral-950 dark:text-white' : '']"
        >
            <Badge v-if="column.key === 'status'" :variant="STATUS_VARIANTS[row.status]">{{ row.status }}</Badge>
            <template v-else>{{ row[column.key] }}</template>
        </td>
    </tr>
</template>
