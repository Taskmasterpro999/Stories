import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { createHash } from 'node:crypto';

const root = fileURLToPath(new URL('../', import.meta.url));
const baseUrl = 'https://taskmasterpro999.github.io/Stories/';
const version = async file => createHash('sha256').update(await readFile(path.join(root, file))).digest('hex').slice(0, 10);
const cssVersion = await version('assets/style.css');
const jsVersion = await version('assets/app.js');
const { stories } = JSON.parse(await readFile(path.join(root, 'content/stories.json'), 'utf8'));
const esc = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
const href = (story, prefix = './') => `${prefix}chapters/${esc(story.slug)}.html`;
const number = value => String(value).padStart(2, '0');
const fictionFor = story => story.kind === 'fictional-sequel'
  ? 'ఇది మొదటి కథకు కల్పిత కొనసాగింపు. పాత్రలు, రాజ్యం, సంఘటనలు, సంభాషణలు ఊహాజనితం. ఇది నిజమైన చరిత్ర కాదు.'
  : 'చారిత్రక ప్రేరణతో రాసిన కల్పిత కథ. పాత్రలు, సంభాషణలు, సన్నివేశాలు ఊహాజనితం. ఇది యథాతథ చరిత్ర కాదు.';

function shell({ title, description, prefix = './', page = '', body, canonical }) {
  return `<!doctype html>
<html lang="te">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)} | అడుగు · ADUGU</title>
<meta name="description" content="${esc(description)}"><meta name="theme-color" content="#da3335">
<meta property="og:type" content="${page === 'reader' ? 'article' : 'website'}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:locale" content="te_IN"><meta property="og:url" content="${canonical}"><link rel="canonical" href="${canonical}">
<link rel="icon" href="${prefix}assets/favicon.svg" type="image/svg+xml"><link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Lexend+Deca:wght@400;500;600;700&family=Montserrat:wght@400;500;600;700;800&family=Noto+Sans+Telugu:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="${prefix}assets/style.css?v=${cssVersion}"><script src="${prefix}assets/app.js?v=${jsVersion}" defer></script>
</head>
<body class="${page}">
<a class="skip" href="#main">కంటెంట్‌కు వెళ్లండి</a>
<header class="site-header"><div class="container header-inner"><a href="${prefix}index.html" class="brand" aria-label="అడుగు — మొదటి పేజీ"><img src="${prefix}assets/favicon.svg" width="37" height="37" alt=""><span>అడుగు<span class="brand-latin" lang="en">ADUGU / STORIES THAT MOVE YOU</span></span></a><nav aria-label="ప్రధాన నావిగేషన్"><a href="${prefix}index.html#stories">కథల జాబితా</a><a href="${prefix}index.html#purpose">మన ఉద్దేశం</a></nav></div></header>
${body}
<footer class="site-footer"><div class="container"><div class="footer-top"><a class="footer-brand" href="${prefix}index.html">అడుగు<span lang="en">ONE STORY. ONE NEW PERSPECTIVE.</span></a><p>ఆలోచనకు ఒక కథ.<br>ముందడుగుకు ఒక స్నేహం.</p><a href="${prefix}index.html#stories">అన్ని కథలు <span aria-hidden="true">↗</span></a></div><div class="footer-bottom"><span>© 2026 అడుగు. తెలుగు కథల పరంపర.</span><span>కల్పిత కథలు · అందరి కోసం</span></div></div></footer>
<div class="toast" role="status" aria-live="polite"></div>
</body></html>`;
}

function stageSketch(story, section, prefix = '../') {
  if (!story.artwork || !section.illustration) return '';
  const art = story.artwork, drawing = section.illustration;
  const x = -(drawing.cell % art.columns) / art.columns * 100;
  const y = -Math.floor(drawing.cell / art.columns) / art.rows * 100;
  const ratio = (art.width / art.columns) / (art.height / art.rows);
  return `<figure class="stage-sketch"><div class="stage-sketch-frame" style="--sketch-columns:${art.columns};--sketch-ratio:${ratio};--sketch-x:${x}%;--sketch-y:${y}%"><img src="${prefix}assets/${esc(art.src)}" width="${art.width}" height="${art.height}" loading="lazy" decoding="async" alt="${esc(drawing.alt)}"></div><figcaption>${esc(drawing.caption)}<span>కల్పిత చిత్రణ</span></figcaption></figure>`;
}

function seriesRoute(current) {
  return `<nav class="series-route container" aria-label="కథల పఠన క్రమం"><div class="route-heading"><strong>రమేష్ & సురేష్ కథలు</strong><span>మీరు ఉన్నది: కథ ${esc(current.id)} / ${number(stories.length)}</span></div><ol>${stories.map(story => `<li><a href="${href(story, '../')}"${current.id === story.id ? ' aria-current="page"' : ''}><span class="route-number">${esc(story.id)}</span><span><small>కథ ${esc(story.id)}</small><strong>${esc(story.shortTitle)}</strong></span>${current.id === story.id ? '<span class="here-label">ఇప్పుడు</span>' : '<span class="route-arrow" aria-hidden="true">→</span>'}</a></li>`).join('')}</ol></nav>`;
}

const first = stories[0];
const homeBody = `<main id="main">
<section class="container library-intro">
  <div class="eyebrow"><span class="red-dot"></span><span lang="en">THE RAMESH & SURESH SERIES</span></div>
  <h1>ఇద్దరు స్నేహితులు.<br><span>ప్రతి నిర్ణయంతో ఒక కొత్త దారి.</span></h1>
  <p>ధైర్యం, సహనం, స్నేహం—మన జీవితానికి దగ్గరగా ఉండే కల్పిత తెలుగు కథలు. క్రమంగా చదవండి. మీ ప్రయాణాన్ని కొనసాగించండి.</p>
  <div class="start-reading"><div><strong>మొదటిసారి వచ్చారా?</strong><span>కథ 01తో మొదలుపెట్టండి. తర్వాత కథలు వరుసగా సాగుతాయి.</span></div><a class="button" href="${href(first)}">మొదటి కథ చదవండి <span aria-hidden="true">→</span></a></div>
  <div class="continue-reading" hidden><div><span>మీ పఠనం కొనసాగించండి</span><strong class="continue-title"></strong></div><a class="continue-link text-link" href="${href(first)}">కొనసాగించండి →</a></div>
</section>
<section class="container library-collection" id="stories" aria-labelledby="stories-title">
  <div class="library-heading"><div><div class="eyebrow" lang="en">READ IN ORDER</div><h2 id="stories-title">కథల జాబితా</h2></div><span>${number(stories.length)} కథలు · పఠన క్రమంలో</span></div>
  <ol class="ordered-stories">${stories.map((story, index) => `<li><article class="story-card series-card" data-story-id="${esc(story.id)}" data-story-title="${esc(story.shortTitle)}" data-story-order="${index}">
    <div class="series-card-top"><span class="story-label">కథ <b>${esc(story.id)}</b></span><span class="series-relation">${index === 0 ? 'మొదటి కథ · ఇక్కడ మొదలుపెట్టండి' : `కథ ${esc(stories[index - 1].id)} తర్వాత చదవండి`}</span><span class="story-status">చదవడానికి సిద్ధం</span></div>
    <div class="series-card-main"><div><h3><a href="${href(story)}">${esc(story.title)}</a></h3><p>${esc(story.description)}</p><div class="series-card-meta"><span>${esc(story.theme)}</span><span>${story.readingMinutes} నిమిషాలు</span><span>${story.sections.length} భాగాలు</span></div></div><div class="series-preview">${stageSketch(story, story.sections[0], './')}</div></div>
    <div class="series-card-actions"><a class="button resume-link" href="${href(story)}">కథ ${esc(story.id)} చదవండి <span aria-hidden="true">→</span></a><button class="save-button" type="button" data-save="${esc(story.id)}" aria-pressed="false" aria-label="${esc(story.shortTitle)} కథను దాచుకోండి"><span class="save-label">దాచుకోండి</span></button></div>
  </article></li>`).join('')}</ol>
  <p class="collection-help">మీ పఠన స్థితి ఈ బ్రౌజర్‌లోనే గుర్తుంటుంది. కొత్త కథలు ఇదే జాబితాలో చేరతాయి.</p>
</section>
<section class="agenda-section" id="purpose"><div class="container agenda-inner"><div><div class="eyebrow" lang="en">OUR PURPOSE</div><h2>కలిసి బలపడు.<br>ధైర్యంగా పోటీపడు.<br><span>ఎదుగుతూ… ఎదిగించు.</span></h2><p>రాజుల కాలం నాటి సంఘటనల ప్రేరణతో… మన ఆలోచనలకు పదును పెట్టే కల్పిత కథలు.</p><p class="agenda-inclusion">రమేష్, సురేష్‌లకు కులం, మతం, ప్రాంతం కంటే మనిషికి మనిషి అందించే చేయి ముఖ్యం.</p></div><ol><li><strong>కలిసి బలపడటం:</strong> సరైన వ్యక్తులతో చేతులు కలిపి, నమ్మకంతో ఉమ్మడి లక్ష్యాన్ని సాధించడం.</li><li><strong>ఎదగాలనే ఆశయం:</strong> పెద్ద లక్ష్యాన్ని ఎంచుకుని, దానికి తగిన నైపుణ్యం, బాధ్యత పెంచుకోవడం.</li><li><strong>అవసరంలో అండగా నిలవడం:</strong> సహాయం కావాల్సినవారికి చేయి అందించి, వాళ్లూ ఎదిగే అవకాశం కల్పించడం.</li><li><strong>పోటీని ఎదుర్కోవడం:</strong> ప్రత్యర్థి బలాన్ని అర్థం చేసుకుని, తెలివి, సన్నాహం, పట్టుదలతో ముందుకు సాగడం.</li><li><strong>సౌకర్యంలో ఆగిపోకపోవడం:</strong> సాధించినదానితోనే సరిపెట్టుకోకుండా, కొత్త సవాళ్లను స్వీకరించడం.</li></ol><div class="agenda-context"><p><strong>ప్రతి కథలో</strong> ఒక లక్ష్యం, బలమైన పోటీ, కీలకమైన నిర్ణయం, ఊహించని మలుపు ఉంటాయి. విజయంతోపాటు దానికి చెల్లించిన మూల్యం, తప్పు నిర్ణయాల పరిణామాలూ కనిపిస్తాయి.</p><p>నిజమైన చారిత్రక సంఘటనను పరిశీలించి ప్రేరణగా తీసుకుంటాం. మనం కల్పించిన పాత్రలు, సంభాషణలు, మలుపులను చరిత్రగా చూపించకుండా స్పష్టంగా వేరు చేస్తాం. పూర్తిగా కల్పితమైన కొనసాగింపులను కూడా అలాగే పేర్కొంటాం.</p></div></div></section>
<section class="container fiction-note"><span class="info-icon" aria-hidden="true">i</span><div><h2>ఇవి కల్పిత కథలు</h2><p>పాత్రలు, సంభాషణలు, సన్నివేశాలు ఊహాజనితం. కొన్ని కథలు చారిత్రక సంఘటనల నుంచి ప్రేరణ పొందినవి. ప్రతి కథ చివర దాని నేపథ్యాన్ని స్పష్టంగా పేర్కొంటాం.</p></div></section>
</main>`;

await writeFile(path.join(root, 'index.html'), shell({ title: 'రమేష్ & సురేష్ కథలు', description: 'రమేష్, సురేష్‌ల తెలుగు కథలను పఠన క్రమంలో చదవండి. ధైర్యం, బాధ్యత, సహనం, స్నేహం గురించి ఆలోచింపజేసే కల్పిత కథలు.', page: 'library-home', canonical: baseUrl, body: homeBody }), 'utf8');
await mkdir(path.join(root, 'chapters'), { recursive: true });

for (let index = 0; index < stories.length; index++) {
  const story = stories[index], previous = stories[index - 1], next = stories[index + 1];
  const recap = story.recap ? `<details class="story-recap"><summary>కథ ${previous ? esc(previous.id) : ''} తర్వాత… ఇంతకుముందు కథ గుర్తుచేసుకోండి</summary><p>${esc(story.recap)}</p>${previous ? `<a href="${esc(previous.slug)}.html">కథ ${esc(previous.id)} చదవండి: ${esc(previous.shortTitle)} →</a>` : ''}</details>` : '';
  const note = `<details class="historical-note"><summary>${story.source ? 'ఈ కథ వెనుక చారిత్రక ప్రేరణ & ఆధారం' : 'ఈ కల్పిత కొనసాగింపు గురించి'}</summary><p>${esc(story.inspiration)}</p>${story.source ? `<a href="${esc(story.source.url)}" target="_blank" rel="noopener noreferrer">${esc(story.source.label)} ↗</a>` : ''}</details>`;
  const body = `<div class="reading-progress" aria-hidden="true"><span></span></div>
<main id="main" data-reader="${esc(story.id)}">
  <nav class="container page-trail" aria-label="పేజీ మార్గం"><ol><li><a href="../index.html">మొదటి పేజీ</a></li><li><a href="../index.html#stories">కథల జాబితా</a></li><li aria-current="page">కథ ${esc(story.id)}</li></ol></nav>
  ${seriesRoute(story)}
  <header class="container story-heading"><div class="eyebrow">కథ ${esc(story.id)} / ${number(stories.length)} <span aria-hidden="true">·</span> ${story.sections.length} భాగాలు</div><h1>${esc(story.title)}</h1><p>${esc(story.description)}</p><div class="story-meta"><span>${esc(story.theme)}</span><span>${story.readingMinutes} నిమిషాల పఠనం</span><span>తెలుగు</span></div></header>
  <div class="container reader-layout">
    <aside class="reader-sidebar"><div class="toc"><span class="eyebrow">మీ పఠనం</span><p class="current-section-label" data-section-label>భాగం 1 / ${story.sections.length}</p><details class="story-contents" open><summary>ఈ కథలోని భాగాలు</summary><nav aria-label="కథ ${esc(story.id)} లోని భాగాలు">${story.sections.map((section, i) => `<a href="#${esc(section.id)}"${i === 0 ? ' aria-current="location"' : ''}>${esc(section.title)}</a>`).join('')}</nav></details><a class="back-link" href="../index.html#stories">← అన్ని కథలు</a></div></aside>
    <div class="reading-column">
      ${recap}
      <div class="reader-tools"><span class="reader-tools-label">మీ పఠనం, మీకు నచ్చినట్టు</span><div><button type="button" data-font="smaller" aria-label="అక్షరాలు చిన్నవి చేయండి" lang="en">A−</button><button type="button" data-font="larger" aria-label="అక్షరాలు పెద్దవి చేయండి" lang="en">A+</button><button type="button" data-focus aria-pressed="false">ఏకాగ్రత</button><button type="button" data-share>పంచుకోండి ↗</button></div></div>
      <div class="reader-fiction"><strong>కల్పిత కథ</strong><p>${fictionFor(story)}</p></div>
      <article class="story-prose">${story.sections.map(section => `<section id="${esc(section.id)}"><h2>${esc(section.title)}</h2>${stageSketch(story, section)}${section.paragraphs.map(paragraph => `<p>${esc(paragraph)}</p>`).join('')}</section>`).join('<div class="section-break" aria-hidden="true">· &nbsp; · &nbsp; ·</div>')}<blockquote>${esc(story.quote)}</blockquote></article>
      <section class="reflection" id="reflection"><div class="eyebrow">ఒక్క క్షణం… మీ కోసం</div><h2>కథ ముగిసింది.<br>మీ ఆలోచన మొదలవ్వాలి.</h2><p>${esc(story.reflection)}</p><div class="small-action">${esc(story.action)}</div></section>
      ${note}
      <div class="finish-actions"><button class="button" data-complete type="button">చదవడం పూర్తయింది ✓</button><button class="save-button" data-save="${esc(story.id)}" aria-pressed="false" type="button"><span class="save-label">కథను దాచుకోండి</span></button></div>
      <nav class="chapter-navigation named-navigation" aria-label="కథల మధ్య నావిగేషన్">
        ${previous ? `<a class="chapter-nav-card" href="${esc(previous.slug)}.html"><span>← మునుపటి కథ · ${esc(previous.id)}</span><strong>${esc(previous.shortTitle)}</strong></a>` : '<a class="chapter-nav-card" href="../index.html#stories"><span>← మొదటికి</span><strong>కథల జాబితా</strong></a>'}
        ${next ? `<a class="chapter-nav-card next-story" href="${esc(next.slug)}.html"><span>తర్వాతి కథ · ${esc(next.id)} →</span><strong>${esc(next.shortTitle)}</strong></a>` : '<div class="chapter-nav-card next-story pending-story"><span>ఈ ప్రయాణం కొనసాగుతుంది</span><strong>మరో కథతో త్వరలో కలుద్దాం.</strong></div>'}
      </nav>
      <a class="all-stories-link" href="../index.html#stories">అన్ని కథలను పఠన క్రమంలో చూడండి →</a>
      <p class="device-note">చదివిన చోటు, దాచుకున్న కథలు ఈ బ్రౌజర్‌లోనే గుర్తుంటాయి.</p>
    </div>
  </div>
</main>`;
  await writeFile(path.join(root, 'chapters', `${story.slug}.html`), shell({ title: story.title, description: story.description, prefix: '../', page: 'reader', canonical: `${baseUrl}chapters/${story.slug}.html`, body }), 'utf8');
}

await writeFile(path.join(root, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${baseUrl}</loc></url>${stories.map(story => `<url><loc>${baseUrl}chapters/${esc(story.slug)}.html</loc><lastmod>${story.date}</lastmod></url>`).join('')}</urlset>`);
console.log(`Built homepage and ${stories.length} complete story page(s).`);
