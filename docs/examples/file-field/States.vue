<script setup>
import { FileField } from '@cape-ui/cape-ui/vue';
</script>

<template>
    <div class="grid gap-x-6 gap-y-6 sm:grid-cols-3">
        <Named name="label" wide>
            <FileField label="Drop the scan here" />
        </Named>
        <Named name="hint" wide>
            <FileField label="Drop the scan here" hint="PDF, up to 10 MB" />
        </Named>
        <Named name="disabled" wide>
            <FileField disabled label="Drop the scan here" />
        </Named>
    </div>
</template>
