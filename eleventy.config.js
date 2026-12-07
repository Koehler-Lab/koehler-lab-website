import fs from "node:fs";
import path from "node:path";
import yaml from "js-yaml";

export default function (eleventyConfig) {
  eleventyConfig.addDataExtension("yaml", (contents) => yaml.load(contents));
  eleventyConfig.addPassthroughCopy("src/images");
  eleventyConfig.addPassthroughCopy("src/assets");
  eleventyConfig.addPassthroughCopy("src/media");

  // Use the local copy of an image when it exists in src/images,
  // otherwise fall back to the original Squarespace URL (see _data/images.yaml).
  const sources = yaml.load(fs.readFileSync("src/_data/images.yaml", "utf8"));
  eleventyConfig.addFilter("img", (p) =>
    fs.existsSync(path.join("src", p)) ? "/" + p : sources[p] || "/" + p
  );

  // Bold the Koehler Lab members in an author list.
  eleventyConfig.addFilter("boldLab", (authors, names) => {
    const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
    return authors
      .split(", ")
      .map((a) => {
        const bare = a.replace(/[†*]+$/, "").trim();
        return names.includes(bare) ? `<strong>${esc(a)}</strong>` : esc(a);
      })
      .join(", ");
  });

  eleventyConfig.addFilter("groupByYear", (papers) => {
    const groups = [];
    for (const p of papers) {
      const y = String(p.year);
      let g = groups.find((x) => x.year === y);
      if (!g) groups.push((g = { year: y, papers: [] }));
      g.papers.push(p);
    }
    return groups;
  });

  eleventyConfig.addFilter("readableDate", (d) =>
    new Date(d).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" })
  );

  eleventyConfig.addGlobalData("year", new Date().getFullYear());

  // Make every site link relative, so the built site works on any host,
  // under any folder, and when opened straight from disk.
  eleventyConfig.addTransform("relative-links", function (content) {
    if (!this.page.outputPath || !this.page.outputPath.endsWith(".html")) return content;
    const depth = path.relative("_site", path.dirname(this.page.outputPath)).split(path.sep).filter(Boolean).length;
    const prefix = depth ? "../".repeat(depth) : "./";
    const explicitIndex = process.env.EXPLICIT_INDEX === "1";
    const fix = (target) => {
      if (explicitIndex && (target === "" || target.endsWith("/"))) target += "index.html";
      return prefix + target;
    };
    return content
      .replace(/(href|src)="\/(?!\/)([^"]*)"/g, (m, attr, rest) => `${attr}="${fix(rest)}"`)
      .replace(/url=\/(?!\/)([^"]*)"/g, (m, rest) => `url=${fix(rest)}"`);
  });

  return { dir: { input: "src", output: "_site" }, markdownTemplateEngine: "njk", htmlTemplateEngine: "njk" };
}
