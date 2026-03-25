import { sql } from 'drizzle-orm';
import { text, varchar, timestamp, pgTable } from 'drizzle-orm/pg-core';
import { nanoid } from 'nanoid';

export const resources = pgTable('resources', {
  id: varchar('id', { length: 191 })
    .primaryKey()
    .$defaultFn(() => nanoid()),

  title: varchar('title', { length: 255 }).notNull(),
  sourceType: varchar('source_type', { length: 50 }).notNull().default('text'),
  framework: varchar('framework', { length: 100 }),

  content: text('content').notNull(),

  createdAt: timestamp('created_at')
    .default(sql`now()`)
    .notNull(),
});