/* обложка «Моргнул»: 2026 (K03) → веки (K04) → 3026 (K05). Само при открытии, повтор по нажатию. */
const cover = document.getElementById('cover'), eye = document.getElementById('eye');
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
let blinking = false;
const wait = ms => new Promise(r => setTimeout(r, ms));
async function blink(first) {
  if (blinking || still) return; blinking = true;
  cover.classList.remove('is36'); eye.classList.remove('s36', 'closed', 'opening'); eye.classList.add('s26');
  await wait(first ? 1900 : 1500);           // 2026: такси летит на него, горит DON'T WALK
  eye.classList.add('closed');               // веки смыкаются
  await wait(560);                           // темнота, гудок оборвался
  eye.classList.remove('s26'); eye.classList.add('s36'); void eye.offsetWidth;
  eye.classList.add('opening'); eye.classList.remove('closed');   // открыл глаза — 3026
  await wait(120); cover.classList.add('is36');                  // год и светофор меняются
  await wait(800); eye.classList.remove('opening'); blinking = false;
}
const imgs = [...eye.querySelectorAll('img')];
const fix = new URLSearchParams(location.search).get('state');   // служебно для снимков: 26 | lid | 36
if (fix) { blinking = true;
  if (fix !== '36') { cover.classList.remove('is36'); eye.classList.remove('s36'); eye.classList.add('s26'); }
  if (fix === 'lid') eye.classList.add('closed');
} else Promise.all(imgs.map(i => i.decode ? i.decode().catch(()=>{}) : 0)).then(() => blink(true));
cover.addEventListener('click', () => blink(false));



/* Страница собирается из данных: js/shots.js (кадры) и js/ready.js (что уже отрендерено). */
const tc = s => '00:' + String(Math.floor(s)).padStart(2, '0');
const sec = s => s.toFixed(1).replace('.', ',');                 // время из сценария: 15,8
const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];

/* ролик целиком: плеер, когда файл готов; до этого кадр блокинга и честная подпись */
if ($('#reel')) {
$('#reel').innerHTML = REEL_READY
  ? '<div class="frame34"><video src="media/reel_v3.mp4" poster="media/reel_v3.jpg" width="720" height="960" controls playsinline preload="metadata"></video></div>'
  : '<div class="frame34"><img src="media/v3/K13.jpg" width="720" height="960" alt="Кадр 3D-блокинга: Артём отшатнулся от края, люди шагают по плиткам"></div>';
if ($('#reelNote')) $('#reelNote').innerHTML = REEL_READY
  ? '40&nbsp;секунд из&nbsp;3D-блокинга, со&nbsp;звуком. Генерация заменит картинку, монтаж останется.'
  : '40&nbsp;секунд, 25&nbsp;планов, три части. Ролик из&nbsp;3D-блокинга монтируем, он&nbsp;встанет сюда.';
}

/* лента раскадровки */
for (const box of $$('.strip')) {
  const n = +box.dataset.part, list = BOARD.filter(s => s.b === n);
  box.innerHTML = `
    <div class="wrap strip-head">
      <h3 class="h-m" id="h-b${n}"><span class="tc">${box.dataset.time}</span>${box.dataset.title}</h3>
      <div class="nav"><button type="button" data-dir="-1" aria-label="Назад по ленте">←</button><button type="button" data-dir="1" aria-label="Вперёд по ленте">→</button></div>
    </div>
    <ul class="reelstrip" tabindex="0" aria-labelledby="h-b${n}">${list.map(s => `
      <li class="fr${s.lids ? ' lids' : ''}">
        <button type="button" class="zoom" aria-label="Открыть крупно: ${s.h}"><img src="media/v5/${s.i}.jpg" width="${s.ok ? 834 : 1086}" height="${s.ok ? 1112 : 1448}" loading="lazy" alt="${s.h}. ${s.p}"></button>
        <p class="fr-t"><span class="tc">${sec(s.t)}&nbsp;с</span>${s.ok ? '<span class="ok">снято</span>' : ''}</p>
        <h4>${s.h}</h4><p>${s.p}</p>
      </li>`).join('')}</ul>`;
  const ul = $('.reelstrip', box), btn = $$('.nav button', box);
  let goal = 0, at = 0;                              // частые нажатия считаем от цели, а не от места на полпути
  const step = d => {
    const w = $('.fr', ul).offsetWidth + 24, now = performance.now();
    goal = Math.max(0, Math.min(ul.scrollWidth - ul.clientWidth, (Math.round((now - at < 900 ? goal : ul.scrollLeft) / w) + d) * w)); at = now;
    ul.scrollTo({left: goal, behavior: still ? 'auto' : 'smooth'});
  };
  btn.forEach(b => b.addEventListener('click', () => step(+b.dataset.dir)));
  ul.addEventListener('keydown', e => { if (e.target !== ul) return; const d = {ArrowRight: 1, ArrowLeft: -1}[e.key]; if (d) { e.preventDefault(); step(d); } });
  const ends = () => { btn[0].disabled = ul.scrollLeft < 8; btn[1].disabled = ul.scrollLeft > ul.scrollWidth - ul.clientWidth - 8; };
  ul.addEventListener('scroll', ends, {passive: true}); addEventListener('resize', ends); ends();
}

/* глава «кадр → блокинг → клип» */
const loop = (src, poster, label, btn) => `<video src="${src}" poster="${poster}" width="720" height="960" muted loop playsinline preload="metadata" aria-label="${label}"></video>${btn}`;
$('#chain').innerHTML = CHAIN.map((s, k) => {
  const ready = s.old || V3_READY.includes(s.v3);
  const b = s.old ? `media/${s.old}` : `media/v3/${s.v3}`, bp = s.old ? b + '_poster.jpg' : b + '.jpg';
  return `<section class="step w${s.w}${s.g ? ' three' : ''}" data-t="${s.t}" aria-labelledby="st${k}">
    <div class="step-in">
      <div class="step-text"><p class="tc">${sec(s.t)}–${sec(s.e)}&nbsp;с</p><h3 class="h-m" id="st${k}">${s.h}</h3><p class="step-p">${s.p}</p></div>
      <figure><div class="frame34"><img src="media/${s.i}.jpg" width="1086" height="1448" loading="lazy" alt="Кадр раскадровки: ${s.h}"></div><figcaption>Кадр</figcaption></figure>
      <figure><div class="frame34">${ready
        ? loop(b + '.mp4', bp, '3D-блокинг: ' + s.h, '<button class="snd pause" type="button">Пауза</button>')
        : `<img src="${bp}" width="720" height="960" loading="lazy" alt="Черновик 3D-блокинга: ${s.h}">`}</div><figcaption>Блокинг${ready ? '' : ', черновик'}</figcaption></figure>
      ${s.g ? `<figure><div class="frame34">${loop(`media/${s.g}.mp4`, `media/${s.g}_poster.jpg`, 'Готовый клип: ' + s.h, '<button class="snd sound" type="button" aria-pressed="false">Звук</button>')}</div><figcaption>Клип</figcaption></figure>` : ''}
    </div></section>`;
}).join('');

/* Прокрутка: какой кадр главы сверху, время на светофоре, мир 2026/3026. Видео играют только в верхнем кадре. */
const ped = $('#pedTime'), chain = $('#chain'), steps = $$('.step'), secs = $$('.sec, .step');
let ticking = false, active = null, paused = still;
const pinned = () => getComputedStyle(steps[0]).position === 'sticky';
function playActive() {
  steps.forEach(s => $$('video', s).forEach(v => { if (s === active && !paused) v.play().catch(() => {}); else v.pause(); }));
}
function upd() {
  ticking = false;
  const mid = innerHeight * 0.5, cr = chain.getBoundingClientRect();
  const rects = steps.map(s => s.getBoundingClientRect());
  let top = null;
  if (cr.top < mid && cr.bottom > mid) rects.forEach((r, k) => { if (r.top < mid && r.bottom > mid * .4) top = steps[k]; });
  if (top !== active) { active = top; playActive(); }
  if (top) ped.textContent = tc(+top.dataset.t); else if (cr.top >= mid) ped.textContent = '00:00'; else ped.textContent = '00:40';
  const cur = top || secs.find(x => { const r = x.getBoundingClientRect(); return r.top <= mid && r.bottom > mid; });
  document.body.classList.toggle('in3026', !!cur && cur.classList.contains('w3026'));
  document.body.classList.toggle('in-chain', !!top);
  document.body.classList.toggle('at-cover', cover.getBoundingClientRect().bottom > innerHeight * 0.4);
}
addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(upd); } }, {passive: true});
addEventListener('resize', upd); upd();
/* с клавиатуры: фокус в накрытом кадре возвращает страницу к нему */
chain.addEventListener('focusin', e => {
  const s = e.target.closest('.step'); if (!s || s === active || !pinned()) return;
  const y = chain.getBoundingClientRect().top + scrollY + steps.slice(0, steps.indexOf(s)).reduce((a, x) => a + x.offsetHeight + parseFloat(getComputedStyle(x).marginBottom), 0);
  requestAnimationFrame(() => scrollTo({top: y + 2, behavior: 'instant'}));
});

/* кнопки видео и кадр крупно */
const lb = $('#lb'), lbimg = $('#lbimg'), lbcap = $('#lbcap');
document.addEventListener('click', e => {
  const z = e.target.closest('.zoom');
  if (z) { const im = $('img', z); lbimg.src = im.src; lbimg.alt = im.alt; lbcap.textContent = im.alt; lb.showModal(); return; }
  if (e.target.closest('.lb-x') || e.target === lb) { lb.close(); return; }
  if (e.target.closest('.pause')) {
    paused = !paused; $$('.pause').forEach(b => b.textContent = paused ? 'Играть' : 'Пауза'); playActive(); return;
  }
  const snd = e.target.closest('.sound');
  if (snd) {
    const v = $('video', snd.parentElement), on = v.muted;
    $$('.sound').forEach(b => { $('video', b.parentElement).muted = true; b.setAttribute('aria-pressed', 'false'); });
    v.muted = !on; snd.setAttribute('aria-pressed', String(on));
    if (on) { v.currentTime = 0; v.play().catch(() => {}); }
  }
});
if (paused) $$('.pause').forEach(b => b.textContent = 'Играть');
