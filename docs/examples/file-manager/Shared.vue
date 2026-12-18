<script setup>
import { FileManager, provideHttpClient } from '@cape-ui/cape-ui/vue';
import { createFilesClient, filesStart } from '../_support/files.js';

const { endpoints, initial } = filesStart();

provideHttpClient(createFilesClient());
</script>

<template>
    <FileManager page-url="/cape-ui/components/file-manager" :endpoints="endpoints" :initial="initial" />
</template>
