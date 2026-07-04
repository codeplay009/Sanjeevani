# Sanjeevani — Doctor Appointment Website

React + Vite site for clinic availability, home visit requests (via Resend email), and a Firebase admin panel for the doctor.

## Features

- **Clinic hours (F1):** Public read-only calendar of doctor-set availability
- **Home visit (F2):** Form sends patient details (including phone) to the doctor's email via Resend
- **WhatsApp:** Floating button and nav link to chat with the doctor
- **Admin:** Password-protected slot management at `/admin`

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Firebase

1. Create a project at [Firebase Console](https://console.firebase.google.com/)
2. Enable **Authentication** (Email/Password) and create the doctor account manually (no public signup)
3. Enable **Firestore** and deploy rules from [`firestore.rules`](firestore.rules)
4. Copy `.env.example` to `.env` and fill in Firebase keys

### 3. Resend (home visit emails)

1. Create an account at [Resend](https://resend.com/)
2. Add `RESEND_API_KEY`, `DOCTOR_EMAIL`, and optionally `RESEND_FROM_EMAIL` in Vercel env vars
3. For local email testing, run `npx vercel dev` (uses the `/api/home-visit` serverless function)

### 4. Site config

Edit [`src/config/site.js`](src/config/site.js) with the doctor's name, clinic address, phone, and WhatsApp number.

### 5. Run locally

```bash
npm run dev          # frontend only (form submit needs vercel dev or deploy)
npx vercel dev       # frontend + API route
```

### 6. Deploy to Vercel

1. Push to GitHub and import in [Vercel](https://vercel.com/)
2. Set environment variables (Firebase `VITE_*` keys + Resend secrets)
3. Deploy — SPA routing is configured in [`vercel.json`](vercel.json)

## Project structure

```
src/
  pages/           Home, Availability, HomeVisit, Admin
  components/      Layout, SlotCalendar, HomeVisitForm, WhatsAppFab, AdminSlotEditor
  lib/             firebase, availability, api, dates
  config/          site.js
api/
  home-visit.js    Vercel serverless — Resend email
```

## Firestore data model

Collection: `availability/{YYYY-MM-DD}`

```js
{
  date: "2026-06-22",
  periods: [{ start: "09:00", end: "13:00" }],
  note: "",
  isClosed: false
}
```
