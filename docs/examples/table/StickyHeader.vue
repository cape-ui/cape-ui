<script setup>
import { Card, Table } from '@cape-ui/cape-ui/vue';

const people = ['Agnes Lindahl', 'Rafael Montoya', 'Yuki Tanabe', 'Dorothea Weiss', 'Samir Haddad'];
const actions = ['Signed in', 'Exported the customer list', 'Changed a price', 'Invited a colleague', 'Archived a project', 'Updated the billing address'];

const entries = Array.from({ length: 24 }, (_, index) => ({
    id: index,
    time: `${String(17 - Math.floor(index / 3)).padStart(2, '0')}:${String(58 - ((index * 7) % 58)).padStart(2, '0')}`,
    person: people[index % people.length],
    action: actions[(index * 5) % actions.length],
}));
</script>

<template>
    <Card :interactive="false" class="max-w-xl">
        <div class="-mx-4 -my-3 max-h-64 overflow-y-auto">
            <Table dividers sticky-header>
                <thead>
                    <tr>
                        <th>Time</th>
                        <th>Person</th>
                        <th>Activity</th>
                    </tr>
                </thead>
                <tbody class="text-cape-neutral-700 dark:text-cape-neutral-300">
                    <tr v-for="entry in entries" :key="entry.id">
                        <td class="tabular-nums">{{ entry.time }}</td>
                        <td>{{ entry.person }}</td>
                        <td>{{ entry.action }}</td>
                    </tr>
                </tbody>
            </Table>
        </div>
    </Card>
</template>
