import { createApp } from 'vue';
import { cape } from '@cape-ui/cape-ui/vue';
import App from './App.vue';
import './style.css';

const params = new URLSearchParams(window.location.search);

const german = {
    'Loading…': 'Lädt…',
    Edit: 'Bearbeiten',
    Save: 'Speichern',
    Cancel: 'Abbrechen',
};

const options = params.get('locale') === 'de' ? { t: (key) => german[key] ?? key, locale: 'de' } : {};

if (params.get('dark') === '1') {
    document.documentElement.classList.add('dark');
}

createApp(App).use(cape, options).mount('#app');
