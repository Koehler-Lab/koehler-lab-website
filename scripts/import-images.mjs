// Downloads every image listed in src/_data/images.yaml that is not yet in src/.
// Run once before Squarespace is cancelled so the site holds its own copies.
import fs from "node:fs";
import path from "node:path";
import yaml from "js-yaml";

const list = yaml.load(fs.readFileSync("src/_data/images.yaml", "utf8"));
let got = 0, failed = 0;
for (const [local, url] of Object.entries(list)) {
  const dest = path.join("src", local);
  if (fs.existsSync(dest)) continue;
  // Squarespace serves resized copies; 1500px wide is plenty for this site.
  const res = await fetch(url + (url.includes("?") ? "" : "?format=1500w"));
  if (!res.ok) { console.error(`FAILED ${res.status} ${local}`); failed++; continue; }
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.writeFileSync(dest, Buffer.from(await res.arrayBuffer()));
  console.log(`saved ${local}`); got++;
}
console.log(`${got} downloaded, ${failed} failed`);
if (failed) process.exit(1);
