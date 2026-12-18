<script setup>
import { Avatar, Badge, List, ListItem } from '@cape-ui/cape-ui/vue';

const members = [
    { name: 'Marit Østby', mail: 'marit@tidewater-studio.example', role: 'Owner' },
    { name: 'Callum Reyes', mail: 'callum@tidewater-studio.example', role: 'Editor' },
    { name: 'Nadia El-Amin', mail: 'nadia@tidewater-studio.example', role: 'Editor' },
    { name: 'Per Lundqvist', mail: 'per@tidewater-studio.example', role: 'Viewer' },
];
</script>

<template>
    <List class="max-w-md">
        <ListItem v-for="member in members" :key="member.mail">
            <template #label>
                <span class="flex items-center gap-3">
                    <Avatar :name="member.name" />
                    <span class="flex flex-col">
                        <span>{{ member.name }}</span>
                        <span class="text-xs font-normal text-cape-neutral-500 dark:text-cape-neutral-400">{{ member.mail }}</span>
                    </span>
                </span>
            </template>
            <Badge :variant="member.role === 'Owner' ? 'primary' : 'neutral'">{{ member.role }}</Badge>
        </ListItem>
    </List>
</template>
