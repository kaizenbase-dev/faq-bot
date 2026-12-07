import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: '税理士事務所FAQボット | AI導入支援デモ',
  description:
    '税理士事務所向けの問い合わせ自動応答デモ。よくある質問にAIが自動で回答し、担当者の一次対応工数を削減します。',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ja">
      <body className="antialiased">{children}</body>
    </html>
  );
}
