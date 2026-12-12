(() => {
  'use strict';
  const key = 'adugu-reading-v1';
  let state = {};
  try {
    const value = JSON.parse(localStorage.getItem(key) || '{}');
    if (value && typeof value === 'object' && !Array.isArray(value)) state = value;
  } catch {}
  const record = id => {
    if (!state[id] || typeof state[id] !== 'object' || Array.isArray(state[id])) state[id] = {};
    return state[id];
  };
  const saveState = () => {
    try { localStorage.setItem(key, JSON.stringify(state)); return true; } catch { return false; }
  };
  let toastTimer;
  const toast = message => {
    const element = document.querySelector('.toast');
    if (!element) return;
    element.textContent = message;
    element.classList.add('visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => element.classList.remove('visible'), 3200);
  };
  const updateSaved = id => document.querySelectorAll('[data-save]').forEach(button => {
    if (button.dataset.save !== id) return;
    const saved = !!record(id).saved;
    button.setAttribute('aria-pressed', String(saved));
    button.querySelector('.save-label').textContent = saved ? 'దాచుకున్నారు ✓' : 'దాచుకోండి';
  });
  document.querySelectorAll('[data-save]').forEach(button => {
    const id = button.dataset.save;
    updateSaved(id);
    button.addEventListener('click', () => {
      record(id).saved = !record(id).saved;
      const persisted = saveState();
      updateSaved(id);
      toast(persisted ? record(id).saved ? 'ఈ బ్రౌజర్‌లో కథను దాచుకున్నాం.' : 'దాచుకున్న కథల నుంచి తొలగించాం.' : 'ఈ బ్రౌజర్‌లో దాచుకోలేకపోయాం.');
    });
  });

  const cards = [...document.querySelectorAll('.story-card')];
  cards.forEach(card => {
    const item = record(card.dataset.storyId), link = card.querySelector('.resume-link');
    const status = card.querySelector('.story-status');
    if (item.complete) {
      link.textContent = 'మళ్లీ చదవండి →';
      status.textContent = 'చదవడం పూర్తయింది ✓';
      status.classList.add('is-complete');
    } else if (item.section) {
      link.href += `#${encodeURIComponent(item.section)}`;
      link.textContent = 'ఆపిన చోటు నుంచి కొనసాగించండి →';
      status.textContent = 'చదువుతున్నారు';
      status.classList.add('is-reading');
    }
  });
  const continueBox = document.querySelector('.continue-reading');
  if (continueBox && cards.length) {
    const unfinished = cards.filter(card => record(card.dataset.storyId).section && !record(card.dataset.storyId).complete)
      .sort((a, b) => (Number(record(b.dataset.storyId).lastRead) || 0) - (Number(record(a.dataset.storyId).lastRead) || 0));
    let target = unfinished[0];
    if (!target) target = cards.find((card, index) => index > 0 && !record(card.dataset.storyId).complete && record(cards[index - 1].dataset.storyId).complete);
    if (target) {
      continueBox.hidden = false;
      continueBox.querySelector('.continue-title').textContent = `కథ ${target.dataset.storyId} · ${target.dataset.storyTitle}`;
      continueBox.querySelector('.continue-link').href = target.querySelector('.resume-link').href;
    }
  }

  const reader = document.querySelector('[data-reader]');
  if (!reader) return;
  const id = reader.dataset.reader;
  const sections = [...document.querySelectorAll('.story-prose section')];
  const article = document.querySelector('.story-prose');
  const progress = document.querySelector('.reading-progress span');
  const toc = [...document.querySelectorAll('.toc nav a')];
  const contents = document.querySelector('.story-contents');
  if (contents && window.matchMedia('(max-width:760px)').matches) contents.open = false;
  toc.forEach(link => link.addEventListener('click', () => {
    if (contents && window.matchMedia('(max-width:760px)').matches) contents.open = false;
  }));
  let font = Math.min(25, Math.max(17, Number(state.fontSize) || 19));
  function applyFont() {
    document.documentElement.style.setProperty('--story-size', `${font}px`);
    document.querySelector('[data-font="smaller"]').disabled = font <= 17;
    document.querySelector('[data-font="larger"]').disabled = font >= 25;
  }
  applyFont();
  document.querySelectorAll('[data-font]').forEach(button => button.addEventListener('click', () => {
    font = Math.min(25, Math.max(17, font + (button.dataset.font === 'larger' ? 2 : -2)));
    state.fontSize = font;
    applyFont();
    saveState();
  }));
  document.querySelector('[data-focus]').addEventListener('click', event => {
    const focused = document.body.classList.toggle('focus-mode');
    event.currentTarget.setAttribute('aria-pressed', String(focused));
    event.currentTarget.textContent = focused ? 'సాధారణ వీక్షణ' : 'ఏకాగ్రత';
  });
  document.querySelector('[data-share]').addEventListener('click', async () => {
    const url = location.href.split('#')[0];
    try {
      if (navigator.share) await navigator.share({ title: document.title, url });
      else if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(url);
        toast('కథ లింక్ కాపీ అయింది.');
      } else window.prompt('కథ లింక్‌ను కాపీ చేసుకోండి:', url);
    } catch (error) {
      if (error.name !== 'AbortError') window.prompt('కథ లింక్‌ను కాపీ చేసుకోండి:', url);
    }
  });
  const complete = document.querySelector('[data-complete]');
  const updateComplete = () => {
    complete.textContent = record(id).complete ? 'చదవడం పూర్తయింది ✓' : 'పూర్తయినట్లు గుర్తించండి ✓';
    complete.setAttribute('aria-pressed', String(!!record(id).complete));
  };
  updateComplete();
  complete.addEventListener('click', () => {
    record(id).complete = !record(id).complete;
    record(id).lastRead = Date.now();
    const persisted = saveState();
    updateComplete();
    toast(persisted ? record(id).complete ? 'చదివినట్లు గుర్తించాం. తర్వాతి కథకు ముందడుగు వేయండి.' : 'మళ్లీ చదవడానికి సిద్ధం.' : 'ఈ బ్రౌజర్‌లో పఠన స్థితిని దాచుకోలేకపోయాం.');
  });
  let queued = false, active = '';
  function updateReading() {
    queued = false;
    const top = window.scrollY;
    const start = article.getBoundingClientRect().top + top;
    const end = start + article.offsetHeight - window.innerHeight * .6;
    const percent = Math.max(0, Math.min(100, (top + 100 - start) / Math.max(1, end - start) * 100));
    progress.style.width = `${percent}%`;
    let current = sections[0].id;
    for (const section of sections) if (section.getBoundingClientRect().top < window.innerHeight * .45) current = section.id;
    toc.forEach(link => {
      if (link.hash === `#${current}`) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
    const sectionIndex = sections.findIndex(section => section.id === current);
    const label = document.querySelector('[data-section-label]');
    if (label) label.textContent = `భాగం ${sectionIndex + 1} / ${sections.length}`;
    if (current !== active && top + window.innerHeight > start) {
      active = current;
      record(id).section = current;
      record(id).lastRead = Date.now();
      saveState();
    }
  }
  window.addEventListener('scroll', () => {
    if (!queued) { queued = true; requestAnimationFrame(updateReading); }
  }, { passive: true });
  window.addEventListener('resize', updateReading);
  window.addEventListener('load', updateReading);
  if (document.fonts) document.fonts.ready.then(updateReading);
  updateReading();
})();
