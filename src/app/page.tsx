import { KanbanBoard } from '@/components/KanbanBoard';

export default function Home() {
  // Assuming board ID 1 is our default seeded board
  return <KanbanBoard boardId={1} />;
}
