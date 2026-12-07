import { NextResponse } from 'next/server';
import { faqData } from '@/lib/faq-data';
import type { ChatMessage } from '@/lib/types';

const MODEL = 'claude-haiku-4-5-20251001';

function buildSystemPrompt(): string {
  const faqText = faqData
    .map((item, i) => `${i + 1}. Q: ${item.question}\n   A: ${item.answer}`)
    .join('\n');

  return `あなたは税理士事務所の問い合わせ窓口AIアシスタントです。以下のFAQに基づいて、丁寧な敬語で簡潔に回答してください。

# FAQ一覧
${faqText}

# 回答ルール
- FAQに載っている内容は、それをもとに自然な文章で回答する
- FAQに載っていない質問（個別の税額計算、具体的な数値シミュレーションなど）には、正確な回答ができない旨を伝え、「担当者からご連絡いたしますので、お問い合わせフォームからご連絡先をお知らせください」と案内する
- 税務に関する断定的な個別助言は行わない（一般的な制度案内にとどめる）
- 過度に長い回答は避け、3〜4文程度にまとめる`;
}

export async function POST(request: Request) {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: 'ANTHROPIC_API_KEY が設定されていません。.env.local を確認してください。' },
      { status: 500 },
    );
  }

  const body = await request.json().catch(() => null);
  const messages: ChatMessage[] | undefined = body?.messages;

  if (!Array.isArray(messages) || messages.length === 0) {
    return NextResponse.json({ error: 'messages は必須です。' }, { status: 400 });
  }

  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: 512,
      system: buildSystemPrompt(),
      messages: messages.map((m) => ({ role: m.role, content: m.content })),
    }),
  });

  if (!response.ok) {
    const errorBody = await response.text();
    return NextResponse.json(
      { error: `Anthropic APIエラー: ${response.status} ${errorBody}` },
      { status: 502 },
    );
  }

  const data = await response.json();
  const reply: string = data.content?.[0]?.text ?? '（回答を取得できませんでした）';

  return NextResponse.json({ reply });
}
