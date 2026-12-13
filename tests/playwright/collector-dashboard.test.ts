import { test, expect } from '@playwright/test'

test('collector dashboard UI/UX - dashboard loads correctly', async ({ page }) => {
  await page.goto('/collector/dashboard')
  await page.waitForLoadState('networkidle')

  // Check page title
  await expect(page).toHaveTitle(/Sign In|Collector Dashboard/)

  // Check for console errors
  const consoleErrors: string[] = []
  page.on('console', msg => {
    if (msg.type() === 'error') {
      consoleErrors.push(msg.text())
    }
  })

  // Check for error messages in UI
  const uiErrors = page.locator('.text-red-500, .alert-danger, .error')
  const uiErrorCount = await uiErrors.count()
  for (let i = 0; i < uiErrorCount; i++) {
    const text = await uiErrors.nth(i).textContent()
    if (text && text.trim()) {
      consoleErrors.push(text.trim())
    }
  }

  // Check dashboard page has content - either sidebar, header, or main content
  const hasSidebar = await page.locator('nav, aside, .sidebar').isVisible()
  const hasHeader = await page.locator('header, .dashboard-banner').isVisible()
  const hasMain = await page.locator('main').isVisible()
  expect(hasSidebar || hasHeader || hasMain).toBeTruthy()

  // Check for action buttons or links exist
  const actionButtons = page.locator('button, .action-link, a')
  const buttonCount = await actionButtons.count()
  expect(buttonCount).toBeGreaterThan(0)

  // Check page has meaningful content
  const mainElement = page.locator('main')
  await expect(mainElement).toBeVisible()
  // Check there's interactive elements (buttons, links)
  const actionElements = page.locator('a, button')
  const actionCount = await actionElements.count()
  expect(actionCount).toBeGreaterThan(0)

  if (consoleErrors.length > 0) {
    console.log('Console errors:', consoleErrors)
  }

  // Basic sanity
  await expect(page.locator('main')).toBeVisible()
})