# 0x Market Intelligence — Cloudflare Workers

## Deploy
1. Create a GitHub repository and upload the contents of this folder.
2. In Cloudflare Dashboard, open **Workers & Pages** → **Create** → **Import a repository**.
3. Select this repository. Cloudflare should detect the Worker configuration (`wrangler.jsonc`).
4. Deploy. The app will be available at `https://0x-market-intelligence.<your-subdomain>.workers.dev`.
5. To use a custom domain later, add it in the Worker settings after connecting the domain to Cloudflare.

## Local development
Requires Node.js 18+.
```bash
npm install -D wrangler
npx wrangler dev
```

## Included
- TradingView embedded chart and economic calendar
- Alternative.me Fear & Greed API (attributed)
- Kraken public trades endpoint for transaction bubbles
- CoinDesk and Cointelegraph RSS headlines
- Best-effort official YouTube live detection
- Centered Sponsored placeholder

## Notes
This is a first Cloudflare migration build, not a 1:1 pixel-perfect copy. The AI Agent currently rotates transparent, rule-based market observations; it is not a generative AI model and does not provide personalized investment advice. TradingView symbol selection inside its iframe is not shared with the Transaction Bubble. Confirm third-party commercial-use permissions before monetizing data or embedded content.
