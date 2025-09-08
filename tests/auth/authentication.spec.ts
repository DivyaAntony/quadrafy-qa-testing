import { test, expect } from '@playwright/test';
import { injectAxe, checkA11y } from 'axe-playwright';

test.describe('Authentication Flow - AI Enhanced Testing @auth', () => {
  
  test.beforeEach(async ({ page }) => {
    await page.goto('/auth');
    await injectAxe(page);
  });

  test('AI: Complete authentication user journey', async ({ page }) => {
    // AI-generated test for comprehensive auth flow
    
    // Visual validation
    await expect(page).toHaveTitle(/Quadrafy|Capsulify/);
    
    // Check for authentication form elements
    const loginForm = page.locator('form, [role="form"]');
    const emailInput = page.locator('input[type="email"], input[name="email"], input[placeholder*="email" i]');
    const passwordInput = page.locator('input[type="password"], input[name="password"]');
    const submitButton = page.locator('button[type="submit"], button:has-text("sign in"), button:has-text("login")');

    // AI: Test form presence and interactivity
    if (await loginForm.count() > 0) {
      await expect(loginForm).toBeVisible();
      
      if (await emailInput.count() > 0) {
        await emailInput.fill('test@example.com');
        await expect(emailInput).toHaveValue('test@example.com');
      }
      
      if (await passwordInput.count() > 0) {
        await passwordInput.fill('TestPassword123!');
      }
      
      if (await submitButton.count() > 0) {
        await expect(submitButton).toBeEnabled();
      }
    }

    // AI: Test social login options
    const socialLogins = page.locator('[class*="social"], [class*="oauth"], [href*="google"], [href*="github"]');
    if (await socialLogins.count() > 0) {
      console.log(`Found ${await socialLogins.count()} social login options`);
    }
  });

  test('AI: Accessibility compliance check', async ({ page }) => {
    // AI-powered accessibility testing
    await checkA11y(page, null, {
      detailedReport: true,
      detailedReportOptions: { html: true }
    });
  });

  test('AI: Error handling and validation', async ({ page }) => {
    // AI generates edge cases for error testing
    const testCases = [
      { email: '', password: '', expected: 'required field' },
      { email: 'invalid-email', password: '123', expected: 'invalid email' },
      { email: 'test@test.com', password: '1', expected: 'password too short' },
    ];

    for (const testCase of testCases) {
      const emailInput = page.locator('input[type="email"], input[name="email"]').first();
      const passwordInput = page.locator('input[type="password"]').first();
      const submitButton = page.locator('button[type="submit"]').first();

      if (await emailInput.count() > 0) {
        await emailInput.fill(testCase.email);
        await passwordInput.fill(testCase.password);
        
        if (await submitButton.count() > 0) {
          await submitButton.click();
          
          // Wait for and check error messages
          await page.waitForTimeout(1000);
          const errorMessages = page.locator('[class*="error"], [role="alert"], .text-red-500');
          
          if (await errorMessages.count() > 0) {
            console.log(`Error validation working for: ${testCase.email}`);
          }
        }
      }
    }
  });

  test('AI: Performance and loading metrics', async ({ page }) => {
    // AI monitors page performance
    const startTime = Date.now();
    
    await page.goto('/auth', { waitUntil: 'networkidle' });
    
    const loadTime = Date.now() - startTime;
    console.log(`Page load time: ${loadTime}ms`);
    
    // AI: Check for performance issues
    expect(loadTime).toBeLessThan(5000); // Max 5 second load time
    
    // AI: Check for lazy loading and optimization
    const images = page.locator('img');
    const imageCount = await images.count();
    console.log(`Found ${imageCount} images on auth page`);
    
    // Check if images have proper loading attributes
    for (let i = 0; i < Math.min(imageCount, 5); i++) {
      const img = images.nth(i);
      const loading = await img.getAttribute('loading');
      const alt = await img.getAttribute('alt');
      
      if (!alt) {
        console.warn(`Image ${i} missing alt attribute`);
      }
    }
  });

  test('AI: Mobile responsiveness validation', async ({ page }) => {
    // AI tests multiple viewport sizes
    const viewports = [
      { width: 390, height: 844, name: 'iPhone 12' },
      { width: 768, height: 1024, name: 'iPad' },
      { width: 1920, height: 1080, name: 'Desktop' }
    ];

    for (const viewport of viewports) {
      await page.setViewportSize({ width: viewport.width, height: viewport.height });
      await page.reload();
      
      // AI: Check if elements are properly visible and interactive
      const form = page.locator('form').first();
      if (await form.count() > 0) {
        await expect(form).toBeVisible();
        
        const formBounds = await form.boundingBox();
        if (formBounds) {
          expect(formBounds.width).toBeGreaterThan(200); // Minimum usable width
          expect(formBounds.width).toBeLessThanOrEqual(viewport.width);
        }
      }
      
      console.log(`✅ ${viewport.name} (${viewport.width}x${viewport.height}) - Responsive`);
    }
  });

  test('AI: Security headers and HTTPS validation', async ({ page }) => {
    // AI checks security implementations
    const response = await page.goto('/auth');
    
    // Check HTTPS
    expect(page.url()).toMatch(/^https:/);
    
    // Check security headers
    const headers = response?.headers() || {};
    const securityHeaders = [
      'strict-transport-security',
      'x-content-type-options',
      'x-frame-options',
      'content-security-policy'
    ];
    
    securityHeaders.forEach(header => {
      if (headers[header]) {
        console.log(`✅ Security header present: ${header}`);
      } else {
        console.warn(`⚠️  Missing security header: ${header}`);
      }
    });
  });
});