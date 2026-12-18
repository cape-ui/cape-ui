<script setup>
import { ref } from 'vue';
import { PageFooter } from '@cape-ui/cape-ui/vue';

const links = ['Imprint', 'Privacy', 'Terms of delivery'];
const chosen = ref('');
</script>

<template>
    <PageFooter>
        {{ chosen ? `Would open “${chosen}”.` : '© 2026 Larchmont Cycle Works' }}
        <template #end>
            <a
                v-for="link in links"
                :key="link"
                href="#/legal"
                class="transition-colors hover:text-cape-neutral-900 dark:hover:text-white"
                @click.prevent="chosen = link"
            >{{ link }}</a>
        </template>
    </PageFooter>
</template>
