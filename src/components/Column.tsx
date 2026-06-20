'use client';

import React, { useState } from 'react';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { Card as CardComponent } from './Card';
import { Column as ColumnType, Card as CardType } from '@/store/boardStore';

interface ColumnProps {
  column: ColumnType;
}

export function Column({ column }: ColumnProps) {
  const [newCardTitle, setNewCardTitle] = useState('');
  const [isAdding, setIsAdding] = useState(false);

  const { setNodeRef } = useDroppable({
    id: column.id.toString(),
    data: {
      type: 'Column',
      column,
    },
  });

  const handleAddCard = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCardTitle.trim()) return;

    // The actual position will be calculated on the server or we can send it
    // For simplicity, we just send position = last card's position + 1, or 1.0 if empty
    const position = column.cards.length > 0 
      ? column.cards[column.cards.length - 1].position + 1.0 
      : 1.0;

    await fetch(`/api/columns/${column.id}/cards`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: newCardTitle, position }),
    });

    setNewCardTitle('');
    setIsAdding(false);
  };

  return (
    <div className="bg-gray-100 p-4 rounded-xl shadow-sm w-80 flex-shrink-0 flex flex-col max-h-full">
      <h2 className="font-bold text-gray-700 mb-4 px-2">{column.name}</h2>
      
      <div 
        ref={setNodeRef}
        className="flex-1 flex flex-col gap-3 overflow-y-auto p-1 min-h-[150px]"
      >
        <SortableContext 
          items={column.cards.map(c => c.id.toString())} 
          strategy={verticalListSortingStrategy}
        >
          {column.cards.map((card) => (
            <CardComponent key={card.id} card={card} />
          ))}
        </SortableContext>
      </div>

      <div className="mt-4 pt-2">
        {isAdding ? (
          <form onSubmit={handleAddCard} className="flex flex-col gap-2">
            <input
              type="text"
              autoFocus
              value={newCardTitle}
              onChange={(e) => setNewCardTitle(e.target.value)}
              placeholder="Card title..."
              className="p-2 border rounded-md shadow-sm w-full outline-none focus:ring-2 focus:ring-blue-500 text-black"
            />
            <div className="flex justify-end gap-2">
              <button 
                type="button" 
                onClick={() => setIsAdding(false)}
                className="px-3 py-1 text-sm text-gray-500 hover:text-gray-700"
              >
                Cancel
              </button>
              <button 
                type="submit"
                className="px-3 py-1 text-sm bg-blue-500 text-white rounded hover:bg-blue-600"
              >
                Add
              </button>
            </div>
          </form>
        ) : (
          <button 
            onClick={() => setIsAdding(true)}
            className="w-full text-left px-2 py-2 text-gray-500 hover:text-gray-700 hover:bg-gray-200 rounded transition-colors"
          >
            + Add a card
          </button>
        )}
      </div>
    </div>
  );
}
