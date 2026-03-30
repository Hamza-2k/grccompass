import { embedMany } from 'ai';
import { createOllama } from 'ollama-ai-provider-v2';

const ollama = createOllama({
  baseURL: process.env.OLLAMA_BASE_URL,
});

const generateChunks = (input: string): string[] => {
  const normalized = input.replace(/\s+/g, ' ').trim();

  const chunkSize = 800;
  const chunks: string[] = [];

  for (let i = 0; i < normalized.length; i += chunkSize) {
    const chunk = normalized.slice(i, i + chunkSize).trim();
    if (chunk.length > 50) {
      chunks.push(chunk);
    }
  }

  return chunks;
};

export async function generateEmbeddings(value: string) {
  const chunks = generateChunks(value);

  const batchSize = 20;
  const results: Array<{ embedding: number[]; content: string }> = [];

  for (let i = 0; i < chunks.length; i += batchSize) {
    const batch = chunks.slice(i, i + batchSize);

    const { embeddings } = await embedMany({
      model: ollama.embeddingModel(
        process.env.OLLAMA_EMBED_MODEL || 'nomic-embed-text'
      ),
      values: batch,
    });

    results.push(
      ...embeddings.map((embedding, index) => ({
        content: batch[index],
        embedding,
      }))
    );
  }

  return results;
}