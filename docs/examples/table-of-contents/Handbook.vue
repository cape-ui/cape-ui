<script setup>
import { TableOfContents } from '@cape-ui/cape-ui/vue';

const sections = [
    { id: 'handbook-first-day', label: 'Your first day', level: 1, text: 'Sunniva Brandt meets you at the gate of the Elmstead nursery at half past seven and walks you through the glasshouses before the watering starts.' },
    { id: 'handbook-keys', label: 'Keys and lockers', level: 2, text: 'Locker 14 to 30 are free. The key for the tool shed hangs in the office and is signed out in the green book.' },
    { id: 'handbook-clothing', label: 'Clothing', level: 2, text: 'Boots and gloves are provided. Bring a jacket: glasshouse four is kept at eight degrees all winter.' },
    { id: 'handbook-leave', label: 'Holidays', level: 1, text: 'Twenty-eight days a year, of which no more than five between March and May, when the seedlings go out.' },
    { id: 'handbook-sick', label: 'When you are ill', level: 1, text: 'Ring the office before seven on 555 0142. A note from the doctor is needed from the third day.' },
];
</script>

<template>
    <div class="flex items-start gap-8">
        <TableOfContents :items="sections" title="In this handbook" :offset="88" class="w-56 shrink-0" />
        <div class="min-w-0 flex-1">
            <section v-for="section in sections" :key="section.id" class="mb-6 last:mb-0">
                <h4 :id="section.id" class="scroll-mt-20 font-semibold text-cape-neutral-950 dark:text-white" :class="section.level === 1 ? 'text-base' : 'text-sm'">{{ section.label }}</h4>
                <p class="mt-1 text-sm text-cape-neutral-600 dark:text-cape-neutral-400">{{ section.text }}</p>
            </section>
        </div>
    </div>
</template>
