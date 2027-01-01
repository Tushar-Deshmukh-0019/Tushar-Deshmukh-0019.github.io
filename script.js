const $ = s => document.querySelector(s);
const $$ = s => document.querySelectorAll(s);

// Theme switch, remembered between visits
const root = document.documentElement, themeBtn = $('#theme');
const isDark = () => root.dataset.theme ? root.dataset.theme === 'dark'
  : matchMedia('(prefers-color-scheme: dark)').matches;
const label = () => themeBtn.textContent = isDark() ? 'Light theme' : 'Dark theme';
try { const t = localStorage.getItem('theme'); if (t) root.dataset.theme = t; } catch {}
label();
themeBtn.onclick = () => {
  root.dataset.theme = isDark() ? 'light' : 'dark';
  try { localStorage.setItem('theme', root.dataset.theme); } catch {}
  label();
};

// Project filters
$('#filters').hidden = false;
$$('#filters button').forEach(b => b.onclick = () => {
  $$('#filters button').forEach(x => x.setAttribute('aria-pressed', x === b));
  $$('article').forEach(a => a.hidden = b.dataset.f !== '' && !a.dataset.tags.split(' ').includes(b.dataset.f));
});

// SnapClass simulation: photo, teacher review, CSV export
$('#demo').hidden = false;
const seats = [1, 2, 3, 4, 5, 6].map(n => {
  const b = document.createElement('button');
  b.type = 'button';
  b.disabled = true;
  b.onclick = () => { mark(b, b.getAttribute('aria-pressed') !== 'true'); count(); };
  $('#seats').append(b);
  mark(b, false, n);
  return b;
});
function mark(b, present, n) {
  if (n) b.dataset.n = n;
  b.setAttribute('aria-pressed', present);
  b.textContent = `Student ${b.dataset.n}: ${present ? 'present' : 'absent'}`;
}
function count() {
  const p = seats.filter(b => b.getAttribute('aria-pressed') === 'true').length;
  $('#status').textContent = `${p} of 6 present. Tap a student to correct the result before export.`;
}
$('#snap').onclick = () => {
  const away = Math.floor(Math.random() * 6);
  seats.forEach((b, i) => { b.disabled = false; mark(b, i !== away); });
  $('#csv').disabled = false;
  count();
};
$('#csv').onclick = () => {
  const rows = seats.map(b => `Student ${b.dataset.n},${b.getAttribute('aria-pressed') === 'true' ? 'Present' : 'Absent'}`);
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([['Name,Status', ...rows].join('\n')], { type: 'text/csv' }));
  a.download = 'attendance-demo.csv';
  a.click();
  URL.revokeObjectURL(a.href);
};

// Copy email
$('#copy').onclick = async () => {
  const email = 'deshmukhtushar133@gmail.com';
  try { await navigator.clipboard.writeText(email); $('#copied').textContent = 'Copied'; }
  catch { $('#copied').textContent = 'Copy failed. Select the address below.'; }
};

// Highlight the section being read
const seen = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) $$('nav a').forEach(a => a.classList.toggle('on', a.hash === '#' + e.target.id));
}), { rootMargin: '-30% 0px -60% 0px' });
$$('[id="projects"],#skills,#achievements,#contact').forEach(s => seen.observe(s));
