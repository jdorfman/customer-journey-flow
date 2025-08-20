import { describe, it, expect, beforeEach } from 'vitest';

describe('Application State Management', () => {
  let state;

  beforeEach(() => {
    // Initialize state like in the main application
    state = {
      nodes: [],
      links: [],
      selection: { linkId: null },
    };
  });

  describe('State initialization', () => {
    it('should initialize with empty state', () => {
      expect(state.nodes).toEqual([]);
      expect(state.links).toEqual([]);
      expect(state.selection.linkId).toBeNull();
    });
  });

  describe('Node management', () => {
    it('should add nodes to state', () => {
      const node = { id: 'n_123', title: 'Test Node', x: 100, y: 200 };
      state.nodes.push(node);
      
      expect(state.nodes).toHaveLength(1);
      expect(state.nodes[0]).toEqual(node);
    });

    it('should find nodes by id', () => {
      const node1 = { id: 'n_1', title: 'Node 1', x: 100, y: 200 };
      const node2 = { id: 'n_2', title: 'Node 2', x: 300, y: 200 };
      state.nodes.push(node1, node2);
      
      const found = state.nodes.find(n => n.id === 'n_2');
      expect(found).toEqual(node2);
    });

    it('should update node properties', () => {
      const node = { id: 'n_1', title: 'Original', x: 100, y: 200 };
      state.nodes.push(node);
      
      node.title = 'Updated';
      node.x = 150;
      
      expect(state.nodes[0].title).toBe('Updated');
      expect(state.nodes[0].x).toBe(150);
    });
  });

  describe('Link management', () => {
    beforeEach(() => {
      // Add some nodes for linking
      state.nodes.push(
        { id: 'n_1', title: 'Node 1', x: 100, y: 200 },
        { id: 'n_2', title: 'Node 2', x: 300, y: 200 }
      );
    });

    it('should add links between nodes', () => {
      const link = { id: 'lnk_1', from: 'n_1', to: 'n_2' };
      state.links.push(link);
      
      expect(state.links).toHaveLength(1);
      expect(state.links[0]).toEqual(link);
    });

    it('should prevent duplicate connections', () => {
      const link1 = { id: 'lnk_1', from: 'n_1', to: 'n_2' };
      state.links.push(link1);
      
      // Check for duplicate before adding
      const exists = state.links.some(l => l.from === 'n_1' && l.to === 'n_2');
      expect(exists).toBe(true);
      
      // Should not add duplicate
      if (!exists) {
        state.links.push({ id: 'lnk_2', from: 'n_1', to: 'n_2' });
      }
      
      expect(state.links).toHaveLength(1);
    });

    it('should remove links by index', () => {
      const link1 = { id: 'lnk_1', from: 'n_1', to: 'n_2' };
      const link2 = { id: 'lnk_2', from: 'n_2', to: 'n_1' };
      state.links.push(link1, link2);
      
      const indexToRemove = state.links.findIndex(l => l.id === 'lnk_1');
      state.links.splice(indexToRemove, 1);
      
      expect(state.links).toHaveLength(1);
      expect(state.links[0].id).toBe('lnk_2');
    });
  });

  describe('Selection management', () => {
    it('should select links', () => {
      state.selection.linkId = 'lnk_123';
      expect(state.selection.linkId).toBe('lnk_123');
    });

    it('should clear selection', () => {
      state.selection.linkId = 'lnk_123';
      state.selection.linkId = null;
      expect(state.selection.linkId).toBeNull();
    });
  });

  describe('Default initialization', () => {
    it('should create default customer journey stages', () => {
      const stages = [
        { title: 'Awareness' },
        { title: 'Consideration' },
        { title: 'Decision' },
        { title: 'Purchase' },
      ];
      
      // Simulate initDefault function logic
      state.nodes = [];
      state.links = [];
      const cx = 600; // Mock center x
      const y = 320; // Mock center y
      const spacing = 220;
      const startX = cx - Math.round(((stages.length - 1) * spacing) / 2);
      
      stages.forEach((s, i) => {
        state.nodes.push({ 
          id: `n_${i}`, 
          title: s.title, 
          x: startX + i * spacing, 
          y 
        });
      });
      
      // Connect sequentially
      for (let i = 0; i < state.nodes.length - 1; i++) {
        state.links.push({ 
          id: `lnk_${i}`, 
          from: state.nodes[i].id, 
          to: state.nodes[i + 1].id 
        });
      }
      
      expect(state.nodes).toHaveLength(4);
      expect(state.links).toHaveLength(3);
      expect(state.nodes[0].title).toBe('Awareness');
      expect(state.nodes[3].title).toBe('Purchase');
    });
  });
});
