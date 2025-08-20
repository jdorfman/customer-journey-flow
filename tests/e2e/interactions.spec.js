import { test, expect } from '@playwright/test';

test.describe('Customer Journey Flow - User Interactions', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(500); // Wait for initial load
  });

  test('should drag nodes to new positions', async ({ page }) => {
    const firstNode = page.locator('.node').first();
    const dragHandle = firstNode.locator('.drag-handle');
    
    // Get initial position
    const initialBox = await firstNode.boundingBox();
    
    // Drag to new position
    await dragHandle.dragTo(page.locator('.canvas'), {
      targetPosition: { x: initialBox.x + 100, y: initialBox.y + 50 }
    });
    
    // Check that position has changed
    const newBox = await firstNode.boundingBox();
    expect(newBox.x).toBeGreaterThan(initialBox.x + 50);
  });

  test('should create connections between nodes', async ({ page }) => {
    // Get initial link count
    const initialLinkCount = await page.locator('path.link').count();
    
    // Get output port from first node and input port from last node
    const firstNodeOutput = page.locator('.node').first().locator('.port.output');
    const lastNodeInput = page.locator('.node').last().locator('.port.input');
    
    // Create connection by dragging from output to input
    await firstNodeOutput.dragTo(lastNodeInput);
    
    // Wait for connection to be created
    await page.waitForTimeout(200);
    
    // Check that a new link was created
    const newLinkCount = await page.locator('path.link').count();
    expect(newLinkCount).toBe(initialLinkCount + 1);
  });

  test('should show connection preview while dragging', async ({ page }) => {
    const firstNodeOutput = page.locator('.node').first().locator('.port.output');
    
    // Start dragging from output port
    await firstNodeOutput.hover();
    await page.mouse.down();
    
    // Move mouse to create preview
    await page.mouse.move(400, 300);
    
    // Should show preview connection
    await expect(page.locator('path[data-state="preview"]')).toBeVisible();
    
    // Release mouse
    await page.mouse.up();
    
    // Preview should be removed
    await expect(page.locator('path[data-state="preview"]')).not.toBeVisible();
  });

  test('should prevent duplicate connections', async ({ page }) => {
    // Default connections exist between adjacent nodes
    const initialLinkCount = await page.locator('path.link').count();
    
    // Try to create duplicate connection between first and second node
    const firstNodeOutput = page.locator('.node').nth(0).locator('.port.output');
    const secondNodeInput = page.locator('.node').nth(1).locator('.port.input');
    
    await firstNodeOutput.dragTo(secondNodeInput);
    await page.waitForTimeout(200);
    
    // Should show status message about existing connection
    await expect(page.locator('#status')).toContainText('Connection already exists');
    
    // Link count should not change
    const newLinkCount = await page.locator('path.link').count();
    expect(newLinkCount).toBe(initialLinkCount);
  });

  test('should select and delete connections', async ({ page }) => {
    // Click on a connection to select it
    const firstLink = page.locator('path.link').first();
    await firstLink.click();
    
    // Connection should have selection styling (golden color)
    const stroke = await firstLink.evaluate(el => getComputedStyle(el).stroke);
    expect(stroke).toBe('rgb(255, 210, 122)'); // #ffd27a
    
    // Get initial count
    const initialLinkCount = await page.locator('path.link').count();
    
    // Press Delete key
    await page.keyboard.press('Delete');
    
    // Wait for deletion
    await page.waitForTimeout(200);
    
    // Should show status message
    await expect(page.locator('#status')).toContainText('Connection deleted');
    
    // Link should be removed
    const newLinkCount = await page.locator('path.link').count();
    expect(newLinkCount).toBe(initialLinkCount - 1);
  });

  test('should handle keyboard shortcuts', async ({ page }) => {
    // Select a connection
    await page.locator('path.link').first().click();
    
    // Test Backspace key (alternative to Delete)
    const initialCount = await page.locator('path.link').count();
    await page.keyboard.press('Backspace');
    await page.waitForTimeout(200);
    
    const newCount = await page.locator('path.link').count();
    expect(newCount).toBe(initialCount - 1);
  });

  test('should handle title editing with keyboard shortcuts', async ({ page }) => {
    const firstTitle = page.locator('.node').first().locator('.title');
    const originalText = await firstTitle.textContent();
    
    // Enter edit mode
    await firstTitle.dblclick();
    
    // Type new text
    await page.keyboard.type('New Title');
    
    // Test Enter key to save
    await page.keyboard.press('Enter');
    
    await expect(firstTitle).toContainText('New Title');
    await expect(firstTitle).toHaveAttribute('contenteditable', 'false');
    
    // Test Escape key to cancel (edit another node)
    const secondTitle = page.locator('.node').nth(1).locator('.title');
    await secondTitle.dblclick();
    await page.keyboard.type('Changed');
    await page.keyboard.press('Escape');
    
    // Should revert to original text
    await expect(secondTitle).toContainText('Consideration'); // Original default
  });

  test('should show success messages for user actions', async ({ page }) => {
    const statusEl = page.locator('#status');
    
    // Edit a title
    const firstTitle = page.locator('.node').first().locator('.title');
    await firstTitle.dblclick();
    await page.keyboard.type('Updated');
    await page.keyboard.press('Enter');
    
    await expect(statusEl).toContainText('Stage updated');
    
    // Create a new connection (between non-adjacent nodes)
    const firstOutput = page.locator('.node').first().locator('.port.output');
    const lastInput = page.locator('.node').last().locator('.port.input');
    
    await firstOutput.dragTo(lastInput);
    await page.waitForTimeout(200);
    
    await expect(statusEl).toContainText('Connected');
  });

  test('should handle touch/pointer events on mobile viewports', async ({ page }) => {
    // Set mobile viewport
    await page.setViewportSize({ width: 375, height: 667 });
    await page.reload();
    await page.waitForTimeout(500);
    
    // Should still be functional on mobile
    await expect(page.locator('.node')).toHaveCount(4);
    
    // Touch interactions should work
    const firstTitle = page.locator('.node').first().locator('.title');
    await firstTitle.dblclick();
    await expect(firstTitle).toHaveAttribute('contenteditable', 'true');
  });

  test('should prevent dragging when clicking on ports or title', async ({ page }) => {
    const firstNode = page.locator('.node').first();
    const initialBox = await firstNode.boundingBox();
    
    // Try to drag from port (should not move node)
    const port = firstNode.locator('.port').first();
    await port.dragTo(page.locator('.canvas'), {
      targetPosition: { x: initialBox.x + 100, y: initialBox.y + 100 }
    });
    
    const newBox = await firstNode.boundingBox();
    // Node should not have moved significantly (within tolerance for browser differences)
    expect(Math.abs(newBox.x - initialBox.x)).toBeLessThan(10);
    expect(Math.abs(newBox.y - initialBox.y)).toBeLessThan(10);
  });
});
