# Shiv Katha Sangrah

A serene multi-language web sanctuary featuring all **20 sacred Kathas of Lord Shiva** with peaceful **Aunty narration**, ambient Tanpura & Temple Bells, **free access to Kathas 1–5**, and **₹11 per-account GPay UPI QR unlock** with **manual owner verification (Accept / Reject)** for Kathas 6–20.

## Vercel Environment Variables
Add these in **Vercel Project Settings → Environment Variables** before deploying:

```env
DATABASE_URL=postgresql://USER:PASS@HOST/DBNAME?sslmode=require
ADMIN_EMAIL=dharam.mehra@shivkatha.local
ADMIN_PASSWORD=YourStrongPassword11
SESSION_SECRET=<32-byte-random-hex>
```
> **Database Note:** When `DATABASE_URL` is provided (e.g., free Neon or Supabase Postgres), accounts and ₹11 unlocks persist permanently across all Vercel serverless invocations (table `sk_state` auto-creates on first request). Locally without `DATABASE_URL`, data persists to `data/store.json`.

## Owner Manual Verification (`/admin`)
1. Users sign up or sign in to receive their unique per-account ₹11 GPay QR (`Ref: SK...`) and submit their 12-digit UTR / confirmation message.
2. Owner logs in at `/admin`, checks the ₹11 payment in their GPay app, and clicks **Accept & Unlock** (or **Reject**).

## Local Development & Verification
```powershell
npm install
npm run typecheck
npm run lint
npm run build
npm run start -- -p 3005
```
