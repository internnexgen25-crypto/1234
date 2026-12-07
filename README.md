# Shiv Katha Sangrah

A focused, serene multi-language web app featuring all **20 sacred Kathas of Lord Shiva** with peaceful **Aunty narration**, ambient Tanpura & Temple Bells, **free access to Kathas 1–5**, and **₹11 per-account GPay UPI QR unlock** for Kathas 6–20.

## Key Features
- **20 Sacred Kathas in 6 Languages**: English, हिन्दी, मराठी, ગુજરાતી, বাংলা, and தமிழ்.
- **Kathas 1–5 Free, Kathas 6–20 Locked (₹11)**:
  - Locked chapters (6–20) display their title and summary, while story text and Aunty narration stay strictly gated on the server (`/api/katha/[id]`) until unlocked.
- **Per-Account Personal GPay UPI QR (`/account`)**:
  - Users create an account or sign in to get a unique QR reference code (`SK...`) embedded into `upi://pay?pa=dharam.mehra4-1@okhdfcbank&pn=dharam%20mehra&am=11.00&cu=INR&tr=<ref>&tn=ShivKatha%20<ref>&aid=uGICAgIDdyZqfVg`.
  - Users submit their 12-digit UPI Ref / UTR or paste their GPay/Bank confirmation message.
- **Owner GPay SMS Verification Console (`/admin`)**:
  - Owner signs in to verify payments by pasting received GPay / bank SMS credit messages (auto-matching 12-digit UTRs or `SK...` reference codes) or approving manually.
  - Default owner login (override via `.env.local` `ADMIN_EMAIL` / `ADMIN_PASSWORD`):
    - Email: `dharam.mehra@shivkatha.local`
    - Password: `ShivAdmin@11`

## Run
```powershell
npm install
npm run typecheck
npm run lint
npm run build
npm run start -- -p 3005
```
