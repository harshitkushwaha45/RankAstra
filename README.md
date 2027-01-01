# RankAstra – The Aspirant’s Edge

A full-stack, responsive educational platform for **RankAstra – The Aspirant’s Edge**, a personalised UPSC Civil Services (CSE) and State PCS mentorship initiative led by **Dr. Piyush Kumar Maurya**.

---

## Technology Stack

### Frontend (`client/`)
- **React 18** with **TypeScript** and **Vite**
- **Tailwind CSS** (custom institutional design tokens: Deep Navy `#071D3B`, Royal Gold `#C9972B`, Dark Gold `#A87512`, Ivory `#FFFCF5`)
- **React Router** (`react-router-dom`) with route-level code splitting
- **Framer Motion** (`prefers-reduced-motion` aware subtle animations)
- **Lucide React** icons
- **React Hook Form** + **Zod** validation

### Backend (`server/`)
- **Node.js** + **Express.js** + **TypeScript**
- **MongoDB** + **Mongoose** (Models: `Enquiry`, `MentorshipPlan`, `Article`, `StudyResource`, `Testimonial`)
- **Security**: `helmet`, restricted `cors`, `express-rate-limit`, Zod payload validation, honeypot spam protection, duplicate enquiry suppression, centralised error handling

---

## Project Structure

```text
rankastra/
  client/
    public/
      downloads/          # Sample downloadable PDF resources & briefs
      favicon.svg
      robots.txt
      sitemap.xml
    src/
      assets/             # Extracted clean founder portrait (WebP + PNG)
      components/
        common/           # RankAstraLogo, EnquiryForm, EnquiryModal, FloatingWhatsApp
        layout/           # Navbar, Footer, Layout
        sections/         # Hero, WhyChoose, Mentor, Pricing, HowItWorks, Testimonials, FAQ, FinalCTA
        ui/               # SectionHeading, MotionReveal
      data/
        siteConfig.ts     # Centralised brand, founder, contact, pricing, FAQ & nav config
      hooks/
      pages/              # All 12+ routes including ArticleDetailPage & custom 404
      services/
      styles/
      types/
      utils/
      App.tsx
      main.tsx
  server/
    config/               # Environment & MongoDB connection
    controllers/
    middleware/
    models/
    routes/
    utils/                # Idempotent database seeder & seedData
    server.ts
  .env.example
  .gitignore
  package.json
  README.md
```

---

## Windows & VS Code Installation Guide

### Prerequisites
1. **Node.js** (v20 LTS or newer — verified with v24.12.0)
2. **MongoDB Community Server** running locally on port `27017` OR a **MongoDB Atlas** connection string
3. **VS Code** with recommended extensions: ESLint, Tailwind CSS IntelliSense, Prettier

### Step-by-Step Setup (Windows PowerShell in VS Code Terminal)
1. Open the `RankAstra` folder in VS Code (`File -> Open Folder...`).
2. Copy `.env.example` to `.env` in the project root:
   ```powershell
   Copy-Item .env.example .env
   ```
3. Review `.env` and set `MONGODB_URI` (local default `mongodb://127.0.0.1:27017/rankastra` or your MongoDB Atlas URI).
4. Install all dependencies across root, server, and client:
   ```powershell
   npm run install:all
   npm install
   ```
5. Seed initial Mentorship Plans and Development Sample Current Affairs / Study Resources:
   ```powershell
   npm run seed
   ```

---

## Local Development Commands

Run both the Express API (`http://localhost:5000`) and Vite frontend (`http://localhost:5173`) concurrently:

```powershell
npm run dev
```

Or run them individually in separate VS Code terminals:

```powershell
# Backend API
npm run dev:server

# Frontend Vite Dev Server (proxies /api to localhost:5000)
npm run dev:client
```

Verify TypeScript types across both packages:

```powershell
npm run typecheck
```

---

## Production Build & Local Production Run

Build both `server/` (`dist/`) and `client/` (`dist/`):

```powershell
npm run build
```

To run the production Express API server locally (after building):

```powershell
npm run start
```

---

## Deployment Instructions

### 1. MongoDB Atlas Setup
1. Create a cluster in [MongoDB Atlas](https://www.mongodb.com/atlas).
2. Create a database user with read/write access and copy your SRV connection string (`mongodb+srv://...`).
3. Configure Network Access allowlists (or Render outbound IPs) appropriately.

### 2. Backend Deployment on Render
1. Create a new **Web Service** on Render pointing to your repository.
2. Set **Root Directory** to `server`.
3. **Build Command**: `npm install && npm run build`
4. **Start Command**: `npm run start`
5. Set Environment Variables on Render:
   - `NODE_ENV=production`
   - `PORT=5000` (or Render's injected `PORT`)
   - `MONGODB_URI=<your-mongodb-atlas-uri>`
   - `CLIENT_ORIGIN=https://your-vercel-domain.com`
   - `AUTO_SEED_DB=true` (can be turned `false` after initial seed)
   - `RATE_LIMIT_WINDOW_MS=900000`
   - `RATE_LIMIT_MAX_REQUESTS=200`
   - `ENQUIRY_RATE_LIMIT_MAX=10`

### 3. Frontend Deployment on Vercel
1. Import the repository in Vercel.
2. Set **Root Directory** to `client`.
3. **Framework Preset**: `Vite`
4. **Build Command**: `npm run build`
5. **Output Directory**: `dist`
6. Add `client/vercel.json` (or configure rewrites in Vercel) so React Router client routes rewrite cleanly to `/index.html`:
   ```json
   {
     "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
   }
   ```
7. Set Vercel Environment Variables:
   - `VITE_API_BASE_URL=https://your-render-backend.onrender.com/api`
   - `VITE_SITE_URL=https://your-production-domain.com`
   - Optional contact/social variables (`VITE_CONTACT_EMAIL`, `VITE_CONTACT_PHONE`, `VITE_WHATSAPP_NUMBER`, `VITE_SOCIAL_*`)

---

## Where to Edit Content, Links, Contacts & Assets

- **PYQ Links, Verification Flags & Store Catalogue (`Books`, `Tests`, `PYQ Practice`)**:
  [client/src/data/catalogueConfig.ts](client/src/data/catalogueConfig.ts)
  - Update `PYQ_EXTERNAL_LINKS.freeSampleUrl`, `PYQ_EXTERNAL_LINKS.fullAccessRegistrationUrl`, and `freeSampleVerified` / `fullAccessVerified` once external signed-out destinations are confirmed.
  - Add verified printed books, e-books, individual tests, or test series to `STORE_PRODUCTS`.
- **Brand Details, Navigation, Mentorship Plans, FAQs & Public Contacts**:
  [client/src/data/siteConfig.ts](client/src/data/siteConfig.ts) and root `.env` (`VITE_CONTACT_EMAIL`, `VITE_CONTACT_PHONE`, `VITE_WHATSAPP_NUMBER`, `VITE_SOCIAL_*`)
- **Founder Portrait**:
  Replace `client/src/assets/founder-portrait.webp` and `client/src/assets/founder-portrait.png` (currently `960 × 980` cropped from the owner-supplied original photograph).

---

## Remaining Inputs & Requirements for Automated Sales & Fulfilment

1. **External PYQ Practice & ₹99 Registration Confirmation**:
   - Both Claude artifact links (`https://claude.ai/code/artifact/fb3353f8-2782-4282-9d13-7418b1c7df89` and `https://claude.ai/artifact/PPpWnbSYvmUJKGLHyuiK1L#q1997-83`) could not pass automated signed-out verification due to Cloudflare anti-bot verification and artifact network checks. Confirm both links in a regular signed-out browser (specifically verifying `#q1997-83` shows a registration gate rather than exposing paid questions) and flip `freeSampleVerified` / `fullAccessVerified` in `client/src/data/catalogueConfig.ts` (or supply a native question bank dataset + source export).
2. **Store Catalogue Items**:
   - Supply verified titles, prices, cover art, formats, stock/availability, delivery notes, and approved checkout URLs for Books and Tests.
3. **Automated Checkout & Fulfilment**:
   - Merchant payment gateway account (e.g., Razorpay/Cashfree) with server-side order creation and webhook signature verification.
   - Automated digital access provisioning / user authentication for paid question banks, e-books, and test portals.
   - Shipping/courier workflow and tax/GST invoicing details for physical printed books.
4. **Official Social Media Channels & Content**:
   - Supply `VITE_SOCIAL_*` URLs in `.env`, replace clearly labelled `Development Sample` articles/PDFs, and add genuine verified student testimonials to MongoDB when ready.
5. **Final Legal Entity Review**:
   - Keep `VITE_PAYMENTS_ENABLED=false` until formal entity registration, GST details, and merchant policies are finalised.
