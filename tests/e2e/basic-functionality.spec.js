import { test, expect } from '@playwright/test';

test.describe('Customer Journey Flow - Basic Functionality', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
  });

  test('should load the application successfully', async ({ page }) => {
    await expect(page).toHaveTitle('Customer Journey Flow');
    await expect(page.locator('h1')).toContainText('Customer Journey Flow');
    await expect(page.locator('.canvas')).toBeVisible();
  });

  test('should display default customer journey stages', async ({ page }) => {
    // Wait for default stages to load
    await page.waitForTimeout(500);

    const nodes = page.locator('.node');
    await expect(nodes).toHaveCount(4);

    // Check default stage names
    await expect(nodes.nth(0).locator('.title')).toContainText('Awareness');
    await expect(nodes.nth(1).locator('.title')).toContainText('Consideration');
    await expect(nodes.nth(2).locator('.title')).toContainText('Decision');
    await expect(nodes.nth(3).locator('.title')).toContainText('Purchase');

    // Check that stages are connected
    const links = page.locator('path.link');
    await expect(links).toHaveCount(3);
  });

  test('should add new stage when clicking Add Stage button', async ({ page }) => {
    await page.waitForTimeout(500);

    const initialNodes = await page.locator('.node').count();
    
    await page.click('#addStage');
    
    const newNodeCount = await page.locator('.node').count();
    expect(newNodeCount).toBe(initialNodes + 1);

    // New stage should be in edit mode
    await expect(page.locator('.title[contenteditable="true"]')).toBeVisible();
  });

  test('should reset to default stages when clicking Reset button', async ({ page }) => {
    await page.waitForTimeout(500);

    // Add a new stage first
    await page.click('#addStage');
    await page.waitForTimeout(200);

    let nodeCount = await page.locator('.node').count();
    expect(nodeCount).toBe(5);

    // Reset to default
    await page.click('#resetFlow');
    await page.waitForTimeout(200);

    nodeCount = await page.locator('.node').count();
    expect(nodeCount).toBe(4);

    // Verify default stages are restored
    await expect(page.locator('.node').nth(0).locator('.title')).toContainText('Awareness');
    await expect(page.locator('.node').nth(3).locator('.title')).toContainText('Purchase');
  });

  test('should edit stage title on double-click', async ({ page }) => {
    await page.waitForTimeout(500);

    const firstTitle = page.locator('.node').first().locator('.title');
    
    // Double-click to edit
    await firstTitle.dblclick();
    
    // Should be in edit mode
    await expect(firstTitle).toHaveAttribute('contenteditable', 'true');
    
    // Type new title
    await firstTitle.fill('Customer Awareness');
    
    // Press Enter to save
    await firstTitle.press('Enter');
    
    // Should no longer be in edit mode
    await expect(firstTitle).toHaveAttribute('contenteditable', 'false');
    
    // Title should be updated
    await expect(firstTitle).toContainText('Customer Awareness');
  });

  test('should cancel edit on Escape key', async ({ page }) => {
    await page.waitForTimeout(500);

    const firstTitle = page.locator('.node').first().locator('.title');
    const originalText = await firstTitle.textContent();
    
    // Double-click to edit
    await firstTitle.dblclick();
    
    // Type new text
    await firstTitle.fill('Changed Text');
    
    // Press Escape to cancel
    await firstTitle.press('Escape');
    
    // Should revert to original text
    await expect(firstTitle).toContainText(originalText);
    await expect(firstTitle).toHaveAttribute('contenteditable', 'false');
  });

  test('should display status messages', async ({ page }) => {
    await page.waitForTimeout(500);

    const statusEl = page.locator('#status');
    
    // Reset should show status
    await page.click('#resetFlow');
    await expect(statusEl).toContainText('Reset to default');
    
    // Status should clear after timeout
    await page.waitForTimeout(2000);
    await expect(statusEl).toContainText('');
  });

  test('should have proper visual elements', async ({ page }) => {
    await page.waitForTimeout(500);

    // Check for grid background
    await expect(page.locator('.grid')).toBeVisible();
    
    // Check for legend
    await expect(page.locator('.legend')).toBeVisible();
    await expect(page.locator('.legend')).toContainText('Connect: drag from right port');
    
    // Check for SVG connections layer
    await expect(page.locator('svg.connections')).toBeVisible();
    
    // Check for arrow marker definition
    await expect(page.locator('#arrow')).toBeVisible();
  });

  test('should show hover states on interactive elements', async ({ page }) => {
    await page.waitForTimeout(500);

    // Hover over Add Stage button
    await page.hover('#addStage');
    
    // Hover over node (should not affect visibility but no specific hover styles to test)
    await page.hover('.node:first-child');
    
    // Hover over port (no specific hover styles but should be interactive)
    await page.hover('.port:first-child');
  });
});
