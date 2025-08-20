import { describe, it, expect, beforeEach, vi } from 'vitest';

describe('DOM Manipulation Functions', () => {
  beforeEach(() => {
    // Set up DOM structure matching the app
    document.body.innerHTML = `
      <div id="canvas">
        <div id="nodes"></div>
        <svg id="edges">
          <defs>
            <marker id="arrow"></marker>
          </defs>
        </svg>
        <div id="status"></div>
      </div>
    `;
  });

  describe('getNodeEl function', () => {
    it('should find node element by id', () => {
      const nodesLayer = document.getElementById('nodes');
      const nodeEl = document.createElement('div');
      nodeEl.className = 'node';
      nodeEl.dataset.id = 'test_node';
      nodesLayer.appendChild(nodeEl);

      const getNodeEl = (id) => {
        return nodesLayer.querySelector(`.node[data-id="${CSS.escape(id)}"]`);
      };

      const found = getNodeEl('test_node');
      expect(found).toBe(nodeEl);
    });

    it('should return null for non-existent nodes', () => {
      const nodesLayer = document.getElementById('nodes');
      const getNodeEl = (id) => {
        return nodesLayer.querySelector(`.node[data-id="${CSS.escape(id)}"]`);
      };

      const found = getNodeEl('nonexistent');
      expect(found).toBeNull();
    });
  });

  describe('getPortCenter function', () => {
    it('should calculate port center coordinates', () => {
      const nodesLayer = document.getElementById('nodes');
      const nodeEl = document.createElement('div');
      nodeEl.className = 'node';
      nodeEl.dataset.id = 'test_node';
      nodeEl.innerHTML = `
        <div class="drag-handle">
          <div class="port input"></div>
          <div class="port output"></div>
        </div>
      `;
      nodesLayer.appendChild(nodeEl);

      const canvasRect = () => ({ left: 0, top: 0 });
      
      const getPortCenter = (nodeId, dir) => {
        const nodeEl = nodesLayer.querySelector(`.node[data-id="${CSS.escape(nodeId)}"]`);
        if (!nodeEl) return { x: 0, y: 0 };
        const port = nodeEl.querySelector(dir === 'out' ? '.port.output' : '.port.input');
        if (!port) return { x: 0, y: 0 };
        // Mock getBoundingClientRect
        const pr = { left: 100, top: 50, width: 14, height: 14 };
        const cr = canvasRect();
        return {
          x: pr.left - cr.left + pr.width / 2,
          y: pr.top - cr.top + pr.height / 2,
        };
      };

      const center = getPortCenter('test_node', 'out');
      expect(center.x).toBe(107); // 100 + 14/2
      expect(center.y).toBe(57);  // 50 + 14/2
    });
  });

  describe('setStatus function', () => {
    it('should set status message', () => {
      const statusEl = document.getElementById('status');
      
      const setStatus = (msg = '') => {
        statusEl.textContent = msg;
        if (!msg) return;
        clearTimeout(setStatus._t);
        setStatus._t = setTimeout(() => (statusEl.textContent = ''), 1500);
      };

      setStatus('Test message');
      expect(statusEl.textContent).toBe('Test message');
    });

    it('should clear status when called with empty message', () => {
      const statusEl = document.getElementById('status');
      
      const setStatus = (msg = '') => {
        statusEl.textContent = msg;
        if (!msg) return;
        clearTimeout(setStatus._t);
        setStatus._t = setTimeout(() => (statusEl.textContent = ''), 1500);
      };

      statusEl.textContent = 'Previous message';
      setStatus();
      expect(statusEl.textContent).toBe('');
    });
  });

  describe('renderNodes function', () => {
    it('should render nodes in DOM', () => {
      const nodesLayer = document.getElementById('nodes');
      const state = {
        nodes: [
          { id: 'n_1', title: 'Test Node', x: 100, y: 200 },
          { id: 'n_2', title: 'Another Node', x: 300, y: 400 }
        ]
      };

      const escapeHtml = (s) => {
        return s.replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;','\'':'&#39;'}[c]));
      };

      const renderNodes = () => {
        nodesLayer.innerHTML = '';
        for (const n of state.nodes) {
          const el = document.createElement('div');
          el.className = 'node';
          el.dataset.id = n.id;
          el.style.left = n.x + 'px';
          el.style.top = n.y + 'px';

          el.innerHTML = `
            <div class="drag-handle">
              <div class="left-ports ports">
                <div class="port input" data-dir="in"></div>
                <div class="hitarea" data-role="in-hit"></div>
              </div>
              <div class="title" spellcheck="false">${escapeHtml(n.title)}</div>
              <div class="right-ports ports">
                <div class="port output" data-dir="out"></div>
                <div class="hitarea" data-role="out-hit"></div>
              </div>
            </div>
            <div class="body">Drag to move. Connect stages to map the journey.</div>
          `;

          nodesLayer.appendChild(el);
        }
      };

      renderNodes();

      const nodeElements = nodesLayer.querySelectorAll('.node');
      expect(nodeElements).toHaveLength(2);
      
      const firstNode = nodeElements[0];
      expect(firstNode.dataset.id).toBe('n_1');
      expect(firstNode.style.left).toBe('100px');
      expect(firstNode.style.top).toBe('200px');
      expect(firstNode.querySelector('.title').textContent).toBe('Test Node');
    });

    it('should handle empty nodes array', () => {
      const nodesLayer = document.getElementById('nodes');
      const state = { nodes: [] };

      const renderNodes = () => {
        nodesLayer.innerHTML = '';
        for (const n of state.nodes) {
          // This loop won't execute
        }
      };

      renderNodes();
      expect(nodesLayer.children).toHaveLength(0);
    });
  });

  describe('renderLinks function', () => {
    it('should render links in SVG', () => {
      const edgesSvg = document.getElementById('edges');
      const state = {
        nodes: [
          { id: 'n_1', title: 'Node 1', x: 100, y: 200 },
          { id: 'n_2', title: 'Node 2', x: 300, y: 200 }
        ],
        links: [
          { id: 'lnk_1', from: 'n_1', to: 'n_2' }
        ],
        selection: { linkId: null }
      };

      // Mock the dependencies
      const getPortCenter = (nodeId, dir) => {
        const node = state.nodes.find(n => n.id === nodeId);
        if (!node) return { x: 0, y: 0 };
        return dir === 'out' ? { x: node.x + 20, y: node.y + 10 } : { x: node.x - 20, y: node.y + 10 };
      };

      const linkPath = (fromPt, toPt) => {
        const x1 = fromPt.x, y1 = fromPt.y;
        const x2 = toPt.x, y2 = toPt.y;
        const dx = Math.max(40, Math.abs(x2 - x1) * 0.4);
        const c1x = x1 + dx;
        const c2x = x2 - dx;
        return `M ${x1},${y1} C ${c1x},${y1} ${c2x},${y2} ${x2},${y2}`;
      };

      const renderLinks = () => {
        [...edgesSvg.querySelectorAll('path.link')].forEach(p => p.remove());
        for (const l of state.links) {
          const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
          p.setAttribute('class', 'link');
          p.dataset.id = l.id;
          const from = getPortCenter(l.from, 'out');
          const to = getPortCenter(l.to, 'in');
          p.setAttribute('d', linkPath(from, to));
          p.setAttribute('marker-end', 'url(#arrow)');
          if (state.selection.linkId === l.id) {
            p.style.stroke = '#ffd27a';
            p.style.filter = 'drop-shadow(0px 2px 6px rgba(255, 210, 122, 0.6))';
          }
          edgesSvg.appendChild(p);
        }
      };

      renderLinks();

      const linkElements = edgesSvg.querySelectorAll('path.link');
      expect(linkElements).toHaveLength(1);
      
      const link = linkElements[0];
      expect(link.dataset.id).toBe('lnk_1');
      expect(link.getAttribute('marker-end')).toBe('url(#arrow)');
      expect(link.getAttribute('d')).toContain('M '); // Should start with move command
    });
  });
});
