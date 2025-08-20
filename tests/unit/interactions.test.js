import { describe, it, expect, beforeEach, vi } from 'vitest';
import { fireEvent } from '@testing-library/dom';

describe('User Interactions', () => {
  let state, nodesLayer, edgesSvg;

  beforeEach(() => {
    // Set up DOM and state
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

    nodesLayer = document.getElementById('nodes');
    edgesSvg = document.getElementById('edges');

    state = {
      nodes: [
        { id: 'n_1', title: 'Node 1', x: 100, y: 200 },
        { id: 'n_2', title: 'Node 2', x: 300, y: 200 }
      ],
      links: [],
      selection: { linkId: null }
    };

    // Create node elements
    state.nodes.forEach(node => {
      const el = document.createElement('div');
      el.className = 'node';
      el.dataset.id = node.id;
      el.style.left = node.x + 'px';
      el.style.top = node.y + 'px';
      el.innerHTML = `
        <div class="drag-handle">
          <div class="left-ports ports">
            <div class="port input" data-dir="in"></div>
          </div>
          <div class="title" spellcheck="false">${node.title}</div>
          <div class="right-ports ports">
            <div class="port output" data-dir="out"></div>
          </div>
        </div>
      `;
      nodesLayer.appendChild(el);
    });
  });

  describe('Title editing', () => {
    it('should make title editable on double-click', () => {
      const titleEl = document.querySelector('.title');
      
      // Mock selection API
      const mockSelection = {
        removeAllRanges: vi.fn(),
        addRange: vi.fn()
      };
      const mockRange = {
        selectNodeContents: vi.fn()
      };
      
      vi.stubGlobal('getSelection', () => mockSelection);
      vi.stubGlobal('document', {
        ...document,
        createRange: () => mockRange
      });

      fireEvent.dblClick(titleEl);

      expect(titleEl.getAttribute('contenteditable')).toBe('true');
    });

    it('should save title on blur', () => {
      const titleEl = document.querySelector('.title');
      titleEl.setAttribute('contenteditable', 'true');
      titleEl.textContent = 'Updated Title';

      const mockBlurEvent = {
        target: titleEl,
        bubbles: true
      };

      // Simulate blur handler
      const handleBlur = (e) => {
        const title = e.target.closest('.title[contenteditable="true"]');
        if (!title) return;
        const id = title.closest('.node').dataset.id;
        const node = state.nodes.find(n => n.id === id);
        const newText = title.textContent.trim() || node.title;
        node.title = newText;
        title.setAttribute('contenteditable', 'false');
      };

      handleBlur(mockBlurEvent);

      expect(state.nodes[0].title).toBe('Updated Title');
      expect(titleEl.getAttribute('contenteditable')).toBe('false');
    });
  });

  describe('Node dragging', () => {
    it('should update node position during drag', () => {
      const nodeEl = document.querySelector('.node');
      const dragHandle = nodeEl.querySelector('.drag-handle');
      
      let drag = null;

      // Simulate pointerdown
      const startEvent = {
        target: dragHandle,
        clientX: 150,
        clientY: 250,
        pointerId: 1,
        preventDefault: vi.fn()
      };

      const handlePointerDown = (e) => {
        const handle = e.target.closest('.drag-handle');
        const nodeEl = e.target.closest('.node');
        if (!handle || !nodeEl) return;

        if (e.target.closest('.ports') || e.target.classList.contains('title')) return;

        const id = nodeEl.dataset.id;
        const n = state.nodes.find(x => x.id === id);
        const startX = e.clientX, startY = e.clientY;
        const origX = n.x, origY = n.y;

        drag = { id, startX, startY, origX, origY };
        nodeEl.classList.add('dragging');
        e.preventDefault();
      };

      handlePointerDown(startEvent);

      expect(drag).toBeTruthy();
      expect(nodeEl.classList.contains('dragging')).toBe(true);

      // Simulate pointermove
      const moveEvent = {
        clientX: 200, // moved 50px right
        clientY: 300  // moved 50px down
      };

      const handlePointerMove = (e) => {
        if (!drag) return;
        const nodeEl = document.querySelector(`.node[data-id="${drag.id}"]`);
        const dx = e.clientX - drag.startX;
        const dy = e.clientY - drag.startY;
        const nx = Math.round(drag.origX + dx);
        const ny = Math.round(drag.origY + dy);
        const n = state.nodes.find(x => x.id === drag.id);
        n.x = nx; n.y = ny;
        nodeEl.style.left = nx + 'px';
        nodeEl.style.top = ny + 'px';
      };

      handlePointerMove(moveEvent);

      expect(state.nodes[0].x).toBe(150); // 100 + 50
      expect(state.nodes[0].y).toBe(250); // 200 + 50
      expect(nodeEl.style.left).toBe('150px');
      expect(nodeEl.style.top).toBe('250px');
    });
  });

  describe('Connection creation', () => {
    it('should start connection from output port', () => {
      const outputPort = document.querySelector('.port.output');
      const nodeEl = outputPort.closest('.node');
      
      let connect = null;

      const startEvent = {
        target: outputPort,
        clientX: 120,
        clientY: 210,
        preventDefault: vi.fn()
      };

      const handleConnectionStart = (e) => {
        const out = e.target.closest('.port.output');
        const nodeEl = e.target.closest('.node');
        if (!out || !nodeEl) return;
        
        const fromId = nodeEl.dataset.id;
        const start = { x: 120, y: 210 }; // Mock port center
        
        const temp = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        temp.setAttribute('class', 'link');
        temp.dataset.state = 'preview';
        edgesSvg.appendChild(temp);

        connect = { fromId, tempPath: temp };
        e.preventDefault();
      };

      handleConnectionStart(startEvent);

      expect(connect).toBeTruthy();
      expect(connect.fromId).toBe('n_1');
      expect(edgesSvg.querySelector('path[data-state="preview"]')).toBeTruthy();
    });

    it('should create connection when dropped on input port', () => {
      const uid = (p = 'id') => p + '_' + Math.random().toString(36).slice(2, 9);
      
      // Mock connection state
      let connect = { fromId: 'n_1', tempPath: document.createElementNS('http://www.w3.org/2000/svg', 'path') };
      let hoverInputNodeId = 'n_2';

      const handleConnectionEnd = () => {
        if (!connect) return;
        connect.tempPath.remove();

        const toId = hoverInputNodeId;
        const fromId = connect.fromId;
        connect = null;

        if (!toId || toId === fromId) return;
        if (state.links.some(l => l.from === fromId && l.to === toId)) return;
        
        state.links.push({ id: uid('lnk'), from: fromId, to: toId });
      };

      handleConnectionEnd();

      expect(state.links).toHaveLength(1);
      expect(state.links[0].from).toBe('n_1');
      expect(state.links[0].to).toBe('n_2');
    });

    it('should prevent duplicate connections', () => {
      // Add existing connection
      state.links.push({ id: 'lnk_1', from: 'n_1', to: 'n_2' });

      let connect = { fromId: 'n_1', tempPath: document.createElementNS('http://www.w3.org/2000/svg', 'path') };
      let hoverInputNodeId = 'n_2';

      const handleConnectionEnd = () => {
        if (!connect) return;
        const toId = hoverInputNodeId;
        const fromId = connect.fromId;

        if (state.links.some(l => l.from === fromId && l.to === toId)) {
          // Don't add duplicate
          return;
        }
        
        state.links.push({ id: 'lnk_2', from: fromId, to: toId });
      };

      handleConnectionEnd();

      // Should still have only 1 connection
      expect(state.links).toHaveLength(1);
    });
  });

  describe('Link selection and deletion', () => {
    beforeEach(() => {
      // Add a link to state and DOM
      state.links.push({ id: 'lnk_1', from: 'n_1', to: 'n_2' });
      
      const pathEl = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      pathEl.setAttribute('class', 'link');
      pathEl.dataset.id = 'lnk_1';
      edgesSvg.appendChild(pathEl);
    });

    it('should select link on click', () => {
      const pathEl = document.querySelector('path.link');
      
      const handleLinkSelect = (e) => {
        const path = e.target.closest('path.link');
        if (!path) {
          state.selection.linkId = null;
          return;
        }
        const id = path.dataset.id;
        if (!id) return;
        state.selection.linkId = id;
      };

      handleLinkSelect({ target: pathEl });

      expect(state.selection.linkId).toBe('lnk_1');
    });

    it('should delete selected link on Delete key', () => {
      state.selection.linkId = 'lnk_1';

      const handleKeyDown = (e) => {
        if (e.key === 'Delete' || e.key === 'Backspace') {
          if (state.selection.linkId) {
            const i = state.links.findIndex(l => l.id === state.selection.linkId);
            if (i >= 0) {
              state.links.splice(i, 1);
              state.selection.linkId = null;
            }
          }
        }
      };

      handleKeyDown({ key: 'Delete' });

      expect(state.links).toHaveLength(0);
      expect(state.selection.linkId).toBeNull();
    });
  });
});
