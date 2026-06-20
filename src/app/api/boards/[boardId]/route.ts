import { NextResponse } from 'next/server';
import { db } from '@/db';

export async function GET(request: Request, { params }: { params: Promise<{ boardId: string }> }) {
  try {
    const { boardId } = await params;
    const boardIdNum = parseInt(boardId, 10);
    
    if (isNaN(boardIdNum)) {
      return NextResponse.json({ error: 'Invalid board ID' }, { status: 400 });
    }

    const board = await db.query.boards.findFirst({
      where: (boards, { eq }) => eq(boards.id, boardIdNum),
      with: {
        columns: {
          with: {
            cards: true,
          },
        },
      },
    });

    if (!board) {
      return NextResponse.json({ error: 'Board not found' }, { status: 404 });
    }

    // Sort columns and cards if necessary
    // In Kanban, columns might be sorted by ID or a specific position field. We'll use ID here.
    // Cards MUST be sorted by their position field for fractional indexing to work correctly in the UI.
    const sortedBoard = {
      ...board,
      columns: board.columns.sort((a, b) => a.id - b.id).map((col) => ({
        ...col,
        cards: col.cards.sort((a, b) => a.position - b.position),
      })),
    };

    return NextResponse.json(sortedBoard);
  } catch (error) {
    console.error('Error fetching board:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
