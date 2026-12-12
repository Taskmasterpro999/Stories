import { readFile, stat } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import assert from 'node:assert/strict';
const root = fileURLToPath(new URL('../', import.meta.url));
const {stories} = JSON.parse(await readFile(path.join(root,'content/stories.json'),'utf8'));
const ids = new Set(), slugs = new Set();
for (const story of stories) { assert(!ids.has(story.id),'Duplicate story ID'); ids.add(story.id); assert(!slugs.has(story.slug),'Duplicate slug'); slugs.add(story.slug); assert(/^[a-z0-9-]+$/.test(story.slug)); assert(story.sections.length > 0); const sectionIds = new Set(); for(const section of story.sections) { assert(!sectionIds.has(section.id),'Duplicate section ID'); sectionIds.add(section.id); assert(section.paragraphs.length > 0); } }
const files = ['index.html',...stories.map(s=>`chapters/${s.slug}.html`)];
for (const file of files) {
 const html = await readFile(path.join(root,file),'utf8'); assert(html.includes('lang="te"')); assert(!html.includes('undefined')); assert(html.includes('కల్పిత')); const anchors = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]));
 for (const [,attr,value] of html.matchAll(/\b(href|src)="([^"]+)"/g)) { if (/^(https?:|data:|mailto:)/.test(value)) continue; const [relativeUrl,fragment] = value.split('#'); const relative = relativeUrl.split('?')[0]; const target = relative ? path.resolve(root,path.dirname(file),relative) : path.resolve(root,file); assert((await stat(target)).isFile(),`Broken ${attr} ${value} in ${file}`); if(fragment){ const targetHtml = relative ? await readFile(target,'utf8') : html; assert(relative ? targetHtml.includes(`id="${fragment}"`) : anchors.has(fragment),`Missing anchor ${value}`); } }
}
console.log(`Verified ${files.length} pages: local assets, navigation, section anchors, fiction labels, unique story IDs.`);
