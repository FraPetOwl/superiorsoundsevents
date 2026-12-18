# Superior Sounds Events — Rental Catalog & Quote Platform

Live Deployment: **[superiorsoundsevents.pages.dev](https://superiorsoundsevents.pages.dev/)**

A full-stack web application built for **Superior Sounds Events** (Poughkeepsie / Hudson Valley, NY) to turn manual phone and email rental inquiries into instant, itemized multi-day equipment estimates.

---

## Architecture & Engineering Highlights

- **Interactive 47-Item Rental Catalog & Multi-Day Pricing (`src/context/QuoteContext.jsx`):**
  - Filterable across 9 equipment categories (`Audio`, `Lighting`, `DJ Gear`, `Soundboards`, `Microphones`, `Truss`, `Visuals`, `Add-Ons`, `Accessories`) with event-type presets and live search.
  - Persistent `localStorage` Quote Bag with automatic rental duration math and forgiving date/phone input sanitization.
- **Serverless Quote & Contact Relay (`functions/api/quote.js`):**
  - Cloudflare Pages Function (`POST /api/quote`) that builds escaped HTML and plain-text quote emails with matching reference IDs (`SS-YYMMDD-XXXX`) and `reply_to` client headers via the **Resend REST API**.
  - Reports honest delivery state back to the client and automatically exposes **1-tap SMS (`sms:`)**, **`mailto:`**, and **clipboard copy** fallbacks when unconfigured or offline.
- **Zero-Dependency Vector PDF Estimates (`src/utils/printQuote.js`):**
  - Generates print-ready, itemized rental estimates with client metadata, fulfillment choice, and rental terms using native browser print styling without shipping heavy client-side PDF libraries.
- **3-Tier Gear Specialist Assistant (`src/components/ChatDrawer.jsx`, `src/services/chatService.js`):**
  - Supports **Tier 1:** Groq Cloud LLM (`llama-3.3-70b-versatile`), **Tier 2:** custom FastAPI endpoint, and **Tier 3:** deterministic client-side keyword/policy matcher over all 47 inventory items with direct **Add to Quote** sync.
- **Self-Contained Static Assets & SEO:**
  - All 47 product photos and 12 event gallery images are hosted locally under `public/images/`, paired with `LocalBusiness` JSON-LD structured data, OpenGraph tags, `robots.txt`, and `sitemap.xml`.

---

## Project Structure

```text
├── functions/
│   └── api/
│       └── quote.js          # Cloudflare Pages Function (Resend email relay)
├── public/
│   ├── images/               # Local product & gallery photography
│   ├── robots.txt
│   └── sitemap.xml
├── src/
│   ├── components/           # Header, Footer, QuoteDrawer, ChatDrawer, ProductCard, Modal
│   ├── constants/
│   │   └── business.js       # Centralized contact info & SMS/mailto builders
│   ├── context/
│   │   └── QuoteContext.jsx  # Persistent quote bag & multi-day pricing state
│   ├── data/                 # 47-item inventory, services, gallery, testimonials, affiliations
│   ├── pages/                # 8 application views
│   ├── services/
│   │   └── chatService.js    # 3-tier Gear Specialist engine
│   └── utils/
│       ├── printQuote.js     # Branded printable / PDF estimate generator
│       └── quoteHelpers.js   # Quote IDs, phone formatting, and /api/quote client
├── .env.example
└── wrangler.jsonc
```

---

## Local Development

**Requirements:** Node.js `20+`

```bash
# Install dependencies
npm install

# Start Vite dev server
npm run dev

# Build production bundle (outputs to dist/)
npm run build

# Run locally with Cloudflare Pages Functions (/api/quote)
npx wrangler pages dev dist
```

### Environment Variables

See [`.env.example`](.env.example) for optional environment configuration. All sensitive keys belong in **Cloudflare Pages → Settings → Variables and Secrets** (or a local git-ignored `.dev.vars` file), never committed to Git:

| Variable | Scope | Purpose |
|---|---|---|
| `RESEND_API_KEY` | Server (`functions/api/quote.js`) | Enables automated quote & contact emails via Resend |
| `QUOTE_TO_EMAIL` | Server (`functions/api/quote.js`) | Destination inbox for incoming leads (defaults to `info@superiorsoundsevents.com`) |
| `QUOTE_FROM_EMAIL` | Server (`functions/api/quote.js`) | Custom verified sender address once domain DNS is verified |
| `VITE_GROQ_API_KEY` | Client (optional) | Enables Tier 1 LLM responses in the Gear Specialist drawer |
| `VITE_CHATBOT_API_URL` | Client (optional) | Enables Tier 2 FastAPI backend endpoint |

---

## Tech Stack

- **Frontend:** React 18, Vite 5, Tailwind CSS 3, Lucide Icons
- **Backend / Edge:** Cloudflare Pages + Cloudflare Pages Functions
- **Email Delivery:** Resend API

---

## Author

**Peter Fraser** — [github.com/frapetowl](https://github.com/frapetowl)
