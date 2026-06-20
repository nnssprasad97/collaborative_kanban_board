import { NextResponse } from 'next/server';
import { db } from '@/db';
import { cards } from '@/db/schema';

export async function POST(request: Request, { params }: { params: Promise<{ columnId: string }> }) {
  try {
    const { columnId } = await params;
    const columnIdNum = parseInt(columnId, 10);
    
    if (isNaN(columnIdNum)) {
      return NextResponse.json({ error: 'Invalid column ID' }, { status: 400 });
    }

    const body = await request.json();
    const { title, position } = body;

    if (!title || position === undefined) {
      return NextResponse.json({ error: 'Title and position are required' }, { status: 400 });
    }

    const [newCard] = await db.insert(cards).values({
      title,
      position,
      columnId: columnIdNum,
    }).returning();

    // Broadcast the event using global.io if available
    const globalAny = global as any;
    if (globalAny.io) {
      // Find the boardId for this column to broadcast to the correct room
      const column = await db.query.columns.findFirst({
        where: (columns, { eq }) => eq(columns.id, columnIdNum),
      });
      if (column) {
        globalAny.io.to(`board-${column.boardId}`).emit('card:created', newCard);
      }
    }

    return NextResponse.json(newCard, { status: 201 });
  } catch (error) {
    console.error('Error creating card:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
