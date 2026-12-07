'use client';

import { useState } from 'react';
import type { ChatMessage } from '@/lib/types';
import { faqData } from '@/lib/faq-data';

const INITIAL_MESSAGE: ChatMessage = {
  role: 'assistant',
  content: 'こんにちは。税理士事務所の問い合わせ窓口です。料金・対応エリア・依頼の流れなど、お気軽にご質問ください。',
};

const SUGGESTED_QUESTIONS = [
  '顧問契約の月額料金はいくらですか？',
  '確定申告のみの依頼は可能ですか？',
  '初回相談は無料ですか？',
];

function Avatar({ role }: { role: 'user' | 'assistant' }) {
  if (role === 'assistant') {
    return (
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-slate-700 text-sm text-white shadow-sm">
        AI
      </div>
    );
  }
  return (
    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-200 text-sm text-slate-600 shadow-sm">
      You
    </div>
  );
}

function TypingDots() {
  return (
    <span className="inline-flex items-center gap-1">
      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-slate-400 [animation-delay:-0.3s]" />
      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-slate-400 [animation-delay:-0.15s]" />
      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-slate-400" />
    </span>
  );
}

export default function Home() {
  const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_MESSAGE]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function sendMessage(text: string) {
    if (!text.trim() || isLoading) return;

    const nextMessages: ChatMessage[] = [...messages, { role: 'user', content: text }];
    setMessages(nextMessages);
    setInput('');
    setIsLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ messages: nextMessages }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error ?? '回答の取得に失敗しました。');
        return;
      }

      setMessages([...nextMessages, { role: 'assistant', content: data.reply }]);
    } catch {
      setError('通信エラーが発生しました。');
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-gradient-to-b from-slate-100 to-slate-200 pb-10">
      <div className="mx-auto max-w-2xl px-4 pt-8">
        <header className="overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-600 to-slate-800 px-6 py-6 text-white shadow-lg">
          <p className="text-xs font-semibold uppercase tracking-wide text-indigo-200">
            生成AI導入支援デモ
          </p>
          <h1 className="mt-1 flex items-center gap-2 text-2xl font-bold">
            <span aria-hidden>💬</span> 税理士事務所FAQボット
          </h1>
          <p className="mt-2 text-sm text-indigo-100">
            よくある質問にAIが自動で回答し、担当者の一次対応工数を削減するデモです。
          </p>
        </header>

        <section className="mt-4 flex h-[480px] flex-col rounded-2xl border border-slate-200 bg-white shadow-lg">
          <div className="flex-1 space-y-4 overflow-y-auto p-5">
            {messages.map((m, i) => (
              <div
                key={i}
                className={`flex items-end gap-2 ${m.role === 'user' ? 'flex-row-reverse' : ''}`}
              >
                <Avatar role={m.role} />
                <div
                  className={`max-w-[75%] rounded-2xl px-4 py-2.5 text-sm shadow-sm ${
                    m.role === 'user'
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-100 text-slate-900'
                  }`}
                >
                  {m.content}
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex items-end gap-2">
                <Avatar role="assistant" />
                <div className="rounded-2xl bg-slate-100 px-4 py-3 shadow-sm">
                  <TypingDots />
                </div>
              </div>
            )}
            {error && (
              <p className="rounded-xl bg-red-50 px-4 py-2.5 text-sm text-red-700 shadow-sm">
                {error}
              </p>
            )}
          </div>

          {messages.length <= 1 && (
            <div className="flex flex-wrap gap-2 border-t border-slate-100 px-5 py-3">
              {SUGGESTED_QUESTIONS.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => sendMessage(q)}
                  className="rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-medium text-indigo-700 transition hover:bg-indigo-100"
                >
                  {q}
                </button>
              ))}
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
            className="flex gap-2 border-t border-slate-100 p-4"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="例：確定申告のみの依頼はできますか？"
              className="flex-1 rounded-full border border-slate-300 px-4 py-2 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
            />
            <button
              type="submit"
              disabled={isLoading}
              className="rounded-full bg-indigo-600 px-5 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-indigo-700 disabled:opacity-50"
            >
              送信
            </button>
          </form>
        </section>

        <details className="mt-4 rounded-2xl border border-slate-200 bg-white p-4 text-sm shadow-sm">
          <summary className="cursor-pointer font-medium text-slate-700">
            収録しているFAQ一覧（{faqData.length}件）
          </summary>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {faqData.map((f, i) => (
              <button
                key={i}
                type="button"
                onClick={() => sendMessage(f.question)}
                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-left text-xs text-slate-600 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700"
              >
                {f.question}
              </button>
            ))}
          </div>
        </details>
      </div>
    </main>
  );
}
