# Shiv Katha Sangrah (Vercel Ready)

A serene multi-language web sanctuary featuring all **20 sacred Kathas of Lord Shiva** with peaceful **Aunty narration**, ambient Tanpura & Temple Bells, **free access to Kathas 1–5**, and **₹11 per-account GPay UPI QR unlock** for Kathas 6–20.

## Vercel Environment Variables
Add these in **Vercel Project Settings → Environment Variables** before deploying:

```env
DATABASE_URL=postgresql://USER:PASS@HOST/DBNAME?sslmode=require
ADMIN_EMAIL=dharam.mehra@shivkatha.local
ADMIN_PASSWORD=YourStrongPassword11
SESSION_SECRET=<32-byte-random-hex>
WEBHOOK_SECRET=<20-byte-random-hex>
```
> **Database Note:** When `DATABASE_URL` is provided (e.g., free Neon or Supabase Postgres), accounts, ₹11 unlocks, and webhook secrets persist permanently across all Vercel serverless invocations (tables auto-create on first request). Locally without `DATABASE_URL`, data persists to `data/store.json`.

## Local Development & Verification
```powershell
npm install
npm run typecheck
npm run lint
npm run build
npm run start -- -p 3005
```
