import { defineConfig, devices } from '@playwright/test'

export default defineConfig({
    testDir: './tests',
    timeout: 30000,
    expect: {
        timeout: 5000,
    },
    fullyParallel: true,
    workers: process.env.CI ? 1 : 5,
    reporter: 'list',
    use: {
        baseURL: 'http://127.0.0.1:8000',
        headless: true,
        viewport: { width: 1280, height: 720 },
        trace: 'on-first-retry',
    },
    projects: [
        {
            name: 'Chromium',
            use: { ...devices['Desktop Chrome'] },
        },
    ],
})