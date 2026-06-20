import { pgTable, serial, text, varchar, timestamp, real, integer } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

export const boards = pgTable('boards', {
  id: serial('id').primaryKey(),
  name: varchar('name', { length: 256 }).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const columns = pgTable('columns', {
  id: serial('id').primaryKey(),
  name: varchar('name', { length: 256 }).notNull(),
  boardId: integer('board_id').references(() => boards.id).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const cards = pgTable('cards', {
  id: serial('id').primaryKey(),
  title: varchar('title', { length: 256 }).notNull(),
  description: text('description'),
  position: real('position').notNull(), // For fractional indexing
  columnId: integer('column_id').references(() => columns.id).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const boardsRelations = relations(boards, ({ many }) => ({
  columns: many(columns),
}));

export const columnsRelations = relations(columns, ({ one, many }) => ({
  board: one(boards, {
    fields: [columns.boardId],
    references: [boards.id],
  }),
  cards: many(cards),
}));

export const cardsRelations = relations(cards, ({ one }) => ({
  column: one(columns, {
    fields: [cards.columnId],
    references: [columns.id],
  }),
}));
