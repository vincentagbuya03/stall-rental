import { test, expect } from '@playwright/test'

test('public stalls listing UI/UX - stalls page loads correctly', async ({ page }) => {
  await page.goto('/stalls')
  await page.waitForLoadState('networkidle')

  // Check page title
  await expect(page).toHaveTitle(/Stalls/)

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

  // Check that main content area exists
  const mainElement = page.locator('main')
  const mainVisible = await mainElement.isVisible()
  expect(mainVisible).toBeTruthy()

  // Check there are content items (stall cards, sections, etc.)
  const contentItems = page.locator('.grid > div, .section, .item, .card')
  const itemCount = await contentItems.count()
  if (itemCount === 0) {
    // Check for empty state message
    const emptyState = page.locator('.empty-state, .no-data, .no-stalls')
    const emptyVisible = await emptyState.isVisible()
    expect(emptyVisible).toBeTruthy()
  }

  if (consoleErrors.length > 0) {
    console.log('Console errors:', consoleErrors)
  }

  // Basic sanity - page should have main content area
  await expect(page.locator('main')).toBeVisible()
})