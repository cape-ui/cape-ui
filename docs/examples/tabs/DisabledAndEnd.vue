<script setup>
import { computed, ref } from 'vue';
import { Button, Tabs } from '@cape-ui/cape-ui/vue';

const tab = ref('members');
const invitations = ref([]);

const items = computed(() => [
    { key: 'members', label: 'Members', count: 3 },
    { key: 'invitations', label: 'Invitations', count: invitations.value.length, disabled: invitations.value.length === 0 },
    { key: 'roles', label: 'Roles' },
]);

const TEXT = {
    members: 'Ingrid Solheim, Tomasz Wrona and Beatriz Nogueira have access.',
    roles: 'Owner, editor and viewer. Editors may invite, viewers may not.',
};

function invite() {
    invitations.value.push(`guest${invitations.value.length + 1}@juniper-works.example`);
}
</script>

<template>
    <div class="max-w-xl">
        <Tabs v-model="tab" :items="items">
            <template #end>
                <Button variant="secondary" size="sm" class="ml-auto" @click="invite">Invite someone</Button>
            </template>
        </Tabs>
        <div class="px-3 pt-4 text-sm text-cape-neutral-700 dark:text-cape-neutral-300">
            <template v-if="tab === 'invitations'">
                <div v-for="address in invitations" :key="address">{{ address }} · sent just now</div>
            </template>
            <template v-else>{{ TEXT[tab] }}</template>
        </div>
    </div>
</template>
