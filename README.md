# ZeroBite — Smart Surplus Food Redistribution

> **HH305 Hackathon Project** · Save Food. Feed People. Reduce Waste.

ZeroBite is a full-stack web platform that connects food donors (restaurants, hotels, caterers) with verified NGOs and volunteers in real-time — ensuring surplus food reaches people who need it before it goes to waste.

---

## 🚀 Live Demo

Deploy to Vercel with one click, or run locally following the steps below.

---

## ✨ Features

| Feature | Details |
|---------|---------|
| **4 User Roles** | Admin, Donor, NGO, Volunteer — each with a dedicated dashboard |
| **AI Food Analysis** | Google Gemini Vision auto-detects category, freshness, allergens and fills the listing form |
| **Real-time Notifications** | Pusher pushes new listing alerts to NGOs and claim alerts to donors instantly |
| **Pickup Management** | Volunteer accepts → OTP verify → mark picked up → mark delivered |
| **Gamification** | XP, levels, points, 8 badge types, leaderboard |
| **Environmental Impact** | CO₂ saved, water saved, trees equivalent, meals redistributed |
| **Campus Events** | Admin creates events; organizers get post-event surplus reminder email |
| **Image Upload** | Cloudinary with auto-resize/optimisation |
| **Email Verification** | Nodemailer sends verification and password-reset emails |
| **Search & Filter** | Veg/non-veg, category, city, AI freshness score |
| **Framer Motion** | Page transitions, staggered card animations, form success states |

---

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 16 (App Router, Turbopack) |
| Language | TypeScript |
| Styling | Tailwind CSS v4 |
| Database | MongoDB Atlas + Mongoose |
| Auth | NextAuth v5 (credentials + Google OAuth) |
| AI | Google Gemini 1.5 Flash (Vision) |
| Real-time | Pusher |
| Images | Cloudinary |
| Email | Nodemailer (SMTP / Gmail App Password) |
| Animations | Framer Motion v12 |
| Charts | Recharts |
| Forms | React Hook Form + Zod |
| Deployment | Vercel |

---

## 📁 Project Structure

```
zerobite-app/
├── app/
│   ├── (auth)/          # login, register, forgot/reset password, verify email
│   ├── dashboard/
│   │   └── (dashboard)/ # donor, ngo, volunteer, admin, search, impact, events
│   ├── api/             # all API routes
│   ├── terms/           # legal pages
│   ├── privacy/
│   └── contact/
├── components/
│   ├── dashboard/       # StatCard, DashboardNav, NotificationBell, etc.
│   ├── landing/         # Hero, Features, HowItWorks, ImpactStats, etc.
│   ├── layout/          # Navbar, Footer, SessionProvider
│   └── ui/              # Button, Input, FormField, ImageUpload, AIFreshnessCard, etc.
├── hooks/               # useFoodAI, useNotifications
├── lib/                 # auth, db, gemini, mailer, pusher, impact, rewards
├── models/              # User, Listing, Pickup, Event, Reward, PasswordReset
└── types/               # next-auth.d.ts
```

---

## ⚙️ Setup

### 1. Clone & install

```bash
git clone https://github.com/your-username/zerobite-app.git
cd zerobite-app
npm install
```

### 2. Environment variables

Create `.env.local` in the project root:

```env
# MongoDB Atlas
MONGODB_URI=mongodb+srv://<user>:<password>@cluster0.xxxxx.mongodb.net/zerobite?retryWrites=true&w=majority

# NextAuth
AUTH_SECRET=<generate with: openssl rand -base64 32>
AUTH_URL=http://localhost:3000

# Google OAuth (optional)
AUTH_GOOGLE_ID=
AUTH_GOOGLE_SECRET=

# Cloudinary (image upload)
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=

# Pusher (real-time notifications)
PUSHER_APP_ID=
PUSHER_KEY=
PUSHER_SECRET=
PUSHER_CLUSTER=ap2
NEXT_PUBLIC_PUSHER_KEY=
NEXT_PUBLIC_PUSHER_CLUSTER=ap2

# Google Gemini AI
GEMINI_API_KEY=

# Nodemailer SMTP (Gmail App Password recommended)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your@gmail.com
SMTP_PASS=your-app-password
SMTP_FROM="ZeroBite" <noreply@zerobite.app>

# Cron secret (protect cron endpoints)
CRON_SECRET=<random string>

# App URL
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

> **MongoDB password tip:** Percent-encode special characters — `@` → `%40`, `#` → `%23`

### 3. Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## 👤 User Roles

| Role | Default Redirect | Key Capabilities |
|------|-----------------|-----------------|
| **Donor** | `/dashboard/donor` | Post listings, AI analysis, image upload, edit/delete |
| **NGO** | `/dashboard/ngo` | Browse & claim food, track pickups, search |
| **Volunteer** | `/dashboard/volunteer` | Accept pickups, OTP verify, badges, leaderboard |
| **Admin** | `/dashboard/admin` | All data, analytics, user management, events |

---

## 🔑 Key API Routes

| Method | Route | Description |
|--------|-------|-------------|
| `POST` | `/api/auth/register` | Register + send verification email |
| `POST` | `/api/auth/verify-email` | Resend verification |
| `GET`  | `/api/auth/verify-email?token=` | Verify token |
| `POST` | `/api/auth/forgot-password` | Send reset email |
| `POST` | `/api/auth/reset-password` | Reset with token |
| `GET/POST` | `/api/listings` | List/create food listings |
| `GET/PATCH/DELETE` | `/api/listings/[id]` | Single listing CRUD |
| `POST/GET` | `/api/requests` | NGO claims + mark complete |
| `POST/GET` | `/api/pickups` | Volunteer pickup management |
| `PATCH` | `/api/pickups/[id]` | Verify OTP, mark picked up/delivered |
| `POST` | `/api/upload` | Cloudinary image upload |
| `POST` | `/api/ai/analyze-food` | Gemini Vision food analysis |
| `GET`  | `/api/stats` | Public platform stats (cached 60s) |
| `GET`  | `/api/impact` | Environmental impact stats |
| `GET`  | `/api/leaderboard` | Top contributors |
| `GET/POST` | `/api/events` | Campus events |
| `PATCH/DELETE` | `/api/events/[id]` | Admin edit/delete event |
| `GET`  | `/api/cron/expire` | Mark expired listings |
| `GET`  | `/api/cron/events` | Post-event surplus reminders |

---

## 🚀 Deployment (Vercel)

1. Push to GitHub
2. Import repo on [vercel.com](https://vercel.com)
3. Add all environment variables in Vercel dashboard
4. Set `AUTH_URL` to your production URL
5. In MongoDB Atlas → Network Access → allow `0.0.0.0/0` (or Vercel IP ranges)
6. Deploy — cron jobs run automatically via `vercel.json`

```json
{
  "crons": [
    { "path": "/api/cron/expire", "schedule": "*/30 * * * *" },
    { "path": "/api/cron/events", "schedule": "*/15 * * * *" }
  ]
}
```

---

## 📊 Environmental Impact Methodology

| Metric | Calculation |
|--------|------------|
| Meals saved | `completedDonations × 15` |
| Food saved (kg) | `meals × 0.4 kg/meal` |
| CO₂ prevented | `foodKg × 2.5 kg CO₂e/kg` (FAO) |
| Water saved | `foodKg × 1,000 L/kg` |
| Trees equivalent | `co2Kg ÷ 20 kg/tree/year` |

---

## 🏆 Gamification

| Action | Points | XP |
|--------|--------|-----|
| Post a listing (donation) | 50 | 75 |
| Accept a pickup | 30 | 45 |
| Complete a delivery | 20 | 30 |
| Daily streak | 10 | 15 |

**Levels:** 1–10 based on cumulative XP (100 XP for L2, 300 for L3, 600 for L4…)

---

## 📄 License

Built for the **HH305 Smart Surplus Food Redistribution** hackathon.  
Made with 💚 to fight food waste.
