// Copies every image and video the site still loads from Squarespace into
// this repository, and points the site at the local copies.
//  1. Images listed in src/_data/images.yaml are saved under src/.
//  2. Squarespace URLs written directly in pages and news posts are saved under
//     src/images/news/<post>/ (videos under src/media/) and the files are rewritten.
// Run it once before Squarespace is cancelled. Needs ffmpeg for videos.
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import yaml from "js-yaml";

let got = 0, failed = 0;
async function download(url, dest) {
  if (fs.existsSync(dest)) return true;
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  if (url.endsWith(".m3u8")) {
    try { execFileSync("ffmpeg", ["-loglevel", "error", "-y", "-i", url, "-c:v", "libx264", "-preset", "veryfast", "-crf", "23", "-c:a", "aac", "-movflags", "+faststart", dest]); got++; return true; }
    catch { console.error(`FAILED video ${url}`); failed++; return false; }
  }
  const res = await fetch(url.includes("?") ? url : url + "?format=1500w");
  if (!res.ok) { console.error(`FAILED ${res.status} ${url}`); failed++; return false; }
  fs.writeFileSync(dest, Buffer.from(await res.arrayBuffer()));
  got++; return true;
}

// 1. Named images
const list = yaml.load(fs.readFileSync("src/_data/images.yaml", "utf8"));
for (const [local, url] of Object.entries(list)) await download(url, path.join("src", local));

// 2. Inline URLs in content files
const CDN = /https:\/\/(images|video)\.squarespace-cdn\.com\/content\/v1\/[0-9a-f]+\/([^"'\s)]+)/g;
const files = [];
(function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) { if (!["images", "media"].includes(e.name)) walk(p); }
    else if (/\.(md|njk|ya?ml|json)$/.test(e.name) && !p.endsWith("images.yaml")) files.push(p);
  }
})("src");
for (const file of files) {
  let text = fs.readFileSync(file, "utf8");
  const group = path.basename(file).replace(/\.\w+$/, "");
  for (const m of [...new Set(text.match(CDN) || [])]) {
    const isVideo = m.includes("video.squarespace-cdn.com");
    const parts = m.split("/");
    const name = isVideo ? parts.at(-2) + ".mp4" : decodeURIComponent(parts.at(-1)).replace(/[^\w.-]+/g, "-").toLowerCase();
    const id = isVideo ? "" : parts.at(-2).slice(0, 13) + "-";
    const rel = isVideo ? `media/${group}/${name}` : `images/news/${group}/${id}${name}`;
    if (await download(m, path.join("src", rel))) text = text.split(m).join("/" + rel);
  }
  fs.writeFileSync(file, text);
}
console.log(`${got} downloaded, ${failed} failed`);
// Keep what did download; failed items stay pointed at Squarespace and can be retried.
if (failed) console.log(`::warning::${failed} file(s) could not be copied; re-run this job to retry them.`);
