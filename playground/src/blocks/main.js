import { createApp } from 'vue';
import { cape } from '@cape-ui/cape-ui/vue';
import App from './App.vue';
import { createMemoryBackend } from '../datagrid/backend.js';
import '../style.css';

const backend = createMemoryBackend();

window.backendRequests = backend.requests;

createApp(App).use(cape, { http: backend }).mount('#app');
