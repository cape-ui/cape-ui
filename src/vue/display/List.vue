<template>
    <!-- Hairlines between the rows, none above the first or below the last. -->
    <div class="cape-list divide-y divide-cape-neutral-100 dark:divide-white/10">
        <!-- The rows, usually `ListItem`s, with hairlines between them. -->
        <slot />
    </div>
</template>
