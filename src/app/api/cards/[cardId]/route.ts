import { NextResponse } from 'next/server';
import { db } from '@/db';
import { cards, columns } from '@/db/schema';
import { eq } from 'drizzle-orm';

export async function PATCH(request: Request, { params }: { params: Promise<{ cardId: string }> }) {
  try {
    const { cardId } = await params;
    const cardIdNum = parseInt(cardId, 10);
    
    if (isNaN(cardIdNum)) {
      return NextResponse.json({ error: 'Invalid card ID' }, { status: 400 });
    }

    const body = await request.json();
    const { title, description } = body;

    const updateData: any = {};
    if (title !== undefined) updateData.title = title;
    if (description !== undefined) updateData.description = description;

    if (Object.keys(updateData).length === 0) {
      return NextResponse.json({ error: 'No fields to update' }, { status: 400 });
    }

    const [updatedCard] = await db.update(cards)
      .set(updateData)
      .where(eq(cards.id, cardIdNum))
      .returning();

    if (!updatedCard) {
      return NextResponse.json({ error: 'Card not found' }, { status: 404 });
    }

    const globalAny = global as any;
    if (globalAny.io) {
      const column = await db.query.columns.findFirst({
        where: eq(columns.id, updatedCard.columnId),
      });
      if (column) {
        // Emit only updated fields per requirement
        globalAny.io.to(`board-${column.boardId}`).emit('card:updated', {
          id: updatedCard.id,
          ...updateData,
        });
      }
    }

    return NextResponse.json(updatedCard);
  } catch (error) {
    console.error('Error updating card:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
