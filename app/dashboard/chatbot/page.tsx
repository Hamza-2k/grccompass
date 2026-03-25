'use client';

import { useChat } from '@ai-sdk/react';
import { useEffect, useState, useTransition } from 'react';
import { createResource } from '@/lib/actions/resources';

export default function Chat() {
  const [input, setInput] = useState('');
  const [resourceText, setResourceText] = useState('');
  const [resourceMessage, setResourceMessage] = useState('');
  const [uploadMessage, setUploadMessage] = useState('');
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [isPending, startTransition] = useTransition();
  const [isUploading, setIsUploading] = useState(false);
  const [bootstrapped, setBootstrapped] = useState(false);

  const { messages, setMessages, sendMessage, status } = useChat();

  useEffect(() => {
    if (!bootstrapped) {
      setMessages([
        {
          id: 'welcome-message',
          role: 'assistant',
          parts: [
            {
              type: 'text',
              text:
                "Hello. I'm your cybersecurity compliance assistant.\n\n" +
                'I can help you understand uploaded PDFs, pasted document text, and security requirements.\n\n' +
                'You can ask things like:\n' +
                '• What does this document say about incident response?\n' +
                '• What controls are mentioned for backups?\n' +
                '• Summarize the main security requirements.\n\n' +
                'What can I help you with?',
            },
          ],
        },
      ]);
      setBootstrapped(true);
    }
  }, [bootstrapped, setMessages]);

  async function handlePdfUpload(e: React.FormEvent) {
    e.preventDefault();

    if (!pdfFile) {
      setUploadMessage('Please select a PDF file.');
      return;
    }

    try {
      setIsUploading(true);
      setUploadMessage('');

      const formData = new FormData();
      formData.append('file', pdfFile);

      const res = await fetch('/api/upload-pdf', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();

      if (!res.ok) {
        setUploadMessage(data.error || 'PDF upload failed.');
      } else {
        setUploadMessage(data.message || 'PDF uploaded successfully.');
        setPdfFile(null);
      }
    } catch {
      setUploadMessage('Failed to upload PDF.');
    } finally {
      setIsUploading(false);
    }
  }

  return (
    <main className="flex flex-col w-full max-w-3xl py-10 mx-auto px-4">
      <h1 className="text-2xl font-bold mb-6">Cybersecurity Compliance Chatbot</h1>

      <section className="mb-10 border rounded p-4">
        <h2 className="text-lg font-semibold mb-2">Add Resource Text</h2>
        <p className="text-sm mb-3">
          Paste a document or document section here to add it to the knowledge base.
        </p>

        <form
          onSubmit={e => {
            e.preventDefault();

            startTransition(async () => {
              const result = await createResource({
                title: 'Manual Input',
                content: resourceText,
                sourceType: 'text',
              });
              setResourceMessage(result ?? '');
              setResourceText('');
            });
          }}
          className="flex flex-col gap-3"
        >
          <textarea
            className="w-full min-h-[180px] p-3 border rounded"
            value={resourceText}
            placeholder="Paste document text here..."
            onChange={e => setResourceText(e.target.value)}
          />

          <button
            type="submit"
            disabled={isPending || !resourceText.trim()}
            className="px-4 py-2 border rounded"
          >
            {isPending ? 'Adding...' : 'Add Resource'}
          </button>
        </form>

        {resourceMessage && <p className="mt-3 text-sm">{resourceMessage}</p>}
      </section>

      <section className="mb-10 border rounded p-4">
        <h2 className="text-lg font-semibold mb-2">Upload PDF</h2>
        <p className="text-sm mb-3">
          Upload a PDF and its text will be extracted and added to the knowledge base.
        </p>

        <form onSubmit={handlePdfUpload} className="flex flex-col gap-3">
          <input
            type="file"
            accept="application/pdf"
            onChange={e => setPdfFile(e.target.files?.[0] || null)}
            className="border rounded p-2"
          />

          <button
            type="submit"
            disabled={isUploading || !pdfFile}
            className="px-4 py-2 border rounded"
          >
            {isUploading ? 'Uploading...' : 'Upload PDF'}
          </button>
        </form>

        {uploadMessage && <p className="mt-3 text-sm">{uploadMessage}</p>}
      </section>

      <section className="mb-6 flex flex-col gap-4">
        {messages.map(message => (
          <div
            key={message.id}
            className={`max-w-[85%] rounded-lg p-4 whitespace-pre-wrap ${message.role === 'user'
              ? 'self-end bg-blue-600 text-white'
              : 'self-start bg-gray-100 text-black'
              }`}
          >
            <div className="text-xs font-semibold mb-2">
              {message.role === 'user' ? 'You' : 'Assistant'}
            </div>

            {message.parts.map((part, index) => {
              if (part.type === 'text') {
                return <p key={`${message.id}-${index}`}>{part.text}</p>;
              }
              return null;
            })}
          </div>
        ))}

        {status === 'streaming' && (
          <div className="self-start bg-gray-100 rounded-lg p-4 text-sm text-gray-600">
            Assistant is typing...
          </div>
        )}
      </section>

      <form
        onSubmit={e => {
          e.preventDefault();
          if (!input.trim()) return;
          sendMessage({ text: input });
          setInput('');
        }}
        className="flex gap-2"
      >
        <input
          className="flex-1 p-3 border rounded"
          value={input}
          placeholder="Type your message..."
          onChange={e => setInput(e.currentTarget.value)}
        />

        <button type="submit" className="px-4 py-2 border rounded">
          Send
        </button>
      </form>
    </main>
  );
}
