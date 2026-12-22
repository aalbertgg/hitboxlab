(() => {
  const panel = document.querySelector('.shop-panel');
  const link = document.querySelector('.shop-link');
  if (!panel || !link) return;

  const end = Date.parse(panel.querySelector('time').dateTime);
  const label = panel.querySelector('[data-remaining]');
  const en = document.documentElement.lang.startsWith('en');
  let timer;
  function refresh() {
    clearTimeout(timer);
    const left = end - Date.now();
    const active = left > 0;
    panel.hidden = link.hidden = !active;
    if (!active) return;

    const [unit, singular, plural] = left >= 86400000
      ? [86400000, en ? 'day' : 'día', en ? 'days' : 'días']
      : left >= 3600000
        ? [3600000, en ? 'hour' : 'hora', en ? 'hours' : 'horas']
        : [60000, 'min', 'min'];
    const n = Math.floor(left / unit);
    const value = n + ' ' + (n === 1 ? singular : plural);
    label.textContent = n === 0 ? (en ? 'Less than 1 min left' : 'Queda menos de 1 min')
      : en ? value + ' left' : (n === 1 ? 'Queda ' : 'Quedan ') + value;
    timer = setTimeout(refresh, Math.min(60000, left, left % unit + 1));
  }
  refresh();
  window.addEventListener('pageshow', refresh);
  document.addEventListener('visibilitychange', refresh);

  const buttons = panel.querySelectorAll('.shop-packs button');
  const description = panel.querySelector('#packtext');
  const standard = description.textContent;
  buttons.forEach((button, index) => {
    button.addEventListener('click', () => {
      buttons.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
      panel.querySelector('[data-extra]').hidden = index === 0;
      description.textContent = index === 0 ? standard : description.dataset.mega;
    });
  });
})();
