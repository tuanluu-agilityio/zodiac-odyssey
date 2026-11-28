import { elements, findSign, neighbor, signs } from './signs.js';
import { drawSky } from './sky.js';
import { setupLocale, tr, name, art, landscape, dates, elementName, modeName, rulerName, details } from './locale.js';
import { renderLeo } from './leo.js';
import { setupAudio, setSoundscape, playStar } from './audio.js';
const wheel = document.querySelector('.wheel');
const caption = document.querySelector('.wheel-caption p');
const grid = document.querySelector('.sign-grid');
const filters = document.querySelector('.filters');
const dossier = document.querySelector('.dossier');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
let filter = 'All';

const ticks = Array.from({ length: 144 }, (_, i) => {
  const length = i % 12 === 0 ? 16 : i % 3 === 0 ? 9 : 4;
  return `<path d="M250 14v${length}" transform="rotate(${i * 2.5} 250 250)" opacity="${i % 3 === 0 ? '.72' : '.34'}"/>`;
}).join('');
const rays = signs.map((_, i) => `<path d="M250 34v75" transform="rotate(${i * 30 + 15} 250 250)"/>`).join('');
wheel.innerHTML = `<svg viewBox="0 0 500 500" class="dial" aria-hidden="true">
<defs><radialGradient id="well"><stop stop-color="#292033"/><stop offset=".7" stop-color="#10101e"/><stop offset="1" stop-color="#101018"/></radialGradient><radialGradient id="sun"><stop stop-color="#fff6d5"/><stop offset=".68" stop-color="#f6ce8b"/><stop offset="1" stop-color="#965a33"/></radialGradient><pattern id="grain" width="4" height="4" patternUnits="userSpaceOnUse"><path d="M0 1h4" stroke="#dfb986" opacity=".07"/></pattern></defs>
<circle cx="250" cy="250" r="244" fill="url(#well)" stroke="#c29c68"/><circle cx="250" cy="250" r="243" fill="url(#grain)"/>
<g fill="none" stroke="#b18d5f">
${[239,218,210,149,141,126,111,91,65,42].map((r,i)=>`<circle cx="250" cy="250" r="${r}" opacity="${i<5 ? '.73':'.34'}"/>`).join('')}
${ticks}${rays}
<path d="M250 127v246m-123-123h246m-210-87 174 174m0-174L163 337" opacity=".3"/>
<ellipse cx="250" cy="250" rx="112" ry="40" transform="rotate(-32 250 250)" opacity=".45"/>
<ellipse cx="250" cy="250" rx="112" ry="40" transform="rotate(43 250 250)" opacity=".35"/>
</g>
<g class="orbits" fill="#e8c17d"><circle cx="187" cy="250" r="3"/><circle cx="250" cy="159" r="2"/><circle cx="361" cy="250" r="3"/></g>
<g fill="url(#sun)" class="sun"><path d="m250 188 8 48 28-22-22 28 48 8-48 8 22 28-28-22-8 48-8-48-28 22 22-28-48-8 48-8-22-28 28 22z"/><circle cx="250" cy="250" r="19"/></g>
</svg>${signs.map((s,i) => {
  const a=i*Math.PI/6;
  return `<a class="wheel-sign" href="#sign/${s.id}" aria-label="${name(s)}" style="--x:${50+36*Math.sin(a)}%;--y:${50-36*Math.cos(a)}%;--accent:${s.color}"><span class="glyph">${s.symbol}&#xfe0e;</span><small>${s.name.slice(0,3)}</small></a>`;
}).join('')}`;
const dialog = document.querySelector('.wheel-dialog');
let instrumentRequested = false;
document.querySelector('.wheel-open').addEventListener('click', () => {
  dialog.showModal();
  if (instrumentRequested) return;
  instrumentRequested = true;
  import('./instrument.js').then(({ mountInstrument }) => mountInstrument(wheel, motion)).catch(() => {
    // The SVG dial and its twelve links work independently of WebGL.
  });
});
document.querySelector('.wheel-close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => {
  if (event.target === dialog || event.target.closest('a[href^="#sign/"]')) dialog.close();
});
function updateCaption(target) {
  caption.textContent = target?.getAttribute('aria-label') ?? (findSign(location.hash) ? name(findSign(location.hash)) : tr('Select a sign to begin','Chọn một cung để bắt đầu'));
}
wheel.addEventListener('pointerover',e => updateCaption(e.target.closest('.wheel-sign')));
wheel.addEventListener('pointerleave',() => updateCaption());
wheel.addEventListener('focusin', e => updateCaption(e.target.closest('.wheel-sign')));
wheel.addEventListener('focusout', () => updateCaption());
const hero = document.querySelector('.hero');
const projection = hero.querySelector('.projection');
const sceneEntry = hero.querySelector('.scene-entry');
let scene = 0;
function renderScene() {
  const sign = signs[scene - 1];
  const disc = projection.querySelector('.projection-disc');
  projection.hidden = !sign;
  hero.classList.toggle('projecting', Boolean(sign));
  hero.querySelector('.dreamscape picture').hidden = Boolean(sign);
  hero.querySelector('figcaption i').textContent = sign ? details(sign).title : tr('The Tidal Oracle','Nhà tiên tri thủy triều');
  sceneEntry.href = sign ? '#sign/' + sign.id : '#atlas';
  sceneEntry.textContent = sign ? name(sign) : tr('View atlas','Xem bản đồ');
  if (sign) {
    projection.style.setProperty('--glow',sign.color);
    disc.style.backgroundImage = 'url("' + landscape(sign) + '")';
    disc.innerHTML = constellationOverlay(sign);
  }
}
function stepScene(step) {
  scene = (scene + step + signs.length + 1) % (signs.length + 1);
  renderScene();
  setSoundscape(signs[scene - 1]?.element);
}
hero.querySelector('.scene-prev').onclick = () => stepScene(-1);
hero.querySelector('.scene-next').onclick = () => stepScene(1);
function constellationOverlay(sign) {
  const points = sign.stars.map(star => star.x + ',' + star.y).join(' ');
  return `<svg class="celestial-trace" viewBox="0 0 100 100" aria-hidden="true" focusable="false"><polyline points="${points}" pathLength="1"/>${sign.stars.map(star => `<circle cx="${star.x}" cy="${star.y}" r="1.1"/>`).join('')}</svg>`;
}
drawSky(hero.querySelector('canvas'), motion);
drawSky(document.querySelector('.element-preview canvas'), motion);

const elementMarks = { All: '✧', Fire: '△', Earth: '◇', Air: '≋', Water: '▽' };
filters.innerHTML = elements.map(element => `<button type="button" data-element="${element}"><span aria-hidden="true">${elementMarks[element]}</span><b>${elementName(element)}</b></button>`).join('');
filters.addEventListener('click', e => {
  const button = e.target.closest('button');
  if (!button) return;
  filter = button.dataset.element;
  setSoundscape(filter);
  if (findSign(location.hash)) location.hash = 'atlas';
  else renderGrid();
});
function renderGrid() {
  const active = findSign(location.hash);
  for (const button of filters.children) button.setAttribute('aria-pressed',button.dataset.element === filter);
  grid.hidden = Boolean(active);
  const preview = document.querySelector('.element-preview');
  const summaries = {
    Fire: ['Embers · courage and initiative','Tàn lửa · can đảm và chủ động','#ef9b62'],
    Earth: ['Stone · patience and stability','Đá · kiên nhẫn và vững vàng','#a8c68b'],
    Air: ['Currents · conversation and ideas','Luồng khí · trò chuyện và ý tưởng','#c4b2ed'],
    Water: ['Tides · feeling and intuition','Thủy triều · cảm xúc và trực giác','#87bdec']
  };
  const chosen = summaries[filter];
  preview.hidden = Boolean(active) || !chosen;
  if (chosen) {
    preview.dataset.element = filter;
    preview.style.setProperty('--element-color',chosen[2]);
    preview.querySelector('p').textContent = tr(chosen[0],chosen[1]);
  }
  if (active) return;
  grid.innerHTML = signs.filter(s => filter === 'All' || s.element === filter).map(s => `
    <a class="sign-tile" href="#sign/${s.id}" data-element="${s.element}">
      <img loading="lazy" decoding="async" src="${landscape(s)}" width="358" height="358" alt="">
      ${constellationOverlay(s)}
      <span class="tile-element"><i></i>${elementName(s.element)}</span>
      <span class="tile-caption"><strong>${name(s)}</strong><small>${dates(s)}</small></span>
      <span class="tile-symbol glyph" aria-hidden="true">${s.symbol}&#xfe0e;</span>
    </a>`).join('');
}
function renderChart(sign) {
  const points = sign.stars.map(s => `${s.x},${s.y}`).join(' ');
  return `<div class="chart" role="group" aria-label="${tr("Constellation stars","Các sao của chòm")} ${name(sign)}">
  <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polyline points="${points}" pathLength="1"/></svg>
  ${sign.stars.map(({label,x,y},i) => `<button class="star" type="button" data-star="${i}" aria-label="${label}" aria-pressed="false" style="left:${x}%;top:${y}%">✦</button>`).join('')}
  </div><p class="star-label" aria-live="polite">${tr("Select a star to reveal its name","Chọn một sao để xem tên")}</p><small class="chart-note">${tr("Interpretive constellation diagram","Sơ đồ minh họa chòm sao")}</small>`;
}
function renderRoute(animate) {
  const sign = findSign(location.hash);
  renderGrid();
  const atHome = !location.hash || location.hash === '#home';
  setSoundscape(sign?.element ?? (atHome ? signs[scene - 1]?.element : filter));
  updateCaption();
  const sectionHash = sign ? '#atlas' : location.hash || '#home';
  for (const link of document.querySelectorAll('.header nav a')) {
    if (link.hash === sectionHash) link.setAttribute('aria-current','location');
    else link.removeAttribute('aria-current');
  }
  for (const link of document.querySelectorAll('.wheel-sign, .sign-index a')) {
    if (link.hash === location.hash) link.setAttribute('aria-current','true');
    else link.removeAttribute('aria-current');
  }
  dossier.hidden = !sign;
  if (!sign) {
    if (animate) {
      if (sectionHash === '#atlas') document.querySelector('#atlas-title').focus({preventScroll:true});
      document.getElementById(sectionHash.slice(1))?.scrollIntoView({block:'start'});
    }
    return;
  }
  const prev = neighbor(sign,-1), next = neighbor(sign,1);
  const content = details(sign);
  dossier.style.setProperty('--accent',sign.color);
  dossier.style.setProperty('--art','url("'+new URL(art(sign),document.baseURI).href+'")');
  dossier.innerHTML = sign.id === 'leo' ? renderLeo(sign, renderChart, prev, next) : `
    <header class="chapter-cover">
      <div class="chapter-intro"><a class="back" href="#atlas">${tr('Return to the atlas','Trở về bản đồ hoàng đạo')}</a>
        <p class="chapter-element"><span class="glyph" aria-hidden="true">${sign.symbol}&#xfe0e;</span>${elementName(sign.element)}</p>
        <h3 tabindex="-1">${name(sign)}</h3><p class="vietnamese" lang="${tr('vi','en')}">${tr(sign.vi,sign.name)}</p>
        <h4>${content.title}</h4><p>${content.myth}</p>
      </div>
      <img src="${landscape(sign)}" width="358" height="358" alt="">
    </header>
    <dl class="chapter-facts">${[[tr('Tropical dates','Khoảng ngày nhiệt đới'),dates(sign)],[tr('Element','Nguyên tố'),elementName(sign.element)],[tr('Modality','Tính chất'),modeName(sign.modality)],[tr('Traditional ruler','Thiên thể chủ quản'),rulerName(sign.ruler)]].map(([label,value]) => `<div><dt>${label}</dt><dd>${value}</dd></div>`).join('')}</dl>
    <div class="chapter-body">
      <section><h4>${tr('Astronomy','Thiên văn')}</h4><p>${content.fact}</p><div class="chart-frame">${renderChart(sign)}</div></section>
      <section><h4>${tr('Traditional astrology','Chiêm tinh truyền thống')}</h4>
        ${[[tr('Strengths and challenges','Điểm mạnh và thử thách'),content.traits],[tr('Relationships and friendship','Tình cảm và tình bạn'),content.friend],[tr('Career themes','Gợi ý nghề nghiệp'),content.work]].map(([label,description]) => `<h5>${label}</h5><p>${description}</p>`).join('')}
      </section>
    </div>
    <nav class="sign-pages" aria-label="${tr('Adjacent signs','Các cung liền kề')}"><a href="#sign/${prev.id}"><small>${tr('Previous sign','Cung trước')}</small>${name(prev)}</a><a href="#sign/${next.id}"><small>${tr('Next sign','Cung sau')}</small>${name(next)}</a></nav>`;
  if (animate) dossier.querySelector('h3').focus({ preventScroll:true });
  dossier.scrollIntoView({behavior:animate && !motion.matches ? 'smooth' : 'instant',block:'start'});
}
dossier.addEventListener('click',e => {
  const button = e.target.closest('[data-star]');
  if (!button) return;
  for (const star of dossier.querySelectorAll('.star')) star.setAttribute('aria-pressed',star === button);
  dossier.querySelector('.star-label').textContent = button.getAttribute('aria-label');
  playStar(Number(button.dataset.star));
});
document.addEventListener('click', event => {
  const link = event.target.closest('a[href^="#sign/"]');
  if (link?.hash === location.hash) renderRoute(true);
});
window.addEventListener('hashchange',() => renderRoute(true));
setupLocale(() => {
  renderScene();
  for (const [index,link] of [...wheel.querySelectorAll('a')].entries()) {
    link.ariaLabel = name(signs[index]);
    link.querySelector('small').textContent = signs[index].vi.split(' ').map(word=>word[0]).join('');
    if (document.documentElement.lang === 'en') link.querySelector('small').textContent = signs[index].name.slice(0,3);
  }
  document.querySelector('.sign-index > div').innerHTML = signs.map(s => `
    <a href="#sign/${s.id}"><span class="glyph" aria-hidden="true">${s.symbol}&#xfe0e;</span><span>${name(s)}</span></a>`).join('');
  for (const button of filters.children) {
    button.querySelector('b').textContent = button.dataset.element === 'All' ? tr('All signs','Tất cả') : elementName(button.dataset.element);
  }
  renderRoute(false);
  setupAudio();
});
