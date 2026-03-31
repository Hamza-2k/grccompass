export const runtime = 'nodejs';

import { CanvasFactory } from 'pdf-parse/worker';
import { PDFParse } from 'pdf-parse';
import { createResource } from '@/lib/actions/resources';

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const file = formData.get('file');

    if (!file || !(file instanceof File)) {
      return Response.json({ error: 'No PDF file uploaded' }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const data = new Uint8Array(bytes);

    const parser = new PDFParse({ data, CanvasFactory });
    const result = await parser.getText();

    const text = result.text?.trim();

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
      { error: 'Upload failed' },
      { status: 500 }
    );
  }
}