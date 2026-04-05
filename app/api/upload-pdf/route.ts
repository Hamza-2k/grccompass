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

    if (file.type !== 'application/pdf') {
      return Response.json({ error: 'Uploaded file is not a PDF' }, { status: 400 });
    }

    // Convert file → buffer
    const buffer = Buffer.from(await file.arrayBuffer());

    // Parse PDF (correct API for pdf-parse v2+)
    const parser = new PDFParse({
      data: buffer,
      CanvasFactory,
    });

    const result = await parser.getText();
    const text = result.text?.trim();

    if (!text) {
      return Response.json(
        { error: 'Could not extract text from PDF' },
        { status: 400 }
      );
    }

    // Save to DB
    const message = await createResource({
      title: file.name,
      content: text,
      sourceType: 'pdf',
    });

    if (!message.success) {
      return Response.json({ error: message.error }, { status: 500 });
    }

    return Response.json({
      success: true,
      message: 'PDF processed successfully',
      extractedLength: text.length,
    });

  } catch (error) {
    console.error('upload-pdf error:', error);

    return Response.json(
      {
        error:
          error instanceof Error
            ? error.message
            : 'Unknown upload error',
      },
      { status: 500 }
    );
  }
}