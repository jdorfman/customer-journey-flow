import { describe, it, expect, beforeEach, vi } from 'vitest';

describe('Full Workflow Integration Tests', () => {
  let mockState, mockDOM, mockElements;

  beforeEach(() => {
    // Set up comprehensive mock environment
    mockState = {
      nodes: [
        { id: 'n_1', title: 'Awareness', x: 100, y: 200 },
        { id: 'n_2', title: 'Consideration', x: 320, y: 200 },
        { id: 'n_3', title: 'Decision', x: 540, y: 200 },
        { id: 'n_4', title: 'Purchase', x: 760, y: 200 }
      ],
      links: [
        { id: 'lnk_1', from: 'n_1', to: 'n_2' },
        { id: 'lnk_2', from: 'n_2', to: 'n_3' },
        { id: 'lnk_3', from: 'n_3', to: 'n_4' }
      ],
      selection: { linkId: null }
    };

    // Mock DOM elements
    mockElements = {
      canvas: { getBoundingClientRect: () => ({ left: 0, top: 0, width: 1200, height: 800 }) },
      nodesLayer: { 
        innerHTML: '',
        appendChild: vi.fn(),
        querySelector: vi.fn(),
        querySelectorAll: vi.fn(() => [])
      },
      edgesSvg: { 
        querySelectorAll: vi.fn(() => []),
        appendChild: vi.fn()
      },
      statusEl: { textContent: '' }
    };

    global.document = {
      ...global.document,
      getElementById: vi.fn((id) => mockElements[id === 'canvas' ? 'canvas' : id === 'nodes' ? 'nodesLayer' : id === 'edges' ? 'edgesSvg' : id === 'status' ? 'statusEl' : null]),
      createElement: vi.fn(() => ({
        className: '',
        dataset: {},
        style: {},
        innerHTML: '',
        setAttribute: vi.fn(),
        getAttribute: vi.fn(),
        appendChild: vi.fn(),
        querySelector: vi.fn(),
        querySelectorAll: vi.fn(() => [])
      })),
      createElementNS: vi.fn(() => ({
        setAttribute: vi.fn(),
        style: {},
        dataset: {}
      }))
    };
  });

  describe('Complete Customer Journey Creation Workflow', () => {
    it('should handle complete journey creation from start to finish', () => {
      const uid = (p = 'id') => p + '_' + Math.random().toString(36).slice(2, 9);
      
      // Start with empty state
      const state = { nodes: [], links: [], selection: { linkId: null } };
      
      // Step 1: Create journey stages
      const journeyStages = ['Awareness', 'Interest', 'Consideration', 'Intent', 'Purchase', 'Retention'];
      
      journeyStages.forEach((title, index) => {
        const node = {
          id: uid('n'),
          title,
          x: 100 + (index * 180),
          y: 300
        };
        state.nodes.push(node);
      });
      
      expect(state.nodes).toHaveLength(6);
      expect(state.nodes[0].title).toBe('Awareness');
      expect(state.nodes[5].title).toBe('Retention');
      
      // Step 2: Create sequential connections
      for (let i = 0; i < state.nodes.length - 1; i++) {
        const link = {
          id: uid('lnk'),
          from: state.nodes[i].id,
          to: state.nodes[i + 1].id
        };
        state.links.push(link);
      }
      
      expect(state.links).toHaveLength(5);
      
      // Step 3: Add feedback loop (Retention back to Interest)
      const feedbackLink = {
        id: uid('lnk'),
        from: state.nodes[5].id, // Retention
        to: state.nodes[1].id    // Interest
      };
      state.links.push(feedbackLink);
      
      expect(state.links).toHaveLength(6);
      
      // Step 4: Verify no duplicate connections
      const duplicateAttempt = {
        id: uid('lnk'),
        from: state.nodes[0].id,
        to: state.nodes[1].id
      };
      
      const exists = state.links.some(l => 
        l.from === duplicateAttempt.from && l.to === duplicateAttempt.to
      );
      
      expect(exists).toBe(true); // Should exist from step 2
      
      // Don't add duplicate
      if (!exists) {
        state.links.push(duplicateAttempt);
      }
      
      expect(state.links).toHaveLength(6); // Should remain 6
    });

    it('should handle complex editing workflow', () => {
      const escapeHtml = (s) => {
        return s.replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;','\'':'&#39;'}[c]));
      };

      // Start with basic state
      const state = { ...mockState };
      
      // Step 1: Edit multiple node titles
      const titleUpdates = [
        { nodeId: 'n_1', newTitle: 'Brand Awareness & Discovery' },
        { nodeId: 'n_2', newTitle: 'Research & Evaluation' },
        { nodeId: 'n_3', newTitle: 'Final Decision Making' },
        { nodeId: 'n_4', newTitle: 'Purchase & Onboarding' }
      ];
      
      titleUpdates.forEach(({ nodeId, newTitle }) => {
        const node = state.nodes.find(n => n.id === nodeId);
        expect(node).toBeTruthy();
        
        // Simulate editing process
        const trimmedTitle = newTitle.trim();
        const escapedTitle = escapeHtml(trimmedTitle);
        
        node.title = trimmedTitle;
        
        expect(node.title).toBe(newTitle);
        expect(escapedTitle).not.toContain('<');
        expect(escapedTitle).not.toContain('>');
      });
      
      // Step 2: Reposition nodes
      const repositionUpdates = [
        { nodeId: 'n_1', x: 150, y: 150 },
        { nodeId: 'n_2', x: 350, y: 300 },
        { nodeId: 'n_3', x: 550, y: 150 },
        { nodeId: 'n_4', x: 750, y: 300 }
      ];
      
      repositionUpdates.forEach(({ nodeId, x, y }) => {
        const node = state.nodes.find(n => n.id === nodeId);
        node.x = x;
        node.y = y;
      });
      
      // Verify positions updated
      expect(state.nodes[0].x).toBe(150);
      expect(state.nodes[1].y).toBe(300);
      
      // Step 3: Test link path calculation with new positions
      const linkPath = (fromPt, toPt) => {
        const x1 = fromPt.x, y1 = fromPt.y;
        const x2 = toPt.x, y2 = toPt.y;
        const dx = Math.max(40, Math.abs(x2 - x1) * 0.4);
        const c1x = x1 + dx;
        const c2x = x2 - dx;
        return `M ${x1},${y1} C ${c1x},${y1} ${c2x},${y2} ${x2},${y2}`;
      };
      
      const firstLink = state.links[0];
      const fromNode = state.nodes.find(n => n.id === firstLink.from);
      const toNode = state.nodes.find(n => n.id === firstLink.to);
      
      // Mock port centers based on node positions
      const fromPoint = { x: fromNode.x + 20, y: fromNode.y + 10 };
      const toPoint = { x: toNode.x - 20, y: toNode.y + 10 };
      
      const pathData = linkPath(fromPoint, toPoint);
      expect(pathData).toContain('M 170,160'); // From point
      expect(pathData).toContain('330,310');    // To point
    });
  });

  describe('Error Handling and Edge Cases', () => {
    it('should handle empty titles gracefully', () => {
      const state = { ...mockState };
      const node = state.nodes[0];
      const originalTitle = node.title;
      
      // Test empty title handling
      const newText = '   '.trim() || originalTitle; // Simulate blur handler logic
      node.title = newText;
      
      expect(node.title).toBe(originalTitle); // Should keep original
    });

    it('should handle invalid node positions', () => {
      const state = { ...mockState };
      
      // Test NaN positions
      state.nodes[0].x = NaN;
      state.nodes[0].y = NaN;
      
      // Should handle gracefully (no crashes)
      const safeX = isNaN(state.nodes[0].x) ? 0 : state.nodes[0].x;
      const safeY = isNaN(state.nodes[0].y) ? 0 : state.nodes[0].y;
      
      expect(safeX).toBe(0);
      expect(safeY).toBe(0);
    });

    it('should handle broken link references', () => {
      const state = { ...mockState };
      
      // Add link with invalid node reference
      state.links.push({ id: 'invalid', from: 'nonexistent', to: 'n_1' });
      
      // Filter out broken links
      const validLinks = state.links.filter(link => {
        const fromExists = state.nodes.some(n => n.id === link.from);
        const toExists = state.nodes.some(n => n.id === link.to);
        return fromExists && toExists;
      });
      
      expect(validLinks).toHaveLength(3); // Should exclude the invalid link
      expect(validLinks.every(link => 
        state.nodes.some(n => n.id === link.from) && 
        state.nodes.some(n => n.id === link.to)
      )).toBe(true);
    });

    it('should handle maximum node limits', () => {
      const state = { nodes: [], links: [], selection: { linkId: null } };
      const uid = (p = 'id') => p + '_' + Math.random().toString(36).slice(2, 9);
      
      // Test adding many nodes
      const MAX_NODES = 50;
      
      for (let i = 0; i < MAX_NODES + 10; i++) {
        if (state.nodes.length < MAX_NODES) {
          state.nodes.push({
            id: uid('n'),
            title: `Stage ${i + 1}`,
            x: 100 + (i % 10) * 120,
            y: 100 + Math.floor(i / 10) * 120
          });
        }
      }
      
      expect(state.nodes).toHaveLength(MAX_NODES);
    });
  });

  describe('Performance Scenarios', () => {
    it('should handle rapid state changes efficiently', () => {
      const state = { ...mockState };
      const uid = (p = 'id') => p + '_' + Math.random().toString(36).slice(2, 9);
      
      const startTime = Date.now();
      
      // Simulate rapid operations
      for (let i = 0; i < 100; i++) {
        // Add node
        const newNode = {
          id: uid('n'),
          title: `Rapid Node ${i}`,
          x: Math.random() * 1000,
          y: Math.random() * 600
        };
        state.nodes.push(newNode);
        
        // Remove random node (except first 4)
        if (state.nodes.length > 10) {
          const removeIndex = Math.floor(Math.random() * (state.nodes.length - 4)) + 4;
          state.nodes.splice(removeIndex, 1);
        }
        
        // Update existing node position
        if (state.nodes.length > 4) {
          const updateIndex = Math.floor(Math.random() * 4);
          state.nodes[updateIndex].x += Math.random() * 10 - 5;
          state.nodes[updateIndex].y += Math.random() * 10 - 5;
        }
      }
      
      const duration = Date.now() - startTime;
      
      // Should complete within reasonable time
      expect(duration).toBeLessThan(1000);
      expect(state.nodes.length).toBeGreaterThan(4);
      expect(state.nodes.length).toBeLessThan(15);
    });

    it('should handle complex connection networks', () => {
      const state = { nodes: [], links: [], selection: { linkId: null } };
      const uid = (p = 'id') => p + '_' + Math.random().toString(36).slice(2, 9);
      
      // Create a grid of nodes
      const gridSize = 5;
      for (let row = 0; row < gridSize; row++) {
        for (let col = 0; col < gridSize; col++) {
          state.nodes.push({
            id: uid('n'),
            title: `Node ${row}-${col}`,
            x: col * 150,
            y: row * 150
          });
        }
      }
      
      // Create complex connection network
      for (let i = 0; i < state.nodes.length; i++) {
        for (let j = i + 1; j < state.nodes.length; j++) {
          // Connect some nodes based on criteria
          if (Math.random() > 0.7) { // 30% chance of connection
            // Check for duplicate
            const exists = state.links.some(link => 
              (link.from === state.nodes[i].id && link.to === state.nodes[j].id) ||
              (link.from === state.nodes[j].id && link.to === state.nodes[i].id)
            );
            
            if (!exists) {
              state.links.push({
                id: uid('lnk'),
                from: state.nodes[i].id,
                to: state.nodes[j].id
              });
            }
          }
        }
      }
      
      expect(state.nodes).toHaveLength(25);
      expect(state.links.length).toBeGreaterThan(0);
      
      // Verify all connections are valid
      const allValidConnections = state.links.every(link => {
        const fromExists = state.nodes.some(n => n.id === link.from);
        const toExists = state.nodes.some(n => n.id === link.to);
        return fromExists && toExists;
      });
      
      expect(allValidConnections).toBe(true);
    });
  });
});
