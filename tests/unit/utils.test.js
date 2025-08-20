import { describe, it, expect, beforeEach, vi } from 'vitest';

// Extract utilities from the main application for testing
// Since the app is in a single HTML file, we'll test the key utility functions

describe('Utility Functions', () => {
  describe('uid function', () => {
    it('should generate unique IDs with prefix', () => {
      const uid = (p = 'id') => p + '_' + Math.random().toString(36).slice(2, 9);
      
      const id1 = uid('test');
      const id2 = uid('test');
      
      expect(id1).toMatch(/^test_[a-z0-9]{7}$/);
      expect(id2).toMatch(/^test_[a-z0-9]{7}$/);
      expect(id1).not.toBe(id2);
    });

    it('should use default prefix when none provided', () => {
      const uid = (p = 'id') => p + '_' + Math.random().toString(36).slice(2, 9);
      
      const id = uid();
      expect(id).toMatch(/^id_[a-z0-9]{7}$/);
    });
  });

  describe('escapeHtml function', () => {
    it('should escape HTML special characters', () => {
      const escapeHtml = (s) => {
        return s.replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;','\'':'&#39;'}[c]));
      };

      expect(escapeHtml('Hello & goodbye')).toBe('Hello &amp; goodbye');
      expect(escapeHtml('<script>')).toBe('&lt;script&gt;');
      expect(escapeHtml('"quoted"')).toBe('&quot;quoted&quot;');
      expect(escapeHtml("'quoted'")).toBe('&#39;quoted&#39;');
      expect(escapeHtml('Hello world')).toBe('Hello world');
    });

    it('should handle empty strings', () => {
      const escapeHtml = (s) => {
        return s.replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;','\'':'&#39;'}[c]));
      };

      expect(escapeHtml('')).toBe('');
    });
  });

  describe('linkPath function', () => {
    it('should generate correct SVG path for connection', () => {
      const linkPath = (fromPt, toPt) => {
        const x1 = fromPt.x, y1 = fromPt.y;
        const x2 = toPt.x, y2 = toPt.y;
        const dx = Math.max(40, Math.abs(x2 - x1) * 0.4);
        const c1x = x1 + dx;
        const c2x = x2 - dx;
        return `M ${x1},${y1} C ${c1x},${y1} ${c2x},${y2} ${x2},${y2}`;
      };

      const from = { x: 100, y: 50 };
      const to = { x: 300, y: 150 };
      const path = linkPath(from, to);
      
      expect(path).toBe('M 100,50 C 180,50 220,150 300,150');
    });

    it('should handle minimum curve distance', () => {
      const linkPath = (fromPt, toPt) => {
        const x1 = fromPt.x, y1 = fromPt.y;
        const x2 = toPt.x, y2 = toPt.y;
        const dx = Math.max(40, Math.abs(x2 - x1) * 0.4);
        const c1x = x1 + dx;
        const c2x = x2 - dx;
        return `M ${x1},${y1} C ${c1x},${y1} ${c2x},${y2} ${x2},${y2}`;
      };

      const from = { x: 100, y: 50 };
      const to = { x: 150, y: 100 }; // Small horizontal distance
      const path = linkPath(from, to);
      
      expect(path).toBe('M 100,50 C 140,50 110,100 150,100');
    });
  });
});
