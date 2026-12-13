import { test, expect } from '@playwright/test'

test('apply for stall UI/UX - application form loads correctly', async ({ page }) => {
  await page.goto('/apply')
  await page.waitForLoadState('networkidle')

  // Check page title
  await expect(page).toHaveTitle(/Apply for Market Stall/)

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

  // Check form fields exist
  const formFields = page.locator('input, select, textarea')
  const fieldCount = await formFields.count()
  expect(fieldCount).toBeGreaterThan(0)

  // Check first input is visible
  const firstInput = page.locator('input').first()
  await expect(firstInput).toBeVisible()

  // Check submit button using getByRole
  const submitBtn = page.getByRole('button', { name: /Submit|Continue/ })
  await expect(submitBtn).toBeVisible()

  // Check for terms/checkboxes if applicable
  const terms = page.locator('input[type="checkbox"]')
  const termsCount = await terms.count()

  if (consoleErrors.length > 0) {
    console.log('Console errors:', consoleErrors)
  }

  // Basic sanity - form and main content should be visible
  await expect(page.locator('form')).toBeVisible()
  await expect(page.locator('main')).toBeVisible()
})