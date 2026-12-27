// Offline checks for the static site served by GitHub Pages.
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const cases = JSON.parse(readFileSync("interval-cases.json", "utf8"));
assert.equal(cases.length, 9);
for (const [i, row] of cases.entries()) {
  const digits = "123456789".slice(0, i + 1);
  assert.equal(row.literal, `INTERVAL '0 00:00:00.${digits}' DAY TO SECOND`);
  assert.deepEqual(row.expected, ["timedelta_us", Number(digits.slice(0, 6).padEnd(6, "0"))]);
  assert.equal(row.match, i < 6);
  assert.deepEqual(row.actual, row.match ? row.expected : ["str", row.literal]);
}
const pages = readdirSync("dist").filter((path) => path.endsWith(".html"));
assert.ok(pages.includes("evaluation.html") && pages.includes("resume.html"));
for (const page of pages) {
  const html = readFileSync(join("dist", page), "utf8");
  if (!["resume.html", "about.html"].includes(page)) assert.doesNotMatch(html, /GM Financial/i);
  assert.doesNotMatch(html, /GenAI framework|40% less time|Center of Excellence/i);
  if (["work.html", "ideas.html"].includes(page)) {
    assert.ok(html.includes("./projects.html"));
    continue;
  }
  if (page === "open-source.html") {
    assert.ok(html.includes('content="0;url=./projects.html#unity"'));
    assert.ok(readFileSync("dist/projects.html", "utf8").includes('id="unity"'));
    continue;
  }
  assert.equal((html.match(/<main\b/g) || []).length, 1, page);
  assert.equal((html.match(/<h1\b/g) || []).length, 1, page);
  if (page !== "resume.html") {
    const nav = html.match(/<nav\b[\s\S]*?<\/nav>/)[0];
    assert.deepEqual([...nav.matchAll(/href="\.\/(.*?)\.html"/g)].map(m => m[1]),
      ["platform", "projects", "about"], page);
  }
  if (page === "index.html") {
    assert.equal((html.match(/class="project /g) || []).length, 3);
    assert.match(html, /01 \/ 03/);
  }
  for (const [, link] of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
    const url = new URL(link, "https://ash1sh95.github.io/" + page);
    if (url.origin !== "https://ash1sh95.github.io") continue;
    const path = decodeURIComponent(url.pathname);
    const file = join("dist", path, path.endsWith("/") ? "index.html" : "");
    assert.ok(existsSync(file), `${page} references missing file ${link}`);
  }
}
assert.equal(readFileSync("dist/resume.pdf").subarray(0, 5).toString(), "%PDF-");
console.log(`Checked internal files on ${pages.length} pages and ${cases.length} interval cases.`);
