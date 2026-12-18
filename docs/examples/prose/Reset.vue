<script setup>
import { ref } from 'vue';
import { Button, Prose, TextField } from '@cape-ui/cape-ui/vue';

const email = ref('');
const subscribed = ref(false);
const topics = ['Seasonal menus', 'Kitchen notes', 'Supplier visits'];
</script>

<template>
    <Prose class="max-w-2xl">
        <h3>The spring menu at Hollowell's</h3>
        <p>From April the kitchen cooks with what the <a href="#/growers">growers of the Tarn valley</a> bring on Thursday mornings. The list below is ordinary article markup and gets bullets and spacing:</p>
        <ul>
            <li>wild garlic soup</li>
            <li>trout with new potatoes</li>
        </ul>

        <p>The panel that follows is a component of the page. With <code>data-prose-reset</code> its list, its link and its paragraph keep the look their own classes give them:</p>

        <div data-prose-reset class="rounded-cape-card p-4 ring-1 ring-cape-neutral-200 dark:ring-white/10">
            <p class="text-sm font-semibold text-cape-neutral-950 dark:text-white">The kitchen letter</p>
            <ul class="mt-2 flex flex-wrap gap-2">
                <li v-for="topic in topics" :key="topic" class="rounded-full bg-cape-neutral-100 px-2.5 py-0.5 text-xs text-cape-neutral-700 dark:bg-white/10 dark:text-cape-neutral-200">{{ topic }}</li>
            </ul>
            <form v-if="!subscribed" class="mt-3 flex items-center gap-2" @submit.prevent="subscribed = email.includes('@')">
                <TextField v-model="email" placeholder="you@example.com" aria-label="Email address" class="max-w-xs" />
                <Button variant="primary" type="submit">Subscribe</Button>
            </form>
            <p v-else class="mt-3 text-sm text-cape-success-700 dark:text-cape-success-400">The next letter goes to {{ email }}.</p>
            <a href="#/letters" class="mt-2 inline-block py-1.5 text-xs text-cape-neutral-500 dark:text-cape-neutral-400">Read earlier letters</a>
        </div>

        <p>After the panel the article carries on as before.</p>
    </Prose>
</template>
