import { create } from 'zustand';

/**
 * Clue Graph - Estrutura para visualização futura de conexões entre pistas
 * nodes: pistas como nós
 * edges: conexões entre pistas (ex: email -> username)
 */
export const useClueGraphStore = create((set) => ({
  nodes: [],
  edges: [],

  addNode: (node) =>
    set((s) => {
      const exists = s.nodes.some((n) => n.id === node.id);
      if (exists) return s;
      return {
        nodes: [...s.nodes, { ...node, addedAt: Date.now() }]
      };
    }),

  addEdge: (from, to, label) =>
    set((s) => ({
      edges: [...s.edges, { id: `e-${from}-${to}`, from, to, label }]
    }),

  clear: () => set({ nodes: [], edges: [] }),

  syncFromClues: (clues) => {
    const nodes = clues.map((c, i) => ({
      id: c.id || `clue-${i}`,
      type: c.type,
      value: c.value,
      source: c.source,
      label: c.type
    }));
    set({ nodes });
  }
}));
