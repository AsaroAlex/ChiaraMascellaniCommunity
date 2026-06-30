# PIANO COMPLETO E RIVISTO CRITICAMENTE — Sito "Chiara Mascellani Tango"

## 0. Metodo
Il piano iniziale era forte su visione e stack, ma poggiava su assunzioni non validate.
È stata condotta una **critica avversariale a 10 prospettive** (contenuti, art direction,
frontend/performance, CMS, automazione AI/Telegram, SEO, legale/GDPR, business, lingua,
community) → ~50 domande critiche → **4 round di Q&A**. Per ogni area: *cosa assumeva il
piano iniziale*, *la critica*, *la decisione rivista*.

---

## 1. Revisione critica: cosa cambia rispetto al piano iniziale (e perché)

| Area | Piano iniziale | Critica | Decisione rivista |
|---|---|---|---|
| **Natura sito** | "Editoriale, non commerciale" | Il repo si chiama *Community*: due architetture diverse | **Editoriale + community + funnel** insieme; partecipazione utenti in Fase 3 |
| **Lingua** | Implicita (IT), hero in IT | Multilingua raddoppia CMS/SEO/traduzioni | **Solo italiano** (no i18n/hreflang) |
| **CMS** | Sanity.io | Costo/complessità per autrice singola | **Keystatic git-based** (contenuti in-repo); Sanity come alternativa documentata |
| **Backlog** | Assunto esistente | In realtà **~0 pezzi pronti** | **Produzione contenuti = prerequisito** (Fase 0) |
| **Brand/palette** | Data per definita | Da creare; **l'oro spesso fallisce il contrasto WCAG** | Identità + palette da progettare, **validate WCAG AA** |
| **Video bg Home** | Mux in background | Primo killer di LCP/batteria/a11y | **Poster come LCP** + video Mux lazy solo desktop, immagine statica su mobile |
| **Motion** | GSAP/Lenis aggressivo | EAA in vigore dal **28/06/2025** | Awwwards **con fallback `prefers-reduced-motion` completo** |
| **JSON-LD** | `LocalBusiness` su Ferrara | No sede/P.IVA: dato falso a Google | **Solo `Person` + `BlogPosting`** |
| **Analytics** | Generico | GA4 ⇒ banner cookie obbligatorio | **Cookieless (Vercel Analytics)** ⇒ **nessun banner** |
| **Modello AI** | "Claude 3.5 Haiku" | Naming datato | **`claude-haiku-4-5`** |
| **Trigger Telegram** | Webhook Sanity | Con CMS git-based cambia | **GitHub Action `on: push`** su `content/posts/**` |
| **Idempotenza** | Timestamp / stato esterno | Retry → duplicati; stato esterno fragile | **Stateless via git history**: confronto `status` con `git show HEAD~1:<file>`; invio solo su transizione →`published` |
| **Foto persone** | Non considerato | Diritto d'immagine alle milonghe | **Liberatoria firmata** obbligatoria |
| **Newsletter** | "Brevo o Buttondown" | Deliverability + residenza dati UE | **Brevo (UE)** + **double opt-in** + SPF/DKIM/DMARC su sottodominio |
| **Titolare/Privacy** | Non definito | Obbligo GDPR | **Persona fisica, no P.IVA**, no e-commerce; privacy + cookie policy |
| **Dominio** | Assunto | `mascellani.it` è **condiviso**; `/chiara` è il personale | Consigliato **sottodominio `chiara.mascellani.it`** |

---

## 2. Decisioni confermate (esito Q&A)
Scope "tutto insieme" · budget **aperto** · **italiano only** · backlog **~0** · asset
foto/video **con diritti risolti** · brand/palette **da creare** · motion **Awwwards +
fallback** · video/CMS/dominio **delegati** · Telegram **canale broadcast da creare +
approvazione iniziale** · titolare **persona fisica no P.IVA** · foto **con liberatoria** ·
newsletter **Brevo**.

> ⚠️ **Rischio n.1 da governare**: scope massimo + ~0 contenuti + autrice unica. Il rischio
> non è tecnico, è **avere sostanza editoriale al lancio**. → Fase 0 di produzione contenuti
> e identità *prima* dello sviluppo UI.

---

## 3. Stack definitivo
- **Next.js (App Router) + RSC + TypeScript**
- **Tailwind CSS v4** (`@tailwindcss/postcss`)
- **Keystatic** (CMS git-based, contenuti MDX/JSON in-repo)
- **GSAP + Lenis** in *client islands*, con fallback reduced-motion
- **next/image** (AVIF/WebP); **Mux** per hero video (fase successiva)
- **Brevo** (transactional per form contatti + newsletter API con double opt-in)
- **Cloudflare Turnstile** (anti-spam form, verifica server-side, **senza cookie**)
- **Vercel Web Analytics** (cookieless) · Hosting **Vercel**

## 4. Struttura cartelle (scaffolding base, senza UI)
```
.
├── app/
│   ├── layout.tsx · page.tsx · globals.css · not-found.tsx
│   ├── sitemap.ts · robots.ts
│   ├── blog/page.tsx · blog/[slug]/page.tsx
│   ├── chi-sono/ · community/ · corso-universitario/
│   ├── storytelling-eventi-tango/ · contatti/ (+ actions.ts)
│   ├── privacy/ · cookie-policy/
│   ├── keystatic/[[...params]]/page.tsx
│   └── api/keystatic/[...params]/route.ts
├── content/ posts/ · categories/ · pages/    # DATA LAYER (git-based), .gitkeep
├── components/ ui/ · motion/ · layout/        # vuote allo scaffold
├── lib/ reader.ts · reading-time.ts · seo.ts · brevo.ts
├── scripts/ notify-telegram.ts                # diff git + Anthropic + POST Telegram
├── .github/workflows/telegram-notify.yml      # on: push, paths content/posts/**
├── types/ · public/{fonts,images}/
├── keystatic.config.ts · next.config.ts · postcss.config.mjs · tsconfig.json
├── package.json · .env.example · .gitignore · README.md · PLAN.md
```
> Tutte le `page.tsx` sono **stub minimi** (nessuno stile/UI). **Nessun file per KV o cron.**

### Variabili d'ambiente (`.env.example` — solo placeholder, nessun segreto reale)
- **App (Vercel env):** `BREVO_API_KEY`, `BREVO_NEWSLETTER_LIST_ID`, `CONTACT_TO_EMAIL`,
  `TURNSTILE_SECRET_KEY`, `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `NEXT_PUBLIC_SITE_URL`
- **CI (GitHub Secrets):** `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHANNEL_ID`, `ANTHROPIC_API_KEY`

## 5. Routing / pagine
RSC ovunque; `/blog/[slug]` con `generateStaticParams` (params async); isole client solo
per motion; `/contatti` con Server Action; `/keystatic/**` admin.

## 6. Data layer (Keystatic)
- **`posts`**: `title`(slug), `publishDate`, `status`(draft|published), `category`(→categories),
  `coverImage`(+ `coverAlt` **obbligatorio**), `excerpt`(≤160), `content`(mdx),
  `seo`{metaTitle, metaDescription, ogImage}, `telegram`{**`autoPublish`(bool), `customMessage`(text)**}.
- **`categories`**: `name`(slug), `description`.
- **singletons**: `home`, `manifesto`, `chiSono`, `corso`, `eventi`, `contatti`.
- **`publishDate`**: SOLO data di pubblicazione effettiva (ordinamento + visualizzazione).
  **Nessuno scheduler, nessun cron**; lo scheduling è estensione futura senza rework.
- Lettura in RSC via `lib/reader.ts` (`createReader`); lettura stimata a build; `lib/seo.ts` per Metadata + JSON-LD.

## 7. Contenuti per pagina
Home (hero+manifesto+ultimi 3+community/newsletter+Corso+Eventi+footer) · Blog index
(filtri+ricerca) · Post (H1+lettura+cover+MDX+YouTube lazy+CTA+JSON-LD) · Chi Sono
(pin-scroll+fallback) · Community · Corso · Eventi · Contatti (Server Action → **Brevo
transactional** a `CONTACT_TO_EMAIL` + autorisposta; **anti-spam** Turnstile + honeypot +
rate-limit IP) · Newsletter (form Home/Community → **Brevo** add-contact a
`BREVO_NEWSLETTER_LIST_ID`, **double opt-in**; logica in `lib/brevo.ts`) · Privacy/Cookie.

## 8. Automazione AI → Telegram
- **Trigger**: GitHub Action **`on: push`** con `paths: content/posts/**` (Action, non Deploy Hook).
- **Messaggio**: se `customMessage` valorizzato si usa quello; altrimenti riassunto **3 righe**
  con **`claude-haiku-4-5`** da `title` + `excerpt` + `content`.
- **Idempotenza stateless via git history**: confronto `status` con `git show HEAD~1:<file>`;
  invio **solo** su non-`published` → `published` **e** `autoPublish=true`; `published` →
  `published` non reinvia. Nessun loop di commit, nessun database.
- **Script**: `scripts/notify-telegram.ts` invocato dal workflow.

## 9. Legale / Privacy / Accessibilità
Persona fisica no P.IVA, no e-commerce · privacy + cookie policy (cookieless ⇒ **no banner**) ·
DPA/SCC per Vercel, Mux, Brevo, Telegram, GitHub · **liberatorie foto** · newsletter
**double opt-in** + log consenso + SPF/DKIM/DMARC · **anti-spam Turnstile + honeypot +
rate-limit IP, senza cookie** · **EAA + WCAG AA** (reduced-motion, contrasti, tastiera, alt obbligatori).

## 10. SEO / Performance
JSON-LD `Person`+`BlogPosting` · sitemap/robots/canonical · noindex preview · font self-hosted
+ preload · **budget CWV mobile**: LCP<2.5s, INP<200ms, CLS<0.1; budget JS isole <150KB gz.

## 11. Piano contenuti (Fase 0, prerequisito)
Pagine pilastro (Manifesto, Chi Sono) · **backlog di lancio 8–10 articoli** · calendario a
**cadenza sostenibile** (bisettimanale/mensile) · documento tone of voice.

## 12. Fasi di rilascio
- **Fase 0 — Fondamenta**: brand identity + palette WCAG; produzione pilastri + backlog; dominio/DNS/email; account; documenti legali.
- **Fase 1 — MVP editoriale**: Next.js + Keystatic + Lenis/GSAP; Home, Blog, Chi Sono, Contatti; SEO + analytics cookieless; newsletter Brevo.
- **Fase 2 — Automazione & espansione**: pipeline AI→Telegram; Corso; Eventi; Community.
- **Fase 3 — Community & scaling**: commenti con auth GDPR; landing eventi; archivio video `/video`.

## 13. Decisioni minori aperte (default consigliati)
Analytics esatto (Vercel) · provider commenti Fase 3 · OG image dinamica (`@vercel/og`) ·
sottodominio vs subpath (sottodominio) · Keystatic vs Sanity (Keystatic) · **scheduling
pubblicazione = estensione futura** (campo `publishDate` già presente, nessun rework).

## 14. Stato scaffolding (questa fase)
Inizializzato Next.js 16 + Tailwind v4 + Keystatic con **route stub (no UI)**, struttura §4,
`scripts/notify-telegram.ts`, `.github/workflows/telegram-notify.yml`, `lib/brevo.ts`,
`.env.example`, `.gitkeep`. **Verifica**: build/dev ok; `/keystatic` carica; `tsc --noEmit`
pulito; nessuna UI implementata.
