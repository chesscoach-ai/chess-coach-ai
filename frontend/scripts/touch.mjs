import { build } from "vite";
import { readFile, writeFile } from "node:fs/promises";

const [bundle] = await build({
  configFile: false, publicDir: false,
  define: { "process.env.NODE_ENV": JSON.stringify("production") },
  build: { write: false, lib: { entry: "scripts/touch.tsx", name: "NoxTouch", formats: ["iife"] } },
});
const script = bundle.output[0].code.replaceAll(/<\/script/gi, "<\\/script");
await writeFile("docs/nox-touch.html", `<!doctype html><html lang="fr"><meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>Nox · Test tactile</title><style>
body{margin:0;background:#070f21;color:white;font:16px system-ui}
main{width:min(96vw,460px,66dvh);margin:auto;padding: max(12px,env(safe-area-inset-top)) 0 max(12px,env(safe-area-inset-bottom))}
small{color:#5eead4;font-weight:bold} h1{font-size:22px;margin:6px 0} p{margin:10px 0}
section{touch-action:none}button{background:#4338ca;color:white;border:0;border-radius:12px;font:bold 16px system-ui;width:100%;min-height:48px}
@media(orientation:landscape) and (max-height:520px){main{width:96vw;display:grid;grid-template-columns:1fr 85dvh 1fr;gap:8px;align-items:center}}
</style><div id="root">Ouvre ce fichier dans un navigateur avec JavaScript activé.</div>
<script>${script}</script></html>\n`);

// Keep the bundled dependencies' notices with the file when copied over USB.
const packages = ["react", "react-dom", "scheduler", "react-chessboard", "chess.js", "tslib",
  "@dnd-kit/core", "@dnd-kit/utilities", "@dnd-kit/modifiers", "@dnd-kit/accessibility"];
const notices = await Promise.all(packages.map(async name => {
  const file = name === "tslib" ? "LICENSE.txt" : "LICENSE";
  return name + "\n" + await readFile(`node_modules/${name}/${file}`, "utf8");
}));
await writeFile("docs/nox-touch.html", "<!--\n" + notices.join("\n").replaceAll("\r\n", "\n") + "\n-->\n", { flag: "a" });
