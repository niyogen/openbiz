'use client';
import React from 'react';
import { useChat } from 'ai/react';

export default function MasterTemplateChat() {
  const businessName = process.env.NEXT_PUBLIC_TENANT_NAME || "Default Master Template";
  const firstLetter = businessName.charAt(0).toUpperCase();

  // Magical Vercel AI hook automatically managing streaming state, token chunks, and POST executions.
  const { messages, input, handleInputChange, handleSubmit, isLoading } = useChat({
    api: '/api/chat'
  });

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      
      {/* Dynamic SaaS Client Header */}
      <header className="bg-white border-b border-slate-200 px-6 py-4 flex items-center shadow-sm z-10 transition-all">
        <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white font-bold text-lg mr-4 shadow-sm shadow-blue-200 transform scale-100 hover:scale-105 transition-transform cursor-default">
          {firstLetter}
        </div>
        <div>
          <h1 className="text-xl font-bold text-slate-800 tracking-tight">{businessName} AI Assistant</h1>
          <p className="text-sm text-slate-500 font-medium">Powered by NiyoGen OpenBiz Platform</p>
        </div>
      </header>

      {/* Main Chat Interface Log */}
      <main className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-50/50 pb-32">
        
        {/* Permanent Initial System Greeting Context */}
        <div className="flex gap-4 max-w-3xl mx-auto mt-4">
          <div className="w-8 h-8 rounded-full bg-blue-600 shrink-0 flex items-center justify-center text-white font-bold text-xs shadow-sm shadow-blue-200 mt-1">AI</div>
          <div className="bg-white border border-slate-200 p-5 rounded-3xl rounded-tl-sm shadow-sm text-slate-700 leading-relaxed text-sm">
            Hello! I am the intelligent agent officially deployed for <strong>{businessName}</strong>. I have been strictly configured with proprietary rules and knowledge by the business owner. How can I intelligently assist you today?
          </div>
        </div>

        {/* Dynamic Streaming Chat Log Render */}
        {messages.map(m => (
          <div key={m.id} className={`flex gap-4 max-w-3xl mx-auto ${m.role === 'user' ? 'flex-row-reverse' : ''}`}>
            <div className={`w-8 h-8 rounded-full shrink-0 flex items-center justify-center text-white font-bold text-xs shadow-sm transition-colors mt-1 ${m.role === 'user' ? 'bg-slate-800' : 'bg-blue-600'}`}>
              {m.role === 'user' ? 'You' : 'AI'}
            </div>
            <div className={`p-5 rounded-3xl shadow-sm leading-relaxed text-sm transition-all ${m.role === 'user' ? 'bg-slate-800 text-white rounded-tr-sm shadow-slate-300' : 'bg-white border border-slate-200 text-slate-700 rounded-tl-sm'}`}>
              {m.content}
            </div>
          </div>
        ))}

        {/* Processing Indicator Status */}
        {isLoading && (
          <div className="flex gap-4 max-w-3xl mx-auto">
            <div className="w-8 h-8 rounded-full bg-emerald-600 shrink-0 flex items-center justify-center text-white font-bold text-xs shadow-sm shadow-emerald-200 mt-1 animate-[spin_3s_linear_infinite]">⚙️</div>
            <div className="bg-emerald-50 border border-emerald-100 p-4 rounded-3xl rounded-tl-sm shadow-sm text-emerald-800 leading-relaxed text-xs font-mono">
              › Transmitting prompt payload to LiteLLM Node...<br/>
              › Listening for streaming buffer chunks...
            </div>
          </div>
        )}
      </main>

      {/* Sticky Bottom Input Command Bar */}
      <footer className="bg-white border-t border-slate-200 p-4 shrink-0 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)] fixed bottom-0 w-full">
        <form onSubmit={handleSubmit} className="max-w-4xl mx-auto relative flex items-end gap-2 bg-slate-50 border border-slate-300 rounded-2xl p-2 focus-within:ring-2 focus-within:ring-blue-500 transition-all shadow-inner">
          <textarea 
            rows={1}
            value={input}
            onChange={handleInputChange}
            placeholder="Type your message here... (Press Enter to execute query)" 
            className="flex-1 max-h-32 bg-transparent outline-none resize-none px-4 py-3 text-slate-800 placeholder-slate-400 text-sm"
            onKeyDown={(e) => {
              // Pressing regular Enter automatically submits the form instead of newline
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                e.currentTarget.form?.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
              }
            }}
          />
          <button type="submit" disabled={isLoading || !input.trim()} className="shrink-0 p-3.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl transition-colors shadow-sm disabled:opacity-50 group">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5 transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform">
              <path d="M3.478 2.404a.75.75 0 00-.926.941l2.432 7.905H13.5a.75.75 0 010 1.5H4.984l-2.432 7.905a.75.75 0 00.926.94 60.519 60.519 0 0018.445-8.986.75.75 0 000-1.218A60.517 60.517 0 003.478 2.404z" />
            </svg>
          </button>
        </form>
        <p className="text-center text-xs text-slate-400 mt-2 font-medium">SaaS Node dynamically provisioned on the OpenClaw Engine Backbone</p>
      </footer>
    </div>
  );
}
