(() => {
  const header = document.querySelector('.header');
  const updateHeaderHeight = () => document.documentElement.style.setProperty('--nav-height', `${Math.ceil(header.getBoundingClientRect().height)}px`);
  updateHeaderHeight();
  if ('ResizeObserver' in window) new ResizeObserver(updateHeaderHeight).observe(header);
  const tabs = Array.from(document.querySelectorAll('[data-demo]'));
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const replay = document.querySelector('.replay');
  const seen = new Set();
  let animations = [];
  const activePanel = () => document.querySelector('.demo-content:not([hidden])');
  function stopAnimation() {
    animations.forEach(animation => animation.cancel());
    animations = [];
  }
  function play(panel) {
    stopAnimation();
    seen.add(panel.id);
    if (reducedMotion.matches || !Element.prototype.animate) return;
    // Animate the evidence in order, never change counts or imply a live engine.
    [...panel.children].forEach((element, index) => {
      animations.push(element.animate([
        {opacity:.35, transform:'translateY(5px)'},
        {opacity:1, transform:'translateY(0)'}
      ], {duration:350, delay:index*140, easing:'ease-out', fill:'backwards'}));
    });
  }
  function updateMotion() {
    if (reducedMotion.matches) stopAnimation();
    replay.disabled = reducedMotion.matches;
    replay.textContent = reducedMotion.matches ? 'Motion off' : '↻ Replay';
    replay.setAttribute('aria-label', reducedMotion.matches ? 'Animation disabled: reduced motion preference' : 'Replay the active ProofGate walkthrough');
  }
  updateMotion();
  reducedMotion.addEventListener('change', updateMotion);
  replay.addEventListener('click', () => play(activePanel()));
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting && !entry.target.hidden && !seen.has(entry.target.id)) play(entry.target);
      }
    }, {threshold:.15});
    document.querySelectorAll('.demo-content').forEach(panel => observer.observe(panel));
  }
  function select(tab, focus = false) {
    for (const item of tabs) {
      const active = item === tab;
      item.setAttribute('aria-selected', String(active));
      item.tabIndex = active ? 0 : -1;
      document.getElementById(item.getAttribute('aria-controls')).hidden = !active;
    }
    if (focus) tab.focus();
    play(activePanel());
  }
  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => select(tab));
    tab.addEventListener('keydown', event => {
      let next;
      if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
      if (event.key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length;
      if (event.key === 'Home') next = 0;
      if (event.key === 'End') next = tabs.length - 1;
      if (next === undefined) return;
      event.preventDefault();
      select(tabs[next], true);
    });
  });
  const themeButton = document.querySelector('.theme-switch');
  const themes = ['system','light','dark'];
  let theme = 'system';
  try { theme = localStorage.getItem('portfolio-theme') || 'system'; } catch {}
  if (!themes.includes(theme)) theme = 'system';
  function applyTheme() {
    if (theme === 'system') delete document.documentElement.dataset.theme;
    else document.documentElement.dataset.theme = theme;
    const title = theme[0].toUpperCase()+theme.slice(1);
    const next = themes[(themes.indexOf(theme)+1)%themes.length];
    themeButton.textContent = `Theme: ${title}`;
    themeButton.setAttribute('aria-label', `Color theme: ${title}. Switch to ${next}.`);
  }
  applyTheme();
  themeButton.addEventListener('click', () => {
    theme = themes[(themes.indexOf(theme)+1)%themes.length];
    try { localStorage.setItem('portfolio-theme',theme); } catch {}
    applyTheme();
  });
})();
