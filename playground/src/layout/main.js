import { createApp } from 'vue';
import { cape } from '@cape-ui/cape-ui/vue';
import App from './App.vue';
import '../style.css';

createApp(App).use(cape).mount('#app');
