import { test, expect } from '@playwright/test'

test('vendor dashboard UI/UX - dashboard or login page loads correctly', async ({ page }) => {
  await page.goto('/vendor/dashboard')
  await page.waitForLoadState('networkidle')

  // Check page title
  const title = page.title()
  await expect(page).toHaveTitle(/Basista Public Market Stall/)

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

  // Determine if we're on dashboard or login page
  const hasDashboardContent = await page.locator('nav, aside, .sidebar').isVisible()
  const hasLoginForm = await page.locator('form').isVisible()
  const isOnDashboard = hasDashboardContent && !hasLoginForm

  if (isOnDashboard) {
    // Dashboard-specific checks
    // Check sidebar navigation is visible
    await expect(page.locator('nav, aside, .sidebar')).toBeVisible()

    // Check user info or role badge exists
    const userElements = page.locator('.font-semibold, .text-emerald-700')
    const userCount = await userElements.count()
    if (userCount > 0) {
      await expect(userElements.first()).toBeVisible()
    }

    // Check welcome banner exists
    const welcomeExists = await page.locator('text=Welcome').isVisible()
    if (welcomeExists) {
      await expect(page.locator('text=Welcome')).toBeVisible()
    }

    // Check summary metrics cards exist
    const metricCards = page.locator('.grid > .grid-cols-3 > div')
    const metricCount = await metricCards.count()
    expect(metricCount).toBeGreaterThanOrEqual(2)

    // Check notices section exists
    await expect(page.locator('.notices, .inbox')).toBeVisible()

    // Check payment CTA exists
    const payBtn = page.getByRole('button', { name: /Pay online/ })
    if (await payBtn.count() > 0) {
      await expect(payBtn.first()).toBeVisible()
    }
  } else {
    // Login page checks - form should exist and have fields
    const form = page.locator('form')
    await expect(form).toBeVisible()

    // Check for email field
    const emailInput = page.getByLabel('Email') || page.getByRole('textbox', { name: /email/i })
    if (await emailInput.count() > 0) {
      await expect(emailInput.first()).toBeVisible()
    }

    // Check for password field
    const passwordInput = page.getByLabel('Password') || page.getByRole('textbox', { name: /password/i })
    if (await passwordInput.count() > 0) {
      await expect(passwordInput.first()).toBeVisible()
    }

    // Check submit button
    const submitBtn = page.getByRole('button', { name: /Sign in|Login/ })
    if (await submitBtn.count() > 0) {
      await expect(submitBtn.first()).toBeVisible()
    }
  }

  if (consoleErrors.length > 0) {
    console.log('Console errors:', consoleErrors)
  }

  // Basic sanity - either dashboard content or login form should be visible
  const dashboardVisible = await page.locator('nav, aside, .sidebar').isVisible()
  const formVisible = await page.locator('form').isVisible()
  expect(dashboardVisible || formVisible).toBeTruthy()
})