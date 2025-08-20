import { test, expect } from '@playwright/test';

test.describe('Customer Journey Flow - Performance', () => {
  
  test('should load quickly', async ({ page }) => {
    const startTime = Date.now();
    
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(500); // Wait for initial render
    
    const loadTime = Date.now() - startTime;
    
    // Should load within reasonable time (adjust threshold as needed)
    expect(loadTime).toBeLessThan(3000);
    
    // Core elements should be visible
    await expect(page.locator('.node')).toHaveCount(4);
    await expect(page.locator('path.link')).toHaveCount(3);
  });

  test('should handle many nodes efficiently', async ({ page }) => {
    await page.goto('/');
    await page.waitForTimeout(500);
    
    const startTime = Date.now();
    
    // Add many nodes
    for (let i = 0; i < 20; i++) {
      await page.click('#addStage');
      await page.waitForTimeout(50); // Small delay to prevent overwhelming
    }
    
    const addTime = Date.now() - startTime;
    
    // Should handle adding many nodes reasonably quickly
    expect(addTime).toBeLessThan(10000); // 10 seconds max for 20 nodes
    
    // All nodes should be present
    await expect(page.locator('.node')).toHaveCount(24); // 4 original + 20 new
  });

  test('should handle rapid interactions smoothly', async ({ page }) => {
    await page.goto('/');
    await page.waitForTimeout(500);
    
    const startTime = Date.now();
    
    // Rapid button clicks
    for (let i = 0; i < 5; i++) {
      await page.click('#addStage');
      await page.click('#resetFlow');
    }
    
    const interactionTime = Date.now() - startTime;
    
    // Should handle rapid interactions without significant delay
    expect(interactionTime).toBeLessThan(5000);
    
    // Should end up in consistent state (reset to default)
    await expect(page.locator('.node')).toHaveCount(4);
  });

  test('should handle dragging performance', async ({ page }) => {
    await page.goto('/');
    await page.waitForTimeout(500);
    
    const firstNode = page.locator('.node').first();
    const dragHandle = firstNode.locator('.drag-handle');
    
    const startTime = Date.now();
    
    // Perform multiple drag operations
    for (let i = 0; i < 5; i++) {
      await dragHandle.dragTo(page.locator('.canvas'), {
        targetPosition: { x: 100 + (i * 50), y: 200 + (i * 30) }
      });
      await page.waitForTimeout(50);
    }
    
    const dragTime = Date.now() - startTime;
    
    // Dragging should be responsive
    expect(dragTime).toBeLessThan(3000);
    
    // Node should be in final position
    const finalBox = await firstNode.boundingBox();
    expect(finalBox.x).toBeGreaterThan(250); // Should have moved significantly
  });

  test('should handle connection creation performance', async ({ page }) => {
    await page.goto('/');
    await page.waitForTimeout(500);
    
    // Add several nodes first
    for (let i = 0; i < 5; i++) {
      await page.click('#addStage');
      await page.waitForTimeout(100);
    }
    
    const startTime = Date.now();
    
    // Create multiple connections
    const nodes = page.locator('.node');
    for (let i = 0; i < 3; i++) {
      const sourceOutput = nodes.nth(i + 4).locator('.port.output');
      const targetInput = nodes.nth((i + 5) % 9).locator('.port.input');
      
      await sourceOutput.dragTo(targetInput);
      await page.waitForTimeout(100);
    }
    
    const connectionTime = Date.now() - startTime;
    
    // Connection creation should be efficient
    expect(connectionTime).toBeLessThan(5000);
    
    // Connections should be visible
    const linkCount = await page.locator('path.link').count();
    expect(linkCount).toBeGreaterThan(3); // Should have more than the default 3
  });

  test('should handle resize performance', async ({ page }) => {
    await page.goto('/');
    await page.waitForTimeout(500);
    
    const viewports = [
      { width: 1920, height: 1080 },
      { width: 1024, height: 768 },
      { width: 768, height: 1024 },
      { width: 375, height: 667 },
      { width: 1200, height: 800 }
    ];
    
    const startTime = Date.now();
    
    // Rapidly change viewport sizes
    for (const viewport of viewports) {
      await page.setViewportSize(viewport);
      await page.waitForTimeout(50);
    }
    
    const resizeTime = Date.now() - startTime;
    
    // Resize operations should be quick
    expect(resizeTime).toBeLessThan(3000);
    
    // Should still be functional after resizing
    await expect(page.locator('.node')).toHaveCount(4);
    await expect(page.locator('path.link')).toHaveCount(3);
  });

  test('should not have memory leaks with repeated actions', async ({ page }) => {
    await page.goto('/');
    await page.waitForTimeout(500);
    
    // Get initial memory usage (approximate via DOM element count)
    const getElementCount = () => page.evaluate(() => document.querySelectorAll('*').length);
    
    const initialElements = await getElementCount();
    
    // Perform many create/destroy cycles
    for (let i = 0; i < 10; i++) {
      // Add nodes
      await page.click('#addStage');
      await page.click('#addStage');
      await page.waitForTimeout(50);
      
      // Reset
      await page.click('#resetFlow');
      await page.waitForTimeout(50);
    }
    
    const finalElements = await getElementCount();
    
    // Should not have significantly more DOM elements (within reasonable bounds)
    expect(finalElements).toBeLessThan(initialElements + 50);
    
    // Should be in clean state
    await expect(page.locator('.node')).toHaveCount(4);
  });

  test('should handle complex interaction scenarios', async ({ page }) => {
    await page.goto('/');
    await page.waitForTimeout(500);
    
    const startTime = Date.now();
    
    // Complex scenario: create, connect, edit, delete
    for (let i = 0; i < 3; i++) {
      // Add stage
      await page.click('#addStage');
      await page.keyboard.type(`Stage ${i}`);
      await page.keyboard.press('Enter');
      
      // Create connection
      if (i > 0) {
        const lastNode = page.locator('.node').nth(-1);
        const prevNode = page.locator('.node').nth(-2);
        
        await prevNode.locator('.port.output').dragTo(lastNode.locator('.port.input'));
      }
      
      // Edit existing title
      const firstTitle = page.locator('.node').first().locator('.title');
      await firstTitle.dblclick();
      await page.keyboard.type(' Updated');
      await page.keyboard.press('Enter');
      
      await page.waitForTimeout(100);
    }
    
    const complexTime = Date.now() - startTime;
    
    // Complex interactions should complete in reasonable time
    expect(complexTime).toBeLessThan(10000);
    
    // Should have created the expected elements
    const nodeCount = await page.locator('.node').count();
    expect(nodeCount).toBe(7); // 4 original + 3 added
  });

  test('should maintain performance with concurrent operations', async ({ page }) => {
    await page.goto('/');
    await page.waitForTimeout(500);
    
    const startTime = Date.now();
    
    // Simulate concurrent operations (as much as possible in single-threaded browser)
    const operations = [];
    
    // Queue multiple operations
    operations.push(page.click('#addStage'));
    operations.push(page.locator('.node').first().locator('.title').dblclick());
    operations.push(page.click('#addStage'));
    
    // Wait for all to complete
    await Promise.all(operations);
    await page.waitForTimeout(200);
    
    const concurrentTime = Date.now() - startTime;
    
    // Should handle concurrent operations efficiently
    expect(concurrentTime).toBeLessThan(3000);
    
    // Should be in valid state
    const nodeCount = await page.locator('.node').count();
    expect(nodeCount).toBeGreaterThan(4);
  });
});
