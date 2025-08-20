import { test, expect } from '@playwright/test';

test.describe('Customer Journey Flow - Accessibility', () => {

  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(500);
  });

  test('should have proper page structure and semantics', async ({ page }) => {
    // Check for proper HTML structure
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    
    // Should have descriptive title
    await expect(page).toHaveTitle('Customer Journey Flow');
    
    // Should have proper heading hierarchy
    await expect(page.locator('h1')).toContainText('Customer Journey Flow');
    
    // Check viewport meta tag exists
    const viewportMeta = page.locator('meta[name="viewport"]');
    await expect(viewportMeta).toHaveAttribute('content', 'width=device-width, initial-scale=1');
  });

  test('should be keyboard navigable', async ({ page }) => {
    // Focus should start on first interactive element
    await page.keyboard.press('Tab');
    
    // Should focus on first button
    const focusedElement = page.locator(':focus');
    await expect(focusedElement).toHaveAttribute('id', 'addStage');
    
    // Tab to next button
    await page.keyboard.press('Tab');
    await expect(page.locator(':focus')).toHaveAttribute('id', 'resetFlow');
    
    // Tab to nodes (if they're focusable in implementation)
    await page.keyboard.press('Tab');
    
    // Should be able to use keyboard to interact
    await page.keyboard.press('Enter'); // Should activate focused element
  });

  test('should have proper button accessibility', async ({ page }) => {
    const addButton = page.locator('#addStage');
    const resetButton = page.locator('#resetFlow');
    
    // Buttons should have accessible names
    await expect(addButton).toContainText('Add Stage');
    await expect(resetButton).toContainText('Reset');
    
    // Buttons should have title attributes for additional context
    await expect(addButton).toHaveAttribute('title', 'Add a new stage');
    await expect(resetButton).toHaveAttribute('title', 'Reset to default stages');
    
    // Buttons should be keyboard activatable
    await addButton.focus();
    await page.keyboard.press('Enter');
    await page.waitForTimeout(200);
    
    // Should have added a new stage
    await expect(page.locator('.node')).toHaveCount(5);
  });

  test('should handle screen reader considerations', async ({ page }) => {
    // Status messages should be announced
    const statusEl = page.locator('#status');
    
    // Trigger an action that shows status
    await page.click('#resetFlow');
    
    // Status should contain helpful message
    await expect(statusEl).toContainText('Reset to default');
    
    // Grid should be marked as decorative
    const grid = page.locator('.grid');
    await expect(grid).toHaveAttribute('aria-hidden', 'true');
    
    // Nodes should have meaningful content
    const firstNode = page.locator('.node').first();
    const title = firstNode.locator('.title');
    await expect(title).toContainText('Awareness');
  });

  test('should support high contrast mode', async ({ page }) => {
    // Test with forced-colors media query (simulate high contrast)
    await page.emulateMedia({ colorScheme: 'dark' });
    
    // Elements should still be visible and functional
    await expect(page.locator('.node')).toHaveCount(4);
    await expect(page.locator('path.link')).toHaveCount(3);
    
    // Should still be interactive
    await page.click('#addStage');
    await expect(page.locator('.node')).toHaveCount(5);
  });

  test('should handle focus management', async ({ page }) => {
    // When adding a new stage, focus should go to the title for editing
    await page.click('#addStage');
    await page.waitForTimeout(200);
    
    // Should be in edit mode (contenteditable)
    const editableTitle = page.locator('.title[contenteditable="true"]');
    await expect(editableTitle).toBeVisible();
    await expect(editableTitle).toBeFocused();
  });

  test('should provide clear visual feedback', async ({ page }) => {
    // Hover states should be clear
    const addButton = page.locator('#addStage');
    await addButton.hover();
    
    // Focus states should be visible
    await addButton.focus();
    
    // Active/pressed states should provide feedback
    await addButton.click();
    await page.waitForTimeout(200);
    
    // Selection states should be clear (for connections)
    const firstLink = page.locator('path.link').first();
    await firstLink.click();
    
    // Selected link should have different styling
    const stroke = await firstLink.evaluate(el => getComputedStyle(el).stroke);
    expect(stroke).toBe('rgb(255, 210, 122)'); // Selection color
  });

  test('should handle text scaling', async ({ page }) => {
    // Test with increased text size (simulate browser zoom)
    await page.addStyleTag({
      content: `
        * {
          font-size: 18px !important; /* Increased from default 14px */
        }
      `
    });
    
    // Should still be functional with larger text
    await expect(page.locator('.node')).toHaveCount(4);
    await page.click('#addStage');
    await expect(page.locator('.node')).toHaveCount(5);
    
    // Text should be readable
    await expect(page.locator('.node').first().locator('.title')).toBeVisible();
  });

  test('should support reduced motion preferences', async ({ page }) => {
    // Simulate prefers-reduced-motion
    await page.emulateMedia({ reducedMotion: 'reduce' });
    
    // Should still be functional without animations
    await expect(page.locator('.node')).toHaveCount(4);
    
    // Interactions should work without motion
    await page.click('#addStage');
    await expect(page.locator('.node')).toHaveCount(5);
    
    // Drag operations should still work
    const firstNode = page.locator('.node').first();
    const initialBox = await firstNode.boundingBox();
    
    await firstNode.locator('.drag-handle').dragTo(page.locator('.canvas'), {
      targetPosition: { x: initialBox.x + 50, y: initialBox.y + 50 }
    });
    
    const newBox = await firstNode.boundingBox();
    expect(Math.abs(newBox.x - initialBox.x)).toBeGreaterThan(20);
  });

  test('should have proper form controls accessibility', async ({ page }) => {
    // Title editing should be accessible
    const firstTitle = page.locator('.node').first().locator('.title');
    
    // Enter edit mode
    await firstTitle.dblclick();
    
    // Should have proper ARIA attributes when editable
    await expect(firstTitle).toHaveAttribute('contenteditable', 'true');
    await expect(firstTitle).toHaveAttribute('spellcheck', 'false');
    
    // Should support keyboard navigation within editable content
    await page.keyboard.type('New Title');
    await page.keyboard.press('Home');
    await page.keyboard.type('Prefix ');
    
    await page.keyboard.press('Enter'); // Save
    
    await expect(firstTitle).toContainText('Prefix New Title');
  });

  test('should provide helpful error states and feedback', async ({ page }) => {
    // Try to create duplicate connection
    const firstOutput = page.locator('.node').nth(0).locator('.port.output');
    const secondInput = page.locator('.node').nth(1).locator('.port.input');
    
    // This should fail since connection already exists
    await firstOutput.dragTo(secondInput);
    await page.waitForTimeout(200);
    
    // Should show error feedback
    const status = page.locator('#status');
    await expect(status).toContainText('Connection already exists');
    
    // Error message should clear after timeout
    await page.waitForTimeout(2000);
    await expect(status).toHaveText('');
  });

  test('should support assistive technology interaction patterns', async ({ page }) => {
    // Test with simulated screen reader interaction patterns
    
    // Should be able to navigate to interactive elements
    await page.keyboard.press('Tab'); // Focus add button
    await page.keyboard.press('Space'); // Activate with Space
    await page.waitForTimeout(200);
    
    await expect(page.locator('.node')).toHaveCount(5);
    
    // Should be able to interact with newly created element
    const newTitle = page.locator('.title[contenteditable="true"]');
    await expect(newTitle).toBeVisible();
    await expect(newTitle).toBeFocused();
    
    // Should support Escape to cancel editing
    await page.keyboard.type('Test');
    await page.keyboard.press('Escape');
    
    await expect(newTitle).toHaveAttribute('contenteditable', 'false');
  });
});
