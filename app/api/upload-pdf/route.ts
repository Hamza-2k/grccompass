export const runtime = 'nodejs';

import PDFParser from 'pdf-parse'; 
import { createResource } from '@/lib/actions/resources';

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const file = formData.get('file');

    if (!file || !(file instanceof File)) {
      return Response.json({ error: 'No PDF file uploaded' }, { status: 400 });
    }

    // Convert the file to a Buffer
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Call the parser directly
    const pdfData = await PDFParser(buffer);
    const text = pdfData.text?.trim();

    if (!text) {
      return Response.json({ error: 'No text extracted' }, { status: 400 });
    }

    const message = await createResource({
      title: file.name,
      content: text,
      sourceType: 'pdf',
    });

    return Response.json({ success: true, message });
  } catch (error) {
    console.error('upload-pdf error:', error);
    return Response.json(
      { error: error instanceof Error ? error.message : 'Upload failed' },
      { status: 500 }
    );
  }
}