import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const pub = path.join(root, "public");

const requiredMedia = [
  "/images/shiva/kailash-meditation.png",
  "/images/shiva/nataraja-cosmic.png",
  "/images/shiva/neelkanth-manthan.png",
  "/images/shiva/shiva-parvati-wedding.png",
  "/images/shiva/jyotirlinga-shrine.png",
  "/images/shiva/shiva-family.png",
];

let missing = 0;
for (const rel of requiredMedia) {
  const full = path.join(pub, rel.replace(/^\//, ""));
  if (!fs.existsSync(full)) {
    console.error("MISSING:", rel);
    missing++;
  } else {
    const size = fs.statSync(full).size;
    if (size < 1000) {
      console.error("TOO SMALL:", rel, size);
      missing++;
    }
  }
}

if (missing > 0) {
  process.exit(1);
}
console.log(`ALL ${requiredMedia.length} SHIVA ARTWORKS VERIFIED ON DISK.`);
