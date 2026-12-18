<script setup>
import { Badge, List, ListItem } from '@cape-ui/cape-ui/vue';
</script>

<template>
    <List class="max-w-lg">
        <Named name="muted" wide>
            <ListItem label="Card ending in 5520" description="Used for the monthly invoice" description-variant="muted" class="w-full">
                <Badge variant="success">Valid</Badge>
            </ListItem>
        </Named>
        <Named name="danger" wide>
            <ListItem label="Card ending in 3174" description="Expired in January and can no longer be charged" description-variant="danger" class="w-full">
                <Badge variant="danger">Expired</Badge>
            </ListItem>
        </Named>
    </List>
</template>
