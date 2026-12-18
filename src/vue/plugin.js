import { resolveTheme } from '../core/theme/theme.js';
import { THEME_KEY } from './context/theme.js';
import { HTTP_CLIENT_KEY } from './context/http.js';
import { NAVIGATOR_KEY } from './context/navigator.js';
import { TRANSLATOR_KEY } from './context/translator.js';
import { VIEW_STATE_KEY } from './context/viewState.js';

/**
 * Sets Cape up for a whole application:
 *
 *     createApp(App).use(cape, { theme, t, locale: 'de', http, navigate, viewState });
 *
 * Every option is optional; without the plugin the components run on the default theme and
 * their English wording.
 */
export const cape = {
    install(app, options = {}) {
        app.provide(THEME_KEY, resolveTheme(options.theme));

        if (options.t || options.locale) {
            app.provide(TRANSLATOR_KEY, { t: options.t, locale: options.locale });
        }

        if (options.http) {
            app.provide(HTTP_CLIENT_KEY, options.http);
        }

        if (options.navigate) {
            app.provide(NAVIGATOR_KEY, options.navigate);
        }

        if (options.viewState) {
            app.provide(VIEW_STATE_KEY, options.viewState);
        }
    },
};
