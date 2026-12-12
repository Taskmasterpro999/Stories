(() => {
  'use strict';
  const key = 'adugu-reading-v1';
  let state = {};
  try { const value = JSON.parse(localStorage.getItem(key) || '{}'); if (value && typeof value === 'object' && !Array.isArray(value)) state = value; } catch {}
  const saveState = () => { try { localStorage.setItem(key, JSON.stringify(state)); return true; } catch { return false; } };
  let toastTimer;
  const toast = message => { const el = document.querySelector('.toast'); if (!el) return; el.textContent = message; el.classList.add('visible'); clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('visible'), 3200); };
  const record = id => { if (!state[id] || typeof state[id] !== 'object' || Array.isArray(state[id])) state[id] = {}; return state[id]; };
  const updateSaved = id => document.querySelectorAll('[data-save]').forEach(button => { if (button.dataset.save !== id) return; const saved = !!record(id).saved; button.setAttribute('aria-pressed', String(saved)); button.querySelector('.save-label').textContent = saved ? 'దాచుకున్నారు ✓' : 'దాచుకోండి'; });
  document.querySelectorAll('[data-save]').forEach(button => { const id = button.dataset.save; updateSaved(id); button.addEventListener('click', () => { record(id).saved = !record(id).saved; const persisted = saveState(); updateSaved(id); toast(persisted ? record(id).saved ? 'ఈ బ్రౌజర్‌లో కథను దాచుకున్నాం.' : 'దాచుకున్న కథల నుంచి తొలగించాం.' : 'ఈ బ్రౌజర్‌లో దాచుకోలేకపోయాం.'); }); });
  document.querySelectorAll('.story-card').forEach(card => { const item = record(card.dataset.storyId); const link = card.querySelector('.resume-link'); if (item.complete) link.innerHTML = 'మళ్లీ చదవండి <span aria-hidden="true">↗</span>'; else if (item.section) { link.href += `#${encodeURIComponent(item.section)}`; link.innerHTML = 'కొనసాగించండి <span aria-hidden="true">↗</span>'; } });
  const reader = document.querySelector('[data-reader]');
  if (!reader) return;
  const id = reader.dataset.reader;
  const sections = [...document.querySelectorAll('.story-prose section')];
  const article = document.querySelector('.story-prose');
  const progress = document.querySelector('.reading-progress span');
  const toc = [...document.querySelectorAll('.toc nav a')];
  let font = Number(state.fontSize) || 19;
  font = Math.min(25, Math.max(17, font));
  function applyFont() { document.documentElement.style.setProperty('--story-size', `${font}px`); document.querySelector('[data-font="smaller"]').disabled = font <= 17; document.querySelector('[data-font="larger"]').disabled = font >= 25; }
  applyFont();
  document.querySelectorAll('[data-font]').forEach(button => button.addEventListener('click', () => { font = Math.min(25, Math.max(17, font + (button.dataset.font === 'larger' ? 2 : -2))); state.fontSize = font; applyFont(); saveState(); }));
  document.querySelector('[data-focus]').addEventListener('click', event => { const focused = document.body.classList.toggle('focus-mode'); event.currentTarget.setAttribute('aria-pressed', String(focused)); event.currentTarget.textContent = focused ? 'సాధారణ వీక్షణ' : 'ఏకాగ్రత'; });
  document.querySelector('[data-share]').addEventListener('click', async () => { const url = location.href.split('#')[0]; try { if (navigator.share) { await navigator.share({ title: document.title, url }); } else if (navigator.clipboard && window.isSecureContext) { await navigator.clipboard.writeText(url); toast('కథ లింక్ కాపీ అయింది.'); } else { window.prompt('కథ లింక్‌ను కాపీ చేసుకోండి:', url); } } catch (error) { if (error.name !== 'AbortError') { window.prompt('కథ లింక్‌ను కాపీ చేసుకోండి:', url); } } });
  const complete = document.querySelector('[data-complete]');
  const updateComplete = () => { complete.textContent = record(id).complete ? 'చదవడం పూర్తయింది ✓' : 'పూర్తయినట్లు గుర్తించండి ✓'; complete.setAttribute('aria-pressed', String(!!record(id).complete)); };
  updateComplete();
  complete.addEventListener('click', () => { record(id).complete = !record(id).complete; const persisted = saveState(); updateComplete(); toast(persisted ? record(id).complete ? 'మీ ముందడుగుకు మరో కథ తోడవుతుంది.' : 'మళ్లీ చదవడానికి సిద్ధం.' : 'ఈ బ్రౌజర్‌లో పఠన స్థితిని దాచుకోలేకపోయాం.'); });
  let queued = false, active = '';
  function updateReading() { queued = false; const top = window.scrollY; const start = article.getBoundingClientRect().top + top; const end = start + article.offsetHeight - window.innerHeight * .6; const percent = Math.max(0, Math.min(100, (top + 115 - start) / Math.max(1, end - start) * 100)); progress.style.width = `${percent}%`; let current = ''; for (const section of sections) if (section.getBoundingClientRect().top < window.innerHeight * .45) current = section.id; if (!current) current = sections[0].id; toc.forEach(a => { if (a.hash === `#${current}`) a.setAttribute('aria-current','location'); else a.removeAttribute('aria-current'); }); if (current !== active && top + window.innerHeight > start) { active = current; record(id).section = current; saveState(); } }
  window.addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(updateReading); } }, { passive: true });
  window.addEventListener('resize', updateReading);
  window.addEventListener('load', updateReading);
  if (document.fonts) document.fonts.ready.then(updateReading);
  updateReading();
})();
