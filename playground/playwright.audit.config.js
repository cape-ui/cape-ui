import { defineConfig, devices } from '@playwright/test';

const port = 5191;

// Audits walk every page of the docs, so they run on request (`npm run audit`), not with the suite.
export default defineConfig({
    testDir: './audits',
    reporter: 'list',
    timeout: 600_000,
    use: {
        baseURL: `http://localhost:${port}/cape-ui/`,
        viewport: { width: 1920, height: 1080 },
        launchOptions: { executablePath: process.env.CHROME_PATH || undefined },
    },
    projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'], viewport: { width: 1920, height: 1080 } } }],
    webServer: [
        {
            command: `npx vitepress dev --port ${port} --strictPort`,
            cwd: '../docs',
            url: `http://localhost:${port}/cape-ui/`,
            reuseExistingServer: true,
            timeout: 120_000,
        },
        {
            command: 'npx vite --port 5192 --strictPort',
            url: 'http://localhost:5192',
            reuseExistingServer: true,
        },
    ],
});
