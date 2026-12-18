import { readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';
import { build } from 'vite';

// The Vue plugin reads this while the config is loaded; set later, the files keep code for development.
process.env.NODE_ENV = 'production';

const { default: shared } = await import('../vite.config.js');

const here = (path) => fileURLToPath(new URL(path, import.meta.url));
const dist = here('../../dist');

const EXTRAS = /^(@tiptap\/.+|prosemirror-.+|orderedmap|rope-sequence|w3c-keyname|linkifyjs|@heroicons\/vue)$/;

const FLAVOURS = [
    { name: 'html', entry: '../../src/elements/cdn.js', packages: [/^(vue|@vue\/.+)$/, EXTRAS], external: {}, limit: 530_000 },
    { name: 'vue', entry: '../../src/vue/cdn.js', packages: [EXTRAS], external: { vue: 'Vue' }, limit: 490_000 },
];

const packageOf = (id) => id.split('node_modules/').pop().match(/^(@[^/]+\/)?[^/]+/)[0];
const folderOf = (id) => `${id.slice(0, id.lastIndexOf('node_modules/'))}node_modules/${packageOf(id)}`.replace(/^\0/, '');

const bundled = new Map();

/** Stops the build when a file holds a package its page never asked for, or has grown past its limit. */
function contentGuard({ name, packages, limit }) {
    return {
        name: 'cape-content-guard',
        generateBundle(_, bundle) {
            const chunk = bundle[`${name}/cape.js`];
            const modules = Object.keys(chunk.modules).filter((id) => id.includes('node_modules/'));
            const held = new Set(modules.map(packageOf));
            const foreign = [...held].filter((found) => !packages.some((allowed) => allowed.test(found)));

            modules.forEach((id) => bundled.set(packageOf(id), folderOf(id)));

            const size = gzipSync(chunk.code).length;

            const missing = Object.keys(chunk.modules).filter((id) => id.includes('optional-peer-dep'));

            if (missing.length) {
                this.error(`dist/${name}/cape.js is incomplete, not installed in the playground: ${missing.join(', ')}`);
            }

            if (foreign.length) {
                this.error(`dist/${name}/cape.js must not contain ${foreign.join(', ')}`);
            }

            if (size > limit) {
                this.error(`dist/${name}/cape.js has ${size} bytes compressed, the limit is ${limit}`);
            }
        },
    };
}

// The stylesheet is the same for every flavour, so only the first one, which imports Tailwind, writes it.
const withoutStyles = {
    name: 'cape-without-styles',
    enforce: 'post',
    generateBundle: {
        order: 'post',
        handler(_, bundle) {
            Object.keys(bundle).filter((file) => file.endsWith('.css')).forEach((file) => delete bundle[file]);
        },
    },
};

function licenceOf([name, folder]) {
    const { version, license } = JSON.parse(readFileSync(`${folder}/package.json`, 'utf8'));
    const file = readdirSync(folder).find((entry) => /^licen[cs]e/i.test(entry));

    return `${name} ${version} (${license})\n\n${file ? readFileSync(`${folder}/${file}`, 'utf8').trim() : 'See https://www.npmjs.com/package/' + name}`;
}

rmSync(dist, { recursive: true, force: true });

for (const flavour of FLAVOURS) {
    await build({
        configFile: false,
        root: here('..'),
        publicDir: false,
        plugins: [shared.plugins, contentGuard(flavour), flavour.name === 'html' ? null : withoutStyles],
        resolve: shared.resolve,
        define: { 'process.env.NODE_ENV': JSON.stringify('production') },
        build: {
            outDir: dist,
            emptyOutDir: false,
            lib: { entry: here(flavour.entry), name: 'Cape', formats: ['iife'], fileName: () => `${flavour.name}/cape.js`, cssFileName: 'cape' },
            rollupOptions: { external: Object.keys(flavour.external), output: { globals: flavour.external } },
        },
    });
}

writeFileSync(`${dist}/THIRD-PARTY-LICENSES.txt`, `The scripts in this folder contain the packages below.\n\n${[...bundled].sort(([a], [b]) => a.localeCompare(b)).map(licenceOf).join('\n\n----------\n\n')}\n`);
