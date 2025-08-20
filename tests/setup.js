import { beforeEach, afterEach } from 'vitest';

// Mock DOM elements and methods that might not be available in JSDOM
beforeEach(() => {
  // Mock getBoundingClientRect
  Element.prototype.getBoundingClientRect = vi.fn(() => ({
    width: 1200,
    height: 800,
    top: 0,
    left: 0,
    right: 1200,
    bottom: 800,
    x: 0,
    y: 0
  }));

  // Mock setPointerCapture/releasePointerCapture
  Element.prototype.setPointerCapture = vi.fn();
  Element.prototype.releasePointerCapture = vi.fn();

  // Mock CSS.escape
  if (!window.CSS || !window.CSS.escape) {
    window.CSS = { 
      escape: (str) => str.replace(/[!"#$%&'()*+,.\/:;<=>?@[\\\]^`{|}~]/g, '\\$&')
    };
  }

  // Set up document body with required structure for tests
  document.body.innerHTML = `
    <div id="canvas" style="width: 1200px; height: 800px;">
      <div id="nodes"></div>
      <svg id="edges">
        <defs>
          <marker id="arrow" viewBox="0 0 10 10" refX="10" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse">
            <path d="M 0 0 L 10 5 L 0 10 z" fill="#7cc8ff"></path>
          </marker>
        </defs>
      </svg>
      <div id="status"></div>
    </div>
  `;
});

afterEach(() => {
  // Clean up
  document.body.innerHTML = '';
  vi.clearAllMocks();
});
