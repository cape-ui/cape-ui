<script setup>
import { Table } from '@cape-ui/cape-ui/vue';

const locations = [
    { name: 'Main warehouse', address: 'Granitveien 18\n7042 Trondheim\nNorway', hours: 'Mon to Fri 07:00 to 16:00' },
    { name: 'Showroom', address: 'Via dei Tessitori 4\n40121 Bologna\nItaly', hours: 'Tue to Sat 10:00 to 18:30\nSun 11:00 to 15:00' },
    { name: 'Returns desk', address: 'Unit 6, Calder Yard\nLeeds LS9 8AH\nUnited Kingdom', hours: 'Mon to Thu 09:00 to 14:00' },
];
</script>

<template>
    <Table dividers keep-line-breaks class="max-w-2xl">
        <thead>
            <tr>
                <th>Location</th>
                <th>Address</th>
                <th>Opening hours</th>
            </tr>
        </thead>
        <tbody class="text-cape-neutral-700 dark:text-cape-neutral-300">
            <tr v-for="location in locations" :key="location.name">
                <td class="font-medium text-cape-neutral-900 dark:text-cape-neutral-100">{{ location.name }}</td>
                <td>{{ location.address }}</td>
                <td>{{ location.hours }}</td>
            </tr>
        </tbody>
    </Table>
</template>
