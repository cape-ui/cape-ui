<script setup>
import { Badge, Card, List, ListItem } from '@cape-ui/cape-ui/vue';
</script>

<template>
    <Card :interactive="false" class="max-w-md">
        <List>
            <ListItem label="Plan" description="Studio, billed yearly"><Badge variant="primary">Active</Badge></ListItem>
            <ListItem label="Seats" description="Two more are included in the plan">8 of 10</ListItem>
            <ListItem label="Next invoice" description="Charged to the card ending in 2086">€ 1,140.00 on 1 April</ListItem>
            <ListItem label="Billing contact">Henrike Voss</ListItem>
        </List>
    </Card>
</template>
