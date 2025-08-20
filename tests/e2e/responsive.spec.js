import { test, expect } from '@playwright/test';

test.describe('Customer Journey Flow - Responsive Design', () => {
  
  test('should work correctly on desktop', async ({ page }) => {
    await page.setViewportSize({ width: 1920, height: 1080 });
    await page.goto('/');
    await page.waitForTimeout(500);
    
    // All elements should be visible
    await expect(page.locator('.toolbar')).toBeVisible();
    await expect(page.locator('.hint')).toBeVisible();
    await expect(page.locator('.legend')).toBeVisible();
    await expect(page.locator('.node')).toHaveCount(4);
    
    // Nodes should have proper spacing
    const nodes = page.locator('.node');
    const firstNodeBox = await nodes.first().boundingBox();
    const secondNodeBox = await nodes.nth(1).boundingBox();
    
    // Should have reasonable spacing between nodes
    expect(secondNodeBox.x - firstNodeBox.x).toBeGreaterThan(150);
  });

  test('should work correctly on tablet', async ({ page }) => {
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.goto('/');
    await page.waitForTimeout(500);
    
    // All functionality should still work
    await expect(page.locator('.node')).toHaveCount(4);
    await expect(page.locator('.toolbar')).toBeVisible();
    
    // Should be able to edit titles
    const firstTitle = page.locator('.node').first().locator('.title');
    await firstTitle.dblclick();
    await expect(firstTitle).toHaveAttribute('contenteditable', 'true');
  });

  test('should work correctly on mobile', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto('/');
    await page.waitForTimeout(500);
    
    // Core functionality should work
    await expect(page.locator('.node')).toHaveCount(4);
    await expect(page.locator('.toolbar')).toBeVisible();
    
    // Hint text should be hidden on small screens (per CSS media query)
    const hint = page.locator('.hint');
    const isVisible = await hint.isVisible();
    expect(isVisible).toBe(false);
    
    // Nodes should have smaller minimum width
    const firstNode = page.locator('.node').first();
    const nodeWidth = await firstNode.evaluate(el => el.offsetWidth);
    expect(nodeWidth).toBeGreaterThan(140); // Should be at least 160px per CSS
    expect(nodeWidth).toBeLessThan(200);
  });

  test('should handle very small screens', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 568 });
    await page.goto('/');
    await page.waitForTimeout(500);
    
    // Should still be functional
    await expect(page.locator('.node')).toHaveCount(4);
    
    // Buttons should still be clickable
    await page.click('#addStage');
    await page.waitForTimeout(200);
    await expect(page.locator('.node')).toHaveCount(5);
  });

  test('should maintain functionality during viewport changes', async ({ page }) => {
    // Start with desktop
    await page.setViewportSize({ width: 1200, height: 800 });
    await page.goto('/');
    await page.waitForTimeout(500);
    
    // Add a new stage
    await page.click('#addStage');
    await page.waitForTimeout(200);
    let nodeCount = await page.locator('.node').count();
    expect(nodeCount).toBe(5);
    
    // Resize to mobile
    await page.setViewportSize({ width: 375, height: 667 });
    await page.waitForTimeout(200);
    
    // Should maintain the same number of nodes
    nodeCount = await page.locator('.node').count();
    expect(nodeCount).toBe(5);
    
    // Functionality should still work
    await page.click('#resetFlow');
    await page.waitForTimeout(200);
    nodeCount = await page.locator('.node').count();
    expect(nodeCount).toBe(4);
  });

  test('should handle window resize events', async ({ page }) => {
    await page.goto('/');
    await page.waitForTimeout(500);
    
    // Initial load
    await expect(page.locator('path.link')).toHaveCount(3);
    
    // Resize window
    await page.setViewportSize({ width: 800, height: 600 });
    await page.waitForTimeout(200);
    
    // Links should still be rendered correctly (they update on resize)
    await expect(page.locator('path.link')).toHaveCount(3);
    
    // Links should have proper path data
    const firstLink = page.locator('path.link').first();
    const pathData = await firstLink.getAttribute('d');
    expect(pathData).toContain('M '); // Should start with move command
    expect(pathData).toContain(' C '); // Should contain curve command
  });

  test('should maintain aspect ratios and positioning', async ({ page }) => {
    await page.goto('/');
    await page.waitForTimeout(500);
    
    const testViewports = [
      { width: 1920, height: 1080 }, // Desktop
      { width: 1024, height: 768 },  // Tablet landscape
      { width: 768, height: 1024 },  // Tablet portrait
      { width: 375, height: 667 }    // Mobile
    ];
    
    for (const viewport of testViewports) {
      await page.setViewportSize(viewport);
      await page.waitForTimeout(200);
      
      // Header should always be at the top
      const header = page.locator('header');
      const headerBox = await header.boundingBox();
      expect(headerBox.y).toBe(0);
      
      // Canvas should fill remaining space
      const canvas = page.locator('.canvas');
      const canvasBox = await canvas.boundingBox();
      expect(canvasBox.width).toBeGreaterThan(200);
      expect(canvasBox.height).toBeGreaterThan(200);
      
      // Legend should be in bottom-right
      const legend = page.locator('.legend');
      const legendBox = await legend.boundingBox();
      expect(legendBox.x + legendBox.width).toBeCloseTo(viewport.width, 20);
      expect(legendBox.y + legendBox.height).toBeCloseTo(viewport.height - 54, 20); // Accounting for header height
    }
  });

  test('should handle orientation changes', async ({ page }) => {
    // Simulate mobile portrait
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto('/');
    await page.waitForTimeout(500);
    
    await expect(page.locator('.node')).toHaveCount(4);
    
    // Simulate rotation to landscape
    await page.setViewportSize({ width: 667, height: 375 });
    await page.waitForTimeout(200);
    
    // Should still work correctly
    await expect(page.locator('.node')).toHaveCount(4);
    
    // Should be able to interact
    const firstTitle = page.locator('.node').first().locator('.title');
    await firstTitle.dblclick();
    await expect(firstTitle).toHaveAttribute('contenteditable', 'true');
  });
});
