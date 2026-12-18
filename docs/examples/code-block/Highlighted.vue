<script setup>
import { CodeBlock } from '@cape-ui/cape-ui/vue';

const code = `const vat = 0.19;

function gross(net) {
    return Math.round(net * (1 + vat) * 100) / 100;
}`;
</script>

<template>
    <CodeBlock :code="code" filename="prices.js" language="js" class="max-w-xl">
<pre><code><span class="text-cape-info-300">const</span> vat = <span class="text-cape-warning-300">0.19</span>;

<span class="text-cape-info-300">function</span> <span class="text-cape-success-300">gross</span>(net) {
    <span class="text-cape-info-300">return</span> Math.<span class="text-cape-success-300">round</span>(net * (<span class="text-cape-warning-300">1</span> + vat) * <span class="text-cape-warning-300">100</span>) / <span class="text-cape-warning-300">100</span>;
}</code></pre>
    </CodeBlock>
</template>
