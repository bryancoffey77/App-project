# B·P Command

Bryan Patrick's personal life operating system. A fully offline-capable PWA installable on iPhone and desktop.

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Configure API key:
   ```bash
   cp .env.example .env
   # Edit .env and add your Anthropic API key
   ```

3. Run locally:
   ```bash
   npm run dev
   ```

4. Build for production:
   ```bash
   npm run build
   ```

5. Preview production build locally:
   ```bash
   npm run preview
   ```

## Deploy

**Vercel:**
```bash
npx vercel --prod
```

**Netlify:**
```bash
npx netlify deploy --prod --dir=dist
```

Or connect the repo in the Vercel/Netlify dashboard — both detect Vite automatically. Set `VITE_ANTHROPIC_API_KEY` in environment variables in the dashboard.

## Install as PWA

**iPhone (iOS):**
1. Open in Safari
2. Tap the Share button (box with arrow)
3. Tap "Add to Home Screen"
4. Tap "Add"

**Mac / Windows (Chrome or Edge):**
1. Open in Chrome or Edge
2. Look for the install button in the address bar (computer icon with +), or open the three-dot menu → "Install B·P Command"
3. Click "Install"

The app works fully offline after first load.

## Stack

- React + Vite
- TailwindCSS
- Workbox (via vite-plugin-pwa) for service worker
- Anthropic Claude API (claude-sonnet-4-20250514)
- localStorage for all data persistence

## Data

All data is stored locally in `localStorage`. Nothing is sent to any server except the Claude API calls (Overseer chat + daily wisdom).

Keys: `bp_goals`, `bp_todos`, `bp_health`, `bp_gym`, `bp_brand`, `bp_chat`, `bp_quote`
