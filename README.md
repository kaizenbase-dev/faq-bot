# 税理士事務所FAQボット（AI導入支援デモ）

士業事務所向けの生成AI導入支援を想定したデモです。よくある質問にAIが自動で一次回答し、担当者の対応工数を減らすことを目的としています。

> ポートフォリオ作品 04 — Next.js（App Router）とAnthropic API（Claude）によるFAQ自動応答チャットボット。生成AI業務導入支援の実証実績として作成。

## スクリーンショット
`docs/screenshots/` に配置してください（チャット画面 / FAQ一覧の展開表示）。

## 主な機能
- **チャットUI**: よくある質問を自然な会話形式で質問できる
- **FAQベースの自動応答**: 15件のFAQ（架空の税理士事務所を想定）をもとにAIが回答を生成
- **範囲外の質問への案内**: FAQに載っていない個別具体的な質問には、担当者への取り次ぎを案内する（誤った税務助言を避けるための制御）
- **FAQ一覧の可視化**: 収録しているFAQをUI上で確認できる

## 技術スタック
- **Next.js 16**（App Router / Route Handlers）
- **TypeScript**
- **Tailwind CSS v4**
- **Anthropic API**（Claude Haiku 4.5）— FAQ回答は応答速度・コストを優先し、軽量モデルを採用

## アーキテクチャ
```
チャットUI (src/app/page.tsx)
        │  fetch('/api/chat')
        ▼
Route Handler (src/app/api/chat/route.ts)
        │  システムプロンプトにFAQ全件を埋め込み
        ▼
Anthropic API (Claude Haiku 4.5)
```

現時点ではFAQ全件をシステムプロンプトに直接埋め込む簡易構成です。FAQ件数が増える場合は、embeddingによるベクトル検索を挟むRAG構成への拡張を想定しています。

## ローカル起動手順
```bash
npm install
cp .env.example .env.local
# .env.local に ANTHROPIC_API_KEY を設定
npm run dev
# ブラウザで http://localhost:3000 を開く
```

## デプロイ
Vercel へのデプロイを想定しています。環境変数 `ANTHROPIC_API_KEY` をVercelのプロジェクト設定に追加してください。

> 料金モデルについて: 初期費用（試作品制作費）とは別に、運用時にはAI APIの利用料が発生します。実際の導入時は、お客様ご自身のAPIアカウントでご契約・お支払いいただく想定です。

## 工夫した点
- **回答範囲の制御**: システムプロンプトでFAQ外の質問への回答を制限し、誤った個別助言を避ける設計
- **コスト設計**: FAQ回答という軽量タスクには上位モデルではなくHaikuを採用し、応答速度とコストのバランスを取っている
- **業種特化の想定**: 士業（税理士事務所）を想定したFAQ内容にすることで、同業種のクライアントへの提案時にそのまま流用できる

## ライセンス
MIT
