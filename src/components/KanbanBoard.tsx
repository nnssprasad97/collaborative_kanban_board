'use client';

import React, { useEffect, useState } from 'react';
import { 
  DndContext, 
  DragOverlay, 
  closestCorners, 
  KeyboardSensor, 
  PointerSensor, 
  useSensor, 
  useSensors,
  DragStartEvent,
  DragOverEvent,
  DragEndEvent,
  defaultDropAnimationSideEffects
} from '@dnd-kit/core';
import { sortableKeyboardCoordinates } from '@dnd-kit/sortable';
import { io, Socket } from 'socket.io-client';
import { Column } from './Column';
import { Card as CardComponent } from './Card';
import { useBoardStore, Card as CardType } from '@/store/boardStore';

interface KanbanBoardProps {
  boardId: number;
}

let socket: Socket;

export function KanbanBoard({ boardId }: KanbanBoardProps) {
  const { board, setBoard, addCard, updateCard, moveCard } = useBoardStore();
  const [activeCard, setActiveCard] = useState<CardType | null>(null);

  useEffect(() => {
    // Fetch initial board data
    fetch(`/api/boards/${boardId}`)
      .then(res => res.json())
      .then(data => {
        if (!data.error) {
          setBoard(data);
        }
      });

    // Setup Socket.IO
    socket = io();
    socket.emit('join_board', boardId.toString());

    socket.on('card:created', (card: CardType) => {
      addCard(card);
    });

    socket.on('card:updated', (data: { id: number } & Partial<CardType>) => {
      updateCard(data.id, data);
    });

    socket.on('card:moved', (data: { id: number, newColumnId: number, newPosition: number }) => {
      moveCard(data.id, data.newColumnId, data.newPosition);
    });

    return () => {
      socket.disconnect();
    };
  }, [boardId, setBoard, addCard, updateCard, moveCard]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  if (!board) {
    return <div className="flex h-screen items-center justify-center text-gray-500">Loading board...</div>;
  }

  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event;
    const { data } = active;
    if (data.current?.type === 'Card') {
      setActiveCard(data.current.card);
    }
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    setActiveCard(null);
    const { active, over } = event;
    if (!over) return;

    const activeId = parseInt(active.id.toString(), 10);
    const overId = parseInt(over.id.toString(), 10);

    const activeData = active.data.current;
    const overData = over.data.current;

    if (!activeData || activeData.type !== 'Card') return;

    let newColumnId: number | undefined;
    let newPosition = 1.0;

    // Dropping over a column directly
    if (overData?.type === 'Column') {
      newColumnId = overData.column.id;
      const cardsInColumn = overData.column.cards;
      if (cardsInColumn.length > 0) {
        newPosition = cardsInColumn[cardsInColumn.length - 1].position + 1.0;
      }
    } 
    // Dropping over another card
    else if (overData?.type === 'Card') {
      newColumnId = overData.card.columnId;
      const targetColumn = board.columns.find(c => c.id === newColumnId);
      if (targetColumn) {
        const cards = targetColumn.cards;
        const overIndex = cards.findIndex(c => c.id === overId);
        
        if (overIndex === 0) {
          // Moved to top
          newPosition = cards[0].position / 2;
        } else if (overIndex === cards.length - 1) {
          // Moved to bottom
          newPosition = cards[cards.length - 1].position + 1.0;
        } else {
          // Moved between two cards
          const isBelowOverItem = over && active.rect.current.translated && active.rect.current.translated.top > over.rect.top + over.rect.height;
          const modifier = isBelowOverItem ? 1 : 0;
          
          let prevCard = cards[overIndex - 1 + modifier];
          let nextCard = cards[overIndex + modifier];

          // If moving within same column, indices change
          if (activeData.card.columnId === newColumnId) {
             const oldIndex = cards.findIndex(c => c.id === activeId);
             if (oldIndex < overIndex) {
               prevCard = cards[overIndex];
               nextCard = cards[overIndex + 1];
             }
          }

          if (prevCard && nextCard) {
             newPosition = (prevCard.position + nextCard.position) / 2.0;
          } else if (prevCard) {
             newPosition = prevCard.position + 1.0;
          } else if (nextCard) {
             newPosition = nextCard.position / 2.0;
          }
        }
      }
    }

    if (newColumnId !== undefined) {
      // Optimistic update
      moveCard(activeId, newColumnId, newPosition);

      try {
        await fetch(`/api/cards/${activeId}/move`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ newColumnId, newPosition }),
        });
      } catch (err) {
        console.error('Failed to move card, rolling back', err);
        // Rollback would involve fetching board state again or reverting local change
        // We'll keep it simple and just re-fetch the board on error
        const res = await fetch(`/api/boards/${boardId}`);
        const data = await res.json();
        setBoard(data);
      }
    }
  };

  const dropAnimation = {
    sideEffects: defaultDropAnimationSideEffects({ styles: { active: { opacity: '0.4' } } }),
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8 font-sans">
      <h1 className="text-3xl font-extrabold text-gray-900 mb-8 bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600">
        {board.name}
      </h1>
      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <div className="flex gap-6 overflow-x-auto pb-4 h-[calc(100vh-150px)]">
          {board.columns.map(column => (
            <Column key={column.id} column={column} />
          ))}
        </div>
        
        <DragOverlay dropAnimation={dropAnimation}>
          {activeCard ? <CardComponent card={activeCard} /> : null}
        </DragOverlay>
      </DndContext>
    </div>
  );
}
