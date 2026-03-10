# ✦ FabrIQ – The Style That Feels Like You

A premium AI-powered fashion technology mobile application built with React + TypeScript + Vite.

---

## 🧠 What It Is

FabrIQ is an intelligent styling assistant that helps users:
- Discover personalized fabric color combinations based on skin tone
- Scan fabrics with their camera to extract dominant colors and generate palettes
- Visualize outfits on themselves using AI (Google Gemini)
- Connect Bluetooth fabric color scanners to detect real-time colors
- Build and manage a digital wardrobe with AI outfit suggestions

---

## 🚀 Quick Start

### 1. Clone and Install
```bash
git clone <your-repo-url> fabriq
cd fabriq
npm install
```

### 2. Configure Environment
```bash
cp .env.example .env
```

Edit `.env` with your API keys:
```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
VITE_GOOGLE_API_KEY=your_google_gemini_api_key
```

> **Note:** The app works without API keys in demo mode. All AI features have fallback demo data.

### 3. Run
```bash
npm run dev
```

Open http://localhost:5173 in your browser.

---

## 🤖 AI Features (Google Gemini)

FabrIQ uses **Google Gemini 1.5 Flash** for:
- Fabric color extraction from photos
- Palette generation
- AI outfit preview descriptions
- Bluetooth color to palette conversion
- AI outfit suggestions from wardrobe

### Get a Gemini API Key
1. Go to [Google AI Studio](https://aistudio.google.com)
2. Sign in with your Google account
3. Create an API key
4. Add it to your `.env` as `VITE_GOOGLE_API_KEY`

> Gemini API has a generous free tier for personal projects.

---

## 🗄️ Supabase Setup (Optional - for cloud storage)

By default, FabrIQ stores data locally in `localStorage`. To enable cloud storage:

### 1. Create Project
Go to [supabase.com](https://supabase.com) → New Project

### 2. Create Storage Bucket
Storage → Create bucket → Name it `clothing-images` → Make it public

### 3. Create Tables
Run in SQL Editor:

```sql
create table if not exists wardrobe_items (
  id text primary key,
  user_id text,
  category text,
  image_url text not null,
  dominant_colors text[],
  fabric_type text,
  created_at timestamp with time zone default now()
);

create table if not exists color_palettes (
  id text primary key,
  user_id text,
  name text,
  colors text[],
  source text,
  saved boolean default false,
  created_at timestamp with time zone default now()
);

alter table wardrobe_items enable row level security;
alter table color_palettes enable row level security;

create policy "anon read wardrobe" on wardrobe_items for select using (true);
create policy "anon insert wardrobe" on wardrobe_items for insert with check (true);
create policy "anon read palettes" on color_palettes for select using (true);
create policy "anon insert palettes" on color_palettes for insert with check (true);
```

---

## 📱 Pages & Features

| Page | Description |
|------|-------------|
| **Onboarding** | Beautiful splash screen with FabrIQ branding |
| **Setup** | 3-step profile: nickname → gender → skin tone with avatar preview |
| **My Colors** | AI-generated color palettes based on skin tone, save/favorite system |
| **AI Outfit Preview** | Upload body + clothing photos → Gemini AI describes the outfit |
| **Camera Scanner** | Upload/photograph fabric → AI extracts colors & generates palette |
| **Bluetooth Scanner** | Connect BT color scanner device or enter hex manually → AI palette |
| **Wardrobe** | Upload & categorize clothing → AI outfit suggestion generator |
| **Settings** | Edit profile, skin tone, clear data, toggle dark mode |

---

## 🎨 Design System

FabrIQ uses a luxury fashion-tech aesthetic:
- **Typography**: Cormorant Garamond (display) + DM Sans (body)
- **Colors**: Deep dark backgrounds, gold accents (`#c9a96e`), rose, sage, lavender
- **UI**: Glassmorphism cards, soft gradients, ambient orbs, noise texture
- **Mobile-first**: Designed for 390px screen, touch-optimized

---

## 📦 Tech Stack

- **React 18** + **TypeScript** + **Vite**
- **Google Gemini 1.5 Flash** – AI analysis & generation
- **Supabase** – Optional cloud storage
- **Lucide React** – Icons
- **Web Bluetooth API** – For hardware fabric scanner support
- **localStorage** – Default local persistence

---

## 📱 Converting to Android APK

This project is structured for easy mobile conversion:

### Using Capacitor
```bash
npm install @capacitor/core @capacitor/cli @capacitor/android
npm run build
npx cap init FabrIQ com.fabriq.app
npx cap add android
npx cap sync
npx cap open android
```

Then build APK in Android Studio: Build → Generate Signed APK

### Required Permissions (AndroidManifest.xml)
```xml
<uses-permission android:name="android.permission.CAMERA" />
<uses-permission android:name="android.permission.BLUETOOTH" />
<uses-permission android:name="android.permission.BLUETOOTH_CONNECT" />
<uses-permission android:name="android.permission.INTERNET" />
```

---

## 🧩 Project Structure

```
src/
├── pages/
│   ├── Onboarding.tsx    # Splash + 3-step profile setup
│   ├── Colors.tsx        # My Colors with AI palettes
│   ├── Outfit.tsx        # AI Outfit Preview / Virtual fitting room
│   ├── Scanner.tsx       # Camera fabric scanner
│   ├── Bluetooth.tsx     # Bluetooth color scanner
│   ├── Wardrobe.tsx      # Wardrobe library + AI outfit ideas
│   └── Settings.tsx      # Profile & app settings
├── components/
│   └── BottomNav.tsx     # Bottom navigation bar
├── hooks/
│   └── useAppStore.ts    # Global state (localStorage)
├── lib/
│   ├── gemini.ts         # Google Gemini AI integration
│   └── supabase.ts       # Supabase client
├── types/
│   └── index.ts          # TypeScript types & constants
└── index.css             # Global design system CSS
```

---

## 🎬 Made with AI
FabrIQ is designed as a premium fashion-tech experience.

*"The Style That Feels Like You."*
