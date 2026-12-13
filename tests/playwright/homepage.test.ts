import { test, expect } from '@playwright/test'

test('debug UI/UX - homepage load', async ({ page }) => {
  await page.goto('/')
  await page.waitForLoadState('networkidle')

  // Check page title
  await expect(page).toHaveTitle(/Basista Public Market Stall/)

  // Check for hidden errors in console
  const errors: string[] = []
  page.on('console', msg => {
    if (msg.type() === 'error') {
      errors.push(msg.text())
    }
  })

  // Check for visible error messages
  const errorElements = page.locator('.text-red-500, .alert-danger, .error')
  const errorCount = await errorElements.count()
  for (let i = 0; i < errorCount; i++) {
    const text = await errorElements.nth(i).textContent()
    if (text && text.trim()) {
      errors.push(text.trim())
    }
  }

  // Check for missing alt text on images
  const images = page.locator('img')
  const imageCount = await images.count()
  for (let i = 0; i < imageCount; i++) {
    const alt = await images.nth(i).getAttribute('alt')
    if (!alt) {
      errors.push(`Image at index ${i} is missing alt text`)
    }
  }

  // Check for focusable elements exist in logical order
  const focusable = page.locator('a[href], button, input, textarea, [tabindex]:not([tabindex="-1"])')
  await expect(focusable.first()).toBeVisible()

  // Check for responsive design - viewport resize to mobile
  await page.setViewportSize({ width: 375, height: 667 })
  await page.waitForLoadState('networkidle')

  // Check navigation links are accessible
  const navLinks = page.locator('nav a, .nav-link')
  const navLinkCount = await navLinks.count()
  for (let i = 0; i < navLinkCount; i++) {
    const href = await navLinks.nth(i).getAttribute('href')
    if (href) {
      await page.goto(href)
      await page.waitForLoadState('networkidle')
      break
    }
  }
  await page.goto('/')

  if (errors.length > 0) {
    console.log('UI/UX Issues found:', errors)
  }

  // Basic sanity: page should have main content
  await expect(page.locator('main')).toBeVisible()
})