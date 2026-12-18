<script setup>
import { Table } from '@cape-ui/cape-ui/vue';

const rooms = [
    { name: 'Fjord', seats: 8, note: 'Screen\nWhiteboard' },
    { name: 'Skerry', seats: 4, note: 'Phone booth' },
    { name: 'Lagoon', seats: 12, note: 'Screen\nCamera' },
];
</script>

<template>
    <div class="grid gap-x-8 gap-y-6 lg:grid-cols-3">
        <Named v-for="option in ['dividers', 'keep-line-breaks', 'sticky-header']" :key="option" :name="option" wide>
            <div class="rounded-cape-card ring-1 ring-cape-neutral-200 dark:ring-white/10" :class="option === 'sticky-header' ? 'max-h-28 overflow-y-auto' : ''">
                <Table :dividers="option === 'dividers'" :keep-line-breaks="option === 'keep-line-breaks'" :sticky-header="option === 'sticky-header'">
                    <thead>
                        <tr><th>Room</th><th class="text-right">Seats</th><th>Equipment</th></tr>
                    </thead>
                    <tbody>
                        <tr v-for="room in rooms" :key="room.name">
                            <td>{{ room.name }}</td>
                            <td class="text-right tabular-nums">{{ room.seats }}</td>
                            <td>{{ room.note }}</td>
                        </tr>
                    </tbody>
                </Table>
            </div>
        </Named>
    </div>
</template>
