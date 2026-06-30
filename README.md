# Chiara Mascellani Tango

Sito editoriale sul tango come sensazione, ascolto, incontro e conoscenza dell'altro.
Questo repository contiene lo **scaffolding di base** (nessuna UI ancora implementata).
Il piano tecnico completo è in [`PLAN.md`](./PLAN.md).

## Stack

- **Next.js 16** (App Router + RSC) + **TypeScript**
- **Tailwind CSS v4**
- **Keystatic** (CMS git-based — contenuti in `content/`)
- Motion (GSAP + Lenis), Mux, Brevo, Cloudflare Turnstile → fasi successive
- Analytics **cookieless** (Vercel) · Hosting **Vercel**

## Sviluppo

```bash
npm install
npm run dev
```

- Sito: <http://localhost:3000>
- Admin contenuti (Keystatic): <http://localhost:3000/keystatic>

Copia `.env.example` in `.env.local` e compila i valori (nessun segreto nel repo).

## Struttura

- `app/` — route (stub, no UI) + admin Keystatic + API
- `content/` — data layer git-based (`posts/`, `categories/`, `pages/`)
- `lib/` — reader Keystatic, SEO/JSON-LD, reading-time, Brevo
- `scripts/notify-telegram.ts` — notifica Telegram (idempotenza stateless via git)
- `.github/workflows/telegram-notify.yml` — automazione AI → Telegram su publish

## Automazione AI → Telegram

Al push su `content/posts/**`, una GitHub Action confronta lo `status` del post con la
versione precedente (`git show HEAD~1`) e, sulla transizione → `published` con
`autoPublish: true`, genera un riassunto con `claude-haiku-4-5` e lo invia al canale.
Segreti come **GitHub Secrets**: `ANTHROPIC_API_KEY`, `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHANNEL_ID`.
