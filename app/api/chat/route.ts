import { embed, streamText } from 'ai';
import { cosineDistance, desc, gt, eq, sql } from 'drizzle-orm';

// import { ollama } from '@/lib/ai/ollama';
import { google } from '@ai-sdk/google';
import { db } from '@/lib/db';
import { embeddings } from '@/lib/db/schema/embeddings';
import { resources } from '@/lib/db/schema/resources';

export async function POST(req: Request) {
  try {
    const { messages } = await req.json();
    const lastMessage = messages.at(-1);

    const userMessage =
      typeof lastMessage?.content === 'string'
        ? lastMessage.content
        : lastMessage?.parts?.find((p: any) => p.type === 'text')?.text;

    if (!userMessage) {
      return Response.json({ error: 'Missing message' }, { status: 400 });
    }

    const normalized = userMessage.trim().toLowerCase();
    const greetingOnly = ['hi', 'hello', 'hey', 'good morning', 'good afternoon'].includes(normalized);

    if (greetingOnly) {
      const result = streamText({
        model: google('gemini-2.5-flash-lite'),
        system:
          'You are a friendly cybersecurity compliance assistant.',
        prompt:
          "The user greeted you. Respond warmly, briefly explain that you can help with uploaded cybersecurity and compliance documents, and ask what they would like to know.",
      });

      return result.toUIMessageStreamResponse();
    }

    const { embedding } = await embed({
      model: google.embeddingModel('gemini-embedding-001'),
      value: userMessage,
    });

    const similarity = sql<number>`1 - (${cosineDistance(
      embeddings.embedding,
      embedding
    )})`;

    const chunks = await db
      .select({
        id: embeddings.id,
        content: embeddings.content,
        similarity,
        resourceId: embeddings.resourceId,
        title: resources.title,
        framework: resources.framework,
      })
      .from(embeddings)
      .leftJoin(resources, eq(embeddings.resourceId, resources.id))
      .where(gt(similarity, 0.6))
      .orderBy(desc(similarity))
      .limit(8);

    const context = chunks
      .map(
        c =>
          `[Source: ${c.title ?? 'Unknown'}${c.framework ? ` | ${c.framework}` : ''
          }]\n${c.content}`
      )
      .join('\n\n')
      .trim();

    if (!context) {
      const result = streamText({
        model: google('gemini-2.5-flash-lite'),
        system:
          'You must not answer from general knowledge. ' +
          `If there is no retrieved document context, reply exactly with: "I don't know based on the uploaded documents."`,
        prompt: 'No relevant uploaded document context was found.',
      });

      return result.toUIMessageStreamResponse();
    }

    const result = streamText({
      model: google('gemini-2.5-flash-lite'),
      system:
        'You are a cybersecurity compliance assistant. ' +
        'Answer only using the provided document context. ' +
        'Cite sources clearly using [Source: document name]. ' +
        'Do not use outside knowledge. ' +
        'Do not use asterisks (*) or markdown bullet points. ' +
        'Format answers as short paragraphs or numbered lists only when needed. ' +
        'Keep responses clear, professional, and easy to read in a chat UI. ' +
        'If the answer is not in the context, say exactly: "I don\'t know based on the uploaded documents."',
      prompt: `Document context:\n${context}\n\nQuestion:\n${userMessage}`,
    });

    return result.toUIMessageStreamResponse();
  } catch (error) {
    console.error('chat route error:', error);
    return Response.json({ error: 'Server error' }, { status: 500 });
  }
}