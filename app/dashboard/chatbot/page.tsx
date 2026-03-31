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
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      {/* SIDEBAR: Knowledge Base Controls */}
      <aside className="w-80 border-r bg-white p-6 flex flex-col gap-8 overflow-y-auto hidden md:flex">
        <div>
          <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-4">Knowledge Base</h2>

          {/* PDF Upload Section */}
          <div className="bg-blue-50 p-4 rounded-xl mb-4 border border-blue-100">
            <h3 className="text-sm font-bold text-blue-900 mb-2">Upload PDF</h3>
            <form onSubmit={handlePdfUpload} className="flex flex-col gap-2">
              <input
                type="file"
                accept="application/pdf"
                onChange={e => setPdfFile(e.target.files?.[0] || null)}
                className="text-xs text-gray-600 file:mr-2 file:py-1 file:px-2 file:rounded file:border-0 file:text-xs file:bg-blue-600 file:text-white"
              />
              <button
                type="submit"
                disabled={isUploading || !pdfFile}
                className="w-full text-xs py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-300 transition"
              >
                {isUploading ? 'Working...' : 'Ingest PDF'}
              </button>
            </form>
            {uploadMessage && <p className="mt-2 text-[10px] text-blue-700 italic">{uploadMessage}</p>}
          </div>

          {/* Manual Text Input */}
          <div className="bg-gray-50 p-4 rounded-xl border border-gray-200">
            <h3 className="text-sm font-bold text-gray-700 mb-2">Paste Text</h3>
            <textarea
              className="w-full min-h-[100px] text-xs p-2 border rounded-lg mb-2 focus:ring-1 focus:ring-blue-500 outline-none"
              value={resourceText}
              placeholder="Paste compliance notes..."
              onChange={e => setResourceText(e.target.value)}
            />
            <button
              onClick={async () => {
                if (!resourceText.trim()) return;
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
              disabled={isPending || !resourceText.trim()}
              className="w-full text-xs py-2 border border-gray-300 rounded-lg hover:bg-white transition"
            >
              {isPending ? 'Adding...' : 'Add Snippet'}
            </button>
          </div>
        </div>
      </aside>

      {/* MAIN CONTENT: Chat Interface */}
      <main className="flex-1 flex flex-col h-full bg-white relative">
        {/* Header */}
        <header className="h-16 border-b flex items-center px-8 justify-between bg-white/80 backdrop-blur-md sticky top-0 z-10">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse" />
            <h1 className="font-bold text-gray-800">GRC Compass <span className="font-normal text-gray-400 ml-2">| Cybersecurity Assistant</span></h1>
          </div>
        </header>

        {/* Messages Area */}
        <section className="flex-1 overflow-y-auto p-8 space-y-6 scrollbar-thin scrollbar-thumb-gray-200">
          {messages.map(message => (
            <div
              key={message.id}
              className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[75%] rounded-2xl p-4 shadow-sm ${message.role === 'user'
                    ? 'bg-blue-600 text-white rounded-tr-none'
                    : 'bg-white border border-gray-200 text-gray-800 rounded-tl-none'
                  }`}
              >
                <div className={`text-[10px] uppercase font-bold mb-1 opacity-70`}>
                  {message.role === 'user' ? 'Saad (You)' : 'Compliance Bot'}
                </div>
                <div className="text-sm leading-relaxed">
                  {message.parts.map((part, index) => (
                    part.type === 'text' && <p key={index}>{part.text}</p>
                  ))}
                </div>
              </div>
            </div>
          ))}
          {status === 'streaming' && (
            <div className="flex justify-start">
              <div className="bg-gray-100 rounded-full px-4 py-2 text-xs text-gray-500 animate-bounce">
                Bot is analyzing documents...
              </div>
            </div>
          )}
        </section>

        {/* Input Area */}
        <footer className="p-6 bg-white border-t">
          <form
            onSubmit={e => {
              e.preventDefault();
              if (!input.trim()) return;
              sendMessage({ text: input });
              setInput('');
            }}
            className="max-w-4xl mx-auto relative group"
          >
            <input
              className="w-full p-4 pr-16 bg-gray-50 border border-gray-200 rounded-2xl focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all outline-none shadow-inner"
              value={input}
              placeholder="Ask about compliance, frameworks, or security controls..."
              onChange={e => setInput(e.currentTarget.value)}
            />
            <button
              type="submit"
              className="absolute right-2 top-2 bottom-2 px-4 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors shadow-lg active:scale-95"
            >
              Send
            </button>
          </form>
          <p className="text-center text-[10px] text-gray-400 mt-3">
            Powered by Gemini 2.0 Flash & Drizzle RAG
          </p>
        </footer>
      </main>
    </div>
  );
}
