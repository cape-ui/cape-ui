<script setup>
import { Prose } from '@cape-ui/cape-ui/vue';
</script>

<template>
    <Prose as="article" class="max-w-2xl">
        <h2>How we take back a parcel</h2>
        <p>Every return at <strong>Wrenfield Outfitters</strong> starts with a slip, not with a parcel. Ask the customer for the order number and look it up under <a href="#/returns">Returns</a> before anything is sent back.</p>

        <h3>Before the parcel arrives</h3>
        <ul>
            <li>Check that the order is younger than 30 days.</li>
            <li>Choose the reason; it decides who pays the postage:
                <ul>
                    <li>our mistake: we do</li>
                    <li>change of mind: the customer does</li>
                </ul>
            </li>
        </ul>

        <h3>When it is on the bench</h3>
        <ol>
            <li>Scan the slip. The status changes to <code>received</code>.</li>
            <li>Compare the contents with the order.</li>
            <li>Book the refund.</li>
        </ol>
        <blockquote>A refund that waits for a second opinion waits too long. Decide at the bench; Halvard Moen reviews the odd cases on Fridays.</blockquote>

        <table>
            <thead>
                <tr><th>Reason</th><th>Postage</th><th>Refund within</th></tr>
            </thead>
            <tbody>
                <tr><td>Wrong item</td><td>Wrenfield</td><td>2 days</td></tr>
                <tr><td>Damaged</td><td>Wrenfield</td><td>2 days</td></tr>
                <tr><td>Change of mind</td><td>Customer</td><td>7 days</td></tr>
            </tbody>
        </table>

        <hr />
        <p>The slip is printed with:</p>
        <pre><code>returns slip --order 48113 --reason damaged</code></pre>
    </Prose>
</template>
