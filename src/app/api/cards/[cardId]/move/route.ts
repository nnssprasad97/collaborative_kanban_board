import { NextResponse } from 'next/server';
import { db } from '@/db';
import { cards } from '@/db/schema';
import { eq } from 'drizzle-orm';

export async function PATCH(request: Request, { params }: { params: Promise<{ cardId: string }> }) {
  try {
    const { cardId } = await params;
    const cardIdNum = parseInt(cardId, 10);
    
    if (isNaN(cardIdNum)) {
      return NextResponse.json({ error: 'Invalid card ID' }, { status: 400 });
    }

    const body = await request.json();
    const { newColumnId, newPosition } = body;

    if (newColumnId === undefined || newPosition === undefined) {
      return NextResponse.json({ error: 'newColumnId and newPosition are required' }, { status: 400 });
    }

    const [updatedCard] = await db.update(cards).set({
      columnId: newColumnId,
      position: newPosition,
    }).where(eq(cards.id, cardIdNum)).returning();

    if (!updatedCard) {
      return NextResponse.json({ error: 'Card not found' }, { status: 404 });
    }

    const globalAny = global as any;
    if (globalAny.io) {
      const column = await db.query.columns.findFirst({
        where: (columns, { eq }) => eq(columns.id, newColumnId),
      });
      if (column) {
        globalAny.io.to(`board-${column.boardId}`).emit('card:moved', {
          id: updatedCard.id,
          newColumnId: updatedCard.columnId,
          newPosition: updatedCard.position,
        });
      }
    }

    return NextResponse.json(updatedCard);
  } catch (error) {
    console.error('Error moving card:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
