import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const outDir = path.join(root, "out");
const phpApiDir = path.join(root, "php-api");
const destDir = path.join(root, "infinityfree-htdocs");

if (!fs.existsSync(outDir)) {
  throw new Error("Missing out/ directory. Run `npm run build` first.");
}

fs.rmSync(destDir, { recursive: true, force: true });
fs.cpSync(outDir, destDir, { recursive: true });
fs.cpSync(phpApiDir, path.join(destDir, "api"), { recursive: true });

const envExample = path.join(root, ".env.example");
if (fs.existsSync(envExample)) {
  fs.copyFileSync(envExample, path.join(destDir, ".env.example"));
}

const requiredFiles = [
  "index.html",
  ".htaccess",
  ".env.example",
  "account/index.html",
  "admin/index.html",
  "pay/index.html",
  "katha/1/index.html",
  "katha/6/index.html",
  "katha/20/index.html",
  "api/config.php",
  "api/schema.sql",
  "api/auth-me.php",
  "api/auth-login.php",
  "api/auth-register.php",
  "api/chapters.php",
  "api/katha.php",
  "api/payments-submit.php",
  "api/admin-payments.php",
  "api/admin-webhook-info.php",
  "api/pay.php",
  "api/webhook-gpay-sms.php",
  "api/data/.htaccess",
  "api/data/chapters-en.json",
  "api/data/chapters-hi.json",
  "api/data/chapters-mr.json",
  "api/data/chapters-gu.json",
  "api/data/chapters-bn.json",
  "api/data/chapters-ta.json",
];

for (const rel of requiredFiles) {
  const full = path.join(destDir, rel);
  if (!fs.existsSync(full)) {
    throw new Error(`Missing required InfinityFree bundle file: ${rel}`);
  }
}

console.log(`InfinityFree htdocs bundle ready at: ${destDir}`);
console.log(`Verified ${requiredFiles.length} core static + PHP + MySQL files.`);
