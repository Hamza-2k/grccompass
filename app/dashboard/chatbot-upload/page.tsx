'use client';

import { useState, useTransition } from 'react';

// Function that saves text into your database (RAG / knowledge base)
import { createResource } from '@/lib/actions/resources';

export default function ChatUpload() {
  // Stores pasted text input
  const [resourceText, setResourceText] = useState('');

  // Message shown after adding text
  const [resourceMessage, setResourceMessage] = useState('');

  // Message shown after uploading PDF
  const [uploadMessage, setUploadMessage] = useState('');

  // Stores selected PDF file
  const [pdfFile, setPdfFile] = useState<File | null>(null);

  // Used for async UI state
  const [isPending, startTransition] = useTransition();

  // Tracks PDF upload loading state
  const [isUploading, setIsUploading] = useState(false);

  // handles PDF upload form submission
  async function handlePdfUpload(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); // prevent page refresh

    // If no file selected, show error
    if (!pdfFile) {
      setUploadMessage('Please select a PDF file.');
      return;
    }

    try {
      setIsUploading(true); // show loading state
      setUploadMessage('');

      // create form data to send to backend
      const formData = new FormData();
      formData.append('file', pdfFile);

      // send POST request to our API
      const res = await fetch('/api/upload-pdf', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();

      // If server returns error
      if (!res.ok) {
        setUploadMessage(data.error || 'PDF upload failed.');
        return;
      }

      // Success message
      setUploadMessage(data.message || 'PDF uploaded successfully.');

      // Reset file after upload
      setPdfFile(null);

      // Clear file input field manually
      const fileInput = document.getElementById('pdf-upload') as HTMLInputElement | null;
      if (fileInput) fileInput.value = '';
    } catch {
      // If request fails completely
      setUploadMessage('Failed to upload PDF.');
    } finally {
      setIsUploading(false); // stop loading state
    }
  }

  // Handles adding pasted text to knowledge base
  async function handleAddSnippet() {
    if (!resourceText.trim()) return; // ignore empty input

    startTransition(async () => {
      // Save text using database
      const result = await createResource({
        title: 'Manual Input',
        content: resourceText,
        sourceType: 'text',
      });

      if (result.success) {
        setResourceMessage('Snippet added successfully.');
      } else {
        setResourceMessage(result.error || 'Failed to add snippet.');
      }

      // clear input box
      setResourceText('');
    });
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-3xl mx-auto space-y-6">

        {/* Page Title */}
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Chatbot Upload</h1>
          <p className="text-sm text-gray-500 mt-1">
            Upload PDFs or paste text into the chatbot knowledge base.
          </p>
        </div>

        {/* PDF Upload Section */}
        <div className="bg-blue-50 p-6 rounded-xl border border-blue-100">
          <h2 className="text-lg font-semibold text-blue-900 mb-3">Upload PDF</h2>

          {/* Upload Form */}
          <form onSubmit={handlePdfUpload} className="flex flex-col gap-3">

            <label
              htmlFor="pdf-upload"
              className="flex flex-col items-center justify-center w-full h-32 border-2 border-blue-300 border-dashed rounded-lg cursor-pointer bg-white hover:bg-blue-50 transition-all"
            >
              <div className="flex flex-col items-center justify-center pt-5 pb-6">
                <svg className="w-8 h-8 mb-3 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"></path>
                </svg>
                <p className="mb-2 text-sm text-blue-700 font-medium">
                  {pdfFile ? `File Selected: ${pdfFile.name}` : "Click here to select a PDF"}
                </p>
              </div>

              {/* File input */}
              <input
                id="pdf-upload"
                type="file"
                accept="application/pdf"
                className="hidden"
                onChange={(e) => setPdfFile(e.target.files?.[0] || null)}
              />
            </label>

            {/* Upload button */}
            <button
              type="submit"
              disabled={isUploading || !pdfFile}
              className="w-full py-2 bg-blue-600 text-white rounded-lg"
            >
              {isUploading ? 'Working...' : 'Ingest PDF'}
            </button>
          </form>

          {/* Upload feedback message */}
          {uploadMessage && (
            <p className="mt-3 text-sm text-blue-700 italic">{uploadMessage}</p>
          )}
        </div>

        {/* Paste Text Section */}
        <div className="bg-white p-6 rounded-xl border border-gray-200">
          <h2 className="text-lg font-semibold text-gray-800 mb-3">Paste Text</h2>

          {/* Text input area */}
          <textarea
            className="w-full min-h-[180px] text-sm p-3 border rounded-lg mb-3"
            value={resourceText}
            placeholder="Paste compliance notes..."
            onChange={(e) => setResourceText(e.target.value)}
          />

          {/* Add text button */}
          <button
            onClick={handleAddSnippet}
            disabled={isPending || !resourceText.trim()}
            className="w-full py-2 border border-gray-300 rounded-lg"
          >
            {isPending ? 'Adding...' : 'Add Snippet'}
          </button>

          {/* Result message */}
          {resourceMessage && (
            <p className="mt-3 text-sm text-gray-600 italic">{resourceMessage}</p>
          )}
        </div>
      </div>
    </div>
  );
}
