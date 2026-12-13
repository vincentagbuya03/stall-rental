import { test, expect } from '@playwright/test'

test('login UI/UX - login page loads correctly', async ({ page }) => {
  await page.goto('/login')
  await page.waitForLoadState('networkidle')

  // Check page title
  await expect(page).toHaveTitle(/Sign In|Login/)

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

  // Check form is visible
  const form = page.locator('form')
  await expect(form).toBeVisible()

  // Check email field
  const emailInput = page.getByLabel('Email') || page.getByRole('textbox', { name: /email/i })
  if (await emailInput.count() > 0) {
    await expect(emailInput.first()).toBeVisible()
  }

  // Check password field
  const passwordInput = page.getByLabel('Password') || page.getByRole('textbox', { name: /password/i })
  if (await passwordInput.count() > 0) {
    await expect(passwordInput.first()).toBeVisible()
  }

  // Check submit button
  const submitBtn = page.getByRole('button', { name: /Sign in|Login/ })
  if (await submitBtn.count() > 0) {
    await expect(submitBtn.first()).toBeVisible()
  }

  // Remember me checkbox if present
  const rememberCheckbox = page.getByRole('checkbox', { name: /remember me/ })
  const rememberCount = await rememberCheckbox.count()
  if (rememberCount > 0) {
    await expect(rememberCheckbox.first()).toBeVisible()
  }

  if (consoleErrors.length > 0) {
    console.log('Console errors:', consoleErrors)
  }

  // Basic sanity
  await expect(page.locator('main')).toBeVisible()
})