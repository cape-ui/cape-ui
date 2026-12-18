<script setup>
import { reactive } from 'vue';
import { InlineEdit } from '@cape-ui/cape-ui/vue';

const value = reactive({ text: 'Harbour office', decimal: 12.5, integer: 3, textarea: 'Ring twice.\nThe bell is quiet.' });
</script>

<template>
    <div class="space-y-6">
        <div class="flex flex-wrap items-start gap-x-10 gap-y-4">
            <Named v-for="type in ['text', 'decimal', 'integer', 'textarea']" :key="type" :name="type">
                <InlineEdit :value="value[type]" :type="type" :label="`Edit, ${type}`" @save="value[type] = $event" />
            </Named>
        </div>
        <div class="flex flex-wrap items-end gap-x-10 gap-y-4">
            <Named name="sm"><InlineEdit :value="value.text" size="sm" label="Edit, small" @save="value.text = $event" /></Named>
            <Named name="lg"><InlineEdit :value="value.text" size="lg" label="Edit, large" @save="value.text = $event" /></Named>
            <Named name="empty-label"><InlineEdit :value="null" empty-label="No name yet" label="Add a name" @save="value.text = $event" /></Named>
            <Named name="prefix / suffix"><InlineEdit :value="value.decimal" type="decimal" prefix="€" suffix="per day" label="Edit the rate" @save="value.decimal = $event" /></Named>
        </div>
    </div>
</template>
