'use server';

import { resources } from '@/lib/db/schema/resources';
import { db } from '@/lib/db';
import { generateEmbeddings } from '@/lib/ai/embedding';
import { embeddings as embeddingsTable } from '@/lib/db/schema/embeddings';

export async function createResource(input: {
  title: string;
  content: string;
  sourceType?: string;
  framework?: string | null;
}) {
  try {
    const {
      title,
      content,
      sourceType = 'text',
      framework = null,
    } = input;

    if (!title || !title.trim()) {
      return 'Error creating resource: missing title';
    }

    if (!content || !content.trim()) {
      return 'Error creating resource: empty content';
    }

    const [resource] = await db
      .insert(resources)
      .values({
        title,
        content,
        sourceType,
        framework,
      })
      .returning();

    const embeddingRows = await generateEmbeddings(content);

    if (!embeddingRows.length) {
      return 'Error creating resource: no chunks generated';
    }

    await db.insert(embeddingsTable).values(
      embeddingRows.map(e => ({
        resourceId: resource.id,
        content: e.content,
        embedding: e.embedding,
      }))
    );

    return 'Resource successfully created.';
  } catch (error) {
    console.error('createResource error:', error);

    return error instanceof Error
      ? `Error creating resource: ${error.message}`
      : 'Error creating resource';
  }
}