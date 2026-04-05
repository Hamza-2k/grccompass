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

    if (!title?.trim()) {
      return { success: false, error: 'Missing title' };
    }

    if (!content?.trim()) {
      return { success: false, error: 'Empty content' };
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
      return { success: false, error: 'No chunks generated' };
    }

    await db.insert(embeddingsTable).values(
      embeddingRows.map(e => ({
        resourceId: resource.id,
        content: e.content,
        embedding: e.embedding,
      }))
    );

    return { success: true };

  } catch (error) {
    console.error('createResource error:', error);

    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : 'Error creating resource',
    };
  }
}