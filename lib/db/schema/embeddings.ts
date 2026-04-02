import { nanoid } from 'nanoid';
import { index, text, varchar, vector, pgSchema } from 'drizzle-orm/pg-core';
import { resources } from './resources';

const chatbot = pgSchema('chatbot');

export const embeddings = chatbot.table(
  'embeddings',
  {
    id: varchar('id', { length: 191 })
      .primaryKey()
      .$defaultFn(() => nanoid()),

    resourceId: varchar('resource_id', { length: 191 })
      .notNull()
      .references(() => resources.id, { onDelete: 'cascade' }),

    content: text('content').notNull(),
    embedding: vector('embedding', { dimensions: 3072 }).notNull(),
  },
  table => ({
    embeddingIndex: index('embeddingIndex').using(
      'hnsw',
      table.embedding.op('vector_cosine_ops')
    ),
  })
);