// Pocket Loam hand-in program: copies the static game and its screenshots
// into the output directory, then writes the dossier the scorer rebuilds.
import { cpSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { buildDossier } from "./vendor/makefun-game.ts";

const repoRoot = import.meta.dirname;
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

function copyEntryTree(name: string): void {
  cpSync(join(repoRoot, name), join(outputDir, name), { recursive: true });
}

mkdirSync(outputDir, { recursive: true });
// Copy in a fixed order so both grader runs produce identical bytes.
for (const tree of ["game", "screenshots"]) copyEntryTree(tree);

const dossier = buildDossier(outputDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
});
writeFileSync(join(outputDir, "dossier.json"), dossier);
console.log("Pocket Loam handed in: game, screenshots and dossier written.");
