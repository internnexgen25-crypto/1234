import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const root = process.cwd();
const tmpOut = path.join(root, "scripts", "_tmp_chapters");
const phpDataDir = path.join(root, "php-api", "data");

fs.rmSync(tmpOut, { recursive: true, force: true });
fs.mkdirSync(phpDataDir, { recursive: true });

// Compile src/data/chapters.ts cleanly to CommonJS JS in temp folder
const tmpTsconfig = path.join(root, "_tsconfig.export.json");
fs.writeFileSync(
  tmpTsconfig,
  JSON.stringify({
    compilerOptions: {
      outDir: tmpOut,
      module: "commonjs",
      target: "es2022",
      moduleResolution: "node",
      esModuleInterop: true,
      skipLibCheck: true,
      baseUrl: root,
      paths: { "@/*": ["src/*"] },
    },
    include: ["src/data/chapters.ts"],
  })
);
const tscBin = path.join(root, "node_modules", "typescript", "bin", "tsc");
execFileSync(process.execPath, [tscBin, "-p", tmpTsconfig], { stdio: "inherit" });
fs.rmSync(tmpTsconfig, { force: true });

// Load compiled CommonJS chapters module
const { CHAPTERS_BY_LANGUAGE } = await import(
  new URL(`file://${path.join(tmpOut, "data", "chapters.js").replace(/\\/g, "/")}`).href
);

for (const [lang, list] of Object.entries(CHAPTERS_BY_LANGUAGE)) {
  if (!Array.isArray(list) || list.length !== 20) {
    throw new Error(`Expected 20 chapters for ${lang}, got ${list?.length}`);
  }
  const dest = path.join(phpDataDir, `chapters-${lang}.json`);
  fs.writeFileSync(dest, JSON.stringify(list, null, 2), "utf-8");
  console.log(`Exported ${lang}: ${list.length} chapters -> ${dest}`);
}

fs.rmSync(tmpOut, { recursive: true, force: true });
