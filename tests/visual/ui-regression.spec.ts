import { test, expect } from '@playwright/test';

test.describe('Visual Regression Testing - AI Enhanced @visual', () => {
  
  test('AI: Homepage visual baseline', async ({ page }) => {
    await page.goto('/');
    
    // AI: Wait for page to fully load
    await page.waitForLoadState('networkidle');
    
    // AI: Take full page screenshot for baseline
    await expect(page).toHaveScreenshot('homepage-full.png', {
      fullPage: true,
      animations: 'disabled'
    });
  });

  test('AI: Authentication page visual validation', async ({ page }) => {
    await page.goto('/auth');
    
    // AI: Wait for all elements to render
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1000); // Allow for animations
    
    // AI: Mask dynamic elements (timestamps, random IDs)
    await page.addStyleTag({
      content: `
        [data-testid="timestamp"], 
        .timestamp,
        [class*="animation"],
        [class*="animate"] {
          animation-duration: 0s !important;
          animation-delay: 0s !important;
          transition-duration: 0s !important;
        }
      `
    });

    // AI: Screenshot auth form
    const authForm = page.locator('form, [role="form"]').first();
    if (await authForm.count() > 0) {
      await expect(authForm).toHaveScreenshot('auth-form.png');
    }
    
    // AI: Full page screenshot
    await expect(page).toHaveScreenshot('auth-page-full.png', {
      fullPage: true,
      animations: 'disabled'
    });
  });

  test('AI: Mobile responsive visual tests', async ({ page }) => {
    const mobileViewports = [
      { width: 390, height: 844, name: 'iphone-12' },
      { width: 414, height: 896, name: 'iphone-11' },
      { width: 360, height: 640, name: 'android' }
    ];

    for (const viewport of mobileViewports) {
      await page.setViewportSize({ width: viewport.width, height: viewport.height });
      await page.goto('/auth');
      await page.waitForLoadState('networkidle');
      
      // AI: Mobile-specific screenshot
      await expect(page).toHaveScreenshot(`auth-mobile-${viewport.name}.png`, {
        fullPage: true,
        animations: 'disabled'
      });
    }
  });

  test('AI: Dark mode visual validation', async ({ page }) => {
    await page.goto('/auth');
    
    // AI: Check if dark mode is available
    const darkModeToggle = page.locator('[data-theme="dark"], .dark-mode, [class*="theme"], button:has-text("dark")');
    
    if (await darkModeToggle.count() > 0) {
      await darkModeToggle.first().click();
      await page.waitForTimeout(500); // Allow theme transition
      
      await expect(page).toHaveScreenshot('auth-dark-mode.png', {
        fullPage: true,
        animations: 'disabled'
      });
    } else {
      // AI: Force dark mode via CSS if toggle not available
      await page.addStyleTag({
        content: `
          * {
            filter: invert(1) hue-rotate(180deg) !important;
          }
          img, video, svg {
            filter: invert(1) hue-rotate(180deg) !important;
          }
        `
      });
      
      await expect(page).toHaveScreenshot('auth-forced-dark.png', {
        fullPage: true
      });
    }
  });

  test('AI: Interactive states visual validation', async ({ page }) => {
    await page.goto('/auth');
    await page.waitForLoadState('networkidle');

    const interactiveElements = [
      'button',
      'input',
      'a',
      '[role="button"]',
      '[tabindex]'
    ];

    for (const selector of interactiveElements) {
      const elements = page.locator(selector);
      const count = await elements.count();

      for (let i = 0; i < Math.min(count, 3); i++) {
        const element = elements.nth(i);
        
        // AI: Test hover state
        await element.hover();
        await page.waitForTimeout(200);
        await expect(element).toHaveScreenshot(`${selector.replace(/[^a-zA-Z0-9]/g, '')}-hover-${i}.png`);
        
        // AI: Test focus state
        if (await element.getAttribute('tabindex') !== '-1') {
          await element.focus();
          await page.waitForTimeout(200);
          await expect(element).toHaveScreenshot(`${selector.replace(/[^a-zA-Z0-9]/g, '')}-focus-${i}.png`);
        }
      }
    }
  });

  test('AI: Error states visual validation', async ({ page }) => {
    await page.goto('/auth');
    
    // AI: Trigger validation errors
    const emailInput = page.locator('input[type="email"]').first();
    const passwordInput = page.locator('input[type="password"]').first();
    const submitButton = page.locator('button[type="submit"]').first();

    if (await emailInput.count() > 0 && await submitButton.count() > 0) {
      // AI: Test invalid email error
      await emailInput.fill('invalid-email');
      await passwordInput.fill('123');
      await submitButton.click();
      
      await page.waitForTimeout(1000);
      
      // AI: Screenshot error states
      const errorElements = page.locator('[class*="error"], [role="alert"], .text-red-500');
      if (await errorElements.count() > 0) {
        await expect(page).toHaveScreenshot('auth-error-states.png', {
          animations: 'disabled'
        });
      }
    }
  });

  test('AI: Loading states visual validation', async ({ page }) => {
    // AI: Slow down network to capture loading states
    await page.route('**/*', async route => {
      await new Promise(resolve => setTimeout(resolve, 500));
      await route.continue();
    });

    await page.goto('/auth');
    
    // AI: Capture loading spinners/skeletons
    const loadingElements = page.locator('[class*="loading"], [class*="spinner"], [class*="skeleton"]');
    if (await loadingElements.count() > 0) {
      await expect(page).toHaveScreenshot('auth-loading-states.png');
    }
    
    await page.waitForLoadState('networkidle');
  });
});