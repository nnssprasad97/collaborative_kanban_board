import { create } from 'zustand';

export interface Card {
  id: number;
  title: string;
  description: string | null;
  position: number;
  columnId: number;
}

export interface Column {
  id: number;
  name: string;
  cards: Card[];
}

export interface Board {
  id: number;
  name: string;
  columns: Column[];
}

interface BoardState {
  board: Board | null;
  setBoard: (board: Board) => void;
  addCard: (card: Card) => void;
  updateCard: (cardId: number, updates: Partial<Card>) => void;
  moveCard: (cardId: number, newColumnId: number, newPosition: number) => void;
}

export const useBoardStore = create<BoardState>((set) => ({
  board: null,
  setBoard: (board) => set({ board }),
  addCard: (card) => set((state) => {
    if (!state.board) return state;
    const newColumns = state.board.columns.map((col) => {
      if (col.id === card.columnId) {
        return {
          ...col,
          cards: [...col.cards, card].sort((a, b) => a.position - b.position),
        };
      }
      return col;
    });
    return { board: { ...state.board, columns: newColumns } };
  }),
  updateCard: (cardId, updates) => set((state) => {
    if (!state.board) return state;
    const newColumns = state.board.columns.map((col) => ({
      ...col,
      cards: col.cards.map((c) => (c.id === cardId ? { ...c, ...updates } : c)),
    }));
    return { board: { ...state.board, columns: newColumns } };
  }),
  moveCard: (cardId, newColumnId, newPosition) => set((state) => {
    if (!state.board) return state;
    let cardToMove: Card | undefined;
    
    // Find the card and remove it from its current column
    const columnsWithoutCard = state.board.columns.map((col) => {
      const card = col.cards.find((c) => c.id === cardId);
      if (card) {
        cardToMove = { ...card, columnId: newColumnId, position: newPosition };
        return { ...col, cards: col.cards.filter((c) => c.id !== cardId) };
      }
      return col;
    });

    if (!cardToMove) return state;

    // Add the card to the new column
    const finalColumns = columnsWithoutCard.map((col) => {
      if (col.id === newColumnId) {
        const newCards = [...col.cards, cardToMove!].sort((a, b) => a.position - b.position);
        return { ...col, cards: newCards };
      }
      return col;
    });

    return { board: { ...state.board, columns: finalColumns } };
  }),
}));
