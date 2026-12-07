# Shiv Katha Sangrah (InfinityFree Ready: Static Next.js + PHP + MySQL)

A serene multi-language web app featuring all **20 sacred Kathas of Lord Shiva** with peaceful **Aunty narration**, ambient Tanpura & Temple Bells, **free access to Kathas 1–5**, and **₹11 per-account GPay UPI QR unlock** for Kathas 6–20 — built as a **Static Frontend + PHP 8 & MySQL Backend** ready for **InfinityFree** (`htdocs/`).

## Key Features
- **20 Sacred Kathas in 6 Languages**: English, हिन्दी, मराठी, ગુજરાતી, বাংলা, and தமிழ்.
- **Kathas 1–5 Free, Kathas 6–20 Server-Gated (`₹11`)**:
  - Story JSONs live in `api/data/` (blocked from direct HTTP reads via `api/data/.htaccess`).
  - `api/katha.php` strictly verifies MySQL session unlock status before returning Kathas 6–20.
- **Per-Account Personal GPay UPI QR (`/account` & `/pay/?ref=SK...`)**:
  - Each user gets a unique `SK...` reference code embedded into `upi://pay?pa=dharam.mehra4-1@okhdfcbank&pn=dharam%20mehra&am=11.00&cu=INR&tr=<ref>&tn=ShivKatha%20<ref>&aid=uGICAgIDdyZqfVg`.
- **Automated GPay SMS Webhook (`api/webhook-gpay-sms.php`) + Owner Console (`/admin`)**:
  - Forward incoming HDFC / GPay credit SMS from Android (MacroDroid / SMS Forwarder) to automatically unlock accounts in real time, or verify manually on `/admin`.

---

## Build & Deploy to InfinityFree

1. **Build the `infinityfree-htdocs/` bundle locally:**
   ```powershell
   npm install
   npm run typecheck
   npm run lint
   npm run build
   ```
   This exports the static site + `api/` PHP backend + `.htaccess` + `.env.example` into **`infinityfree-htdocs/`**.

2. **Create a MySQL Database in InfinityFree:**
   - Log in to **https://dash.infinityfree.com/** → open **Control Panel** → **MySQL Databases**.
   - Create a database (e.g. `if0_XXXXXXXX_shivkatha`) and note your **MySQL Hostname** (`sqlXXX.infinityfree.com`), **Database Name**, **Username**, and **Password**.

3. **Upload to InfinityFree `htdocs/`:**
   - Upload **all files and folders inside `infinityfree-htdocs/`** directly into your site's `htdocs/` directory via InfinityFree File Manager or FileZilla FTP.
   - *(Note: make sure `.htaccess` files inside `htdocs/`, `htdocs/api/`, `htdocs/api/data/`, and `htdocs/api/lib/` are uploaded.)*

4. **Configure `.env` (or `api/config.php`):**
   - In `htdocs/`, rename `.env.example` to `.env` (protected from HTTP reads by `.htaccess`) and fill in your InfinityFree MySQL credentials:
     ```ini
     DB_HOST=sqlXXX.infinityfree.com
     DB_NAME=if0_XXXXXXXX_shivkatha
     DB_USER=if0_XXXXXXXX
     DB_PASS=YOUR_VPANEL_PASSWORD
     DB_PORT=3306
     ADMIN_EMAIL=dharam.mehra@shivkatha.local
     ADMIN_PASSWORD=YourStrongPassword123
     ```
   - Alternatively, edit `htdocs/api/config.php` directly.
   - Tables (`users`, `payments`, `app_settings`) and the owner admin account are created automatically on the first request (or import `htdocs/api/schema.sql` in phpMyAdmin).

5. **Open Your Site & Verify Admin:**
   - Visit `https://your-site.infinityfreeapp.com/`
   - Visit `https://your-site.infinityfreeapp.com/admin/` to sign in as owner and copy your Android SMS Forwarder webhook credentials.
