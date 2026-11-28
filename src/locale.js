import { signs } from './signs.js';
import { copy } from './editorial.js';
import { zodiacFor, starts } from './zodiac-date.js';

const savedLanguage = localStorage.getItem('zodiac-language');
export let lang = ['en','vi'].includes(savedLanguage) ? savedLanguage : (/^vi\b/i.test(navigator.language) ? 'vi' : 'en');
export const tr = (en,vi) => lang === 'vi' ? vi : en;
export const name = s => tr(s.name,s.vi);
export const art = s => './src/art/'+s.id+'.webp';
export const landscape = s => './src/art/worlds/'+s.id+'.webp';
export const elementName = key => tr(key,({All:'Tất cả',Fire:'Lửa',Earth:'Đất',Air:'Khí',Water:'Nước'})[key]);
export const modeName = key => tr(key,({Cardinal:'Tiên phong',Fixed:'Kiên định',Mutable:'Linh hoạt'})[key]);
export const rulerName = key => tr(key,({Mars:'Sao Hỏa',Venus:'Sao Kim',Mercury:'Sao Thủy',Moon:'Mặt Trăng',Sun:'Mặt Trời',Jupiter:'Sao Mộc',Saturn:'Sao Thổ'})[key]);
export function dates(s) {
  const index = signs.indexOf(s);
  const point = key => new Date(Date.UTC(2000,Math.floor(key/100)-1,key%100));
  const end = point(starts[(index+1)%12]);
  end.setUTCDate(end.getUTCDate()-1);
  const format = new Intl.DateTimeFormat(lang,{month:'short',day:'numeric',timeZone:'UTC'});
  return format.format(point(starts[index]))+' – '+format.format(end);
}
export function details(s) {
  const [title,myth,traits,traitsVi,fact,factVi,friend,friendVi,work,workVi] = copy[signs.indexOf(s)];
  return {title:tr(s.title,title),myth:tr(s.story,myth),traits:tr(traits,traitsVi),fact:tr(fact,factVi),friend:tr(friend,friendVi),work:tr(work,workVi)};
}

const labels = {
  '.skip': ['Skip to the zodiac atlas','Đến thẳng bản đồ hoàng đạo'],
  '.header nav a:nth-child(1)': ['Observatory','Đài quan sát'],
  '.header nav a:nth-child(2)': ['Zodiac Atlas','Bản đồ hoàng đạo'],
  '.header nav a:nth-child(3)': ['Star Lore','Thần thoại'],
  '.header nav a:nth-child(4)': ['Tools','Công cụ'],
  '.intro .eyebrow b': ['Interactive celestial atlas','Bản đồ sao tương tác'],
  '.intro-copy': ['Journey through the twelve signs, where ancient myths and distant stars share the same sky.','Du hành qua mười hai cung hoàng đạo, nơi mỗi chòm sao mang theo một câu chuyện thần thoại.'],
  '.primary span': ['Explore the atlas','Khám phá bản đồ'],
  '.wheel-open span': ['Open star wheel','Mở vòng hoàng đạo'],
  '.atlas > .eyebrow b': ['The twelve signs','Mười hai cung'],
  '#wheel-title': ['The star wheel','Vòng hoàng đạo'],
  '.leo-link-label': ['Explore the Leo chapter','Khám phá cung Sư Tử'],
  '.to-top': ['Return to the observatory','Về đài quan sát']
};
function staticCopy() {
  document.documentElement.lang = lang;
  for (const [selector,values] of Object.entries(labels)) {
    document.querySelector(selector).textContent = tr(...values);
  }
  document.querySelector('#atlas-title').innerHTML = tr('The Zodiac <em>Atlas</em>','Bản đồ <em>hoàng đạo</em>');
  document.querySelector('.dreamscape img').alt = tr('A marble head encircled by bronze planetary rings floats above a moonlit sea.','Một đầu tượng cẩm thạch lơ lửng trên biển đêm, giữa những vòng quỹ đạo bằng đồng.');
  document.querySelector('.header nav').ariaLabel = tr('Main navigation','Điều hướng chính');
  document.querySelector('.sign-index').ariaLabel = tr('Jump to a sign','Đi đến một cung');
  document.querySelector('.wheel').ariaLabel = tr('Interactive zodiac wheel','Vòng hoàng đạo tương tác');
  document.querySelector('.wheel-close').ariaLabel = tr('Close star wheel','Đóng vòng hoàng đạo');
  document.querySelector('.scene-controls').ariaLabel = tr('Celestial scenes','Các cảnh trời sao');
  document.querySelector('.scene-prev').ariaLabel = tr('Previous scene','Cảnh trước');
  document.querySelector('.scene-next').ariaLabel = tr('Next scene','Cảnh sau');
  document.title = tr('Zodiac Odyssey — A Celestial Atlas','Zodiac Odyssey — Bản đồ hoàng đạo');
  document.querySelector('.filters').ariaLabel = tr('Filter by element','Lọc theo nguyên tố');
}
const rhythms = {
  Fire:['directness and initiative','sự thẳng thắn và chủ động'],
  Earth:['patience and continuity','sự kiên nhẫn và ổn định'],
  Air:['ideas and conversation','ý tưởng và trò chuyện'],
  Water:['feeling and trust','cảm xúc và lòng tin']
};
function renderTools() {
  const section = document.querySelector('#tools');
  const value = section.querySelector('input')?.value ?? '';
  const previous = [...section.querySelectorAll('select')].map(node => node.value);
  const options = signs.map(s=>'<option value="'+s.id+'">'+name(s)+'</option>').join('');
  section.innerHTML = '<h2>'+tr('Explore <em>your signs</em>','Khám phá <em>cung của bạn</em>')+'</h2><div class="tool-grid"><form class="panel"><h3>'+tr('Find your zodiac','Tìm cung hoàng đạo')+'</h3><label>'+tr('Birth date','Ngày sinh')+'<input type="date" required></label><button class="secondary">'+tr('Find my sign','Tra cứu')+'</button><output aria-live="polite"></output><p>'+tr('Dates are approximate. An exact astrological calculation near a boundary may require birth time and location. Your date stays on this page.','Mốc ngày chỉ mang tính gần đúng. Nếu sinh vào ngày giao cung, phép tính chiêm tinh chính xác có thể cần giờ và nơi sinh. Ngày sinh chỉ được xử lý trên trang này.')+'</p></form><div class="panel"><h3>'+tr('Compatibility','Đối chiếu hai cung')+'</h3><label>'+tr('First sign','Cung thứ nhất')+'<select>'+options+'</select></label><label>'+tr('Second sign','Cung thứ hai')+'<select>'+options+'</select></label><div class="comparison" aria-live="polite"></div><p>'+tr('These traditional interpretations are cultural readings. Scientific evidence does not support using them to predict relationships.','Đây là cách diễn giải theo truyền thống chiêm tinh. Khoa học không có bằng chứng ủng hộ việc dùng chúng để dự đoán các mối quan hệ.')+'</p></div></div>';
  const input = section.querySelector('input');
  const output = section.querySelector('output');
  input.value = value;
  function showDate() {
    const s = zodiacFor(input.value);
    output.innerHTML = s ? '<strong class="glyph">'+s.symbol+'︎</strong> <a class="source" href="#sign/'+s.id+'">'+name(s)+'</a> · '+elementName(s.element)+'<br>'+details(s).traits : '';
  }
  section.querySelector('form').onsubmit = event => { event.preventDefault(); showDate(); };
  input.oninput = showDate;
  if (value) showDate();

  const selects = [...section.querySelectorAll('select')];
  selects.forEach((node,i) => { node.value = previous[i] || signs[i+2].id; node.onchange = compare; });
  function compare() {
    const [a,b] = selects.map(node => signs.find(s=>s.id === node.value));
    const same = a.element === b.element;
    const rhythm = s=>tr(...rhythms[s.element]);
    const lines = [
      [tr('Communication','Giao tiếp'), same ? tr('Both respond to '+rhythm(a)+'.','Cả hai đều dễ đồng điệu qua '+rhythm(a)+'.') : tr(name(a)+' favors '+rhythm(a)+', while '+name(b)+' favors '+rhythm(b)+'.',name(a)+' thiên về '+rhythm(a)+', còn '+name(b)+' coi trọng '+rhythm(b)+'.')],
      [tr('Friendship','Tình bạn'),details(a).friend+' · '+details(b).friend],
      [tr('Romance','Tình cảm'),same ? tr('A familiar rhythm may make closeness feel natural.','Nhịp điệu quen thuộc có thể giúp hai người dễ gần gũi.') : tr('Share what makes each person feel cared for before assuming you express affection the same way.','Hãy chia sẻ điều khiến mỗi người thấy được quan tâm vì hai người có thể bày tỏ tình cảm theo những cách khác nhau.')],
      [tr('Collaboration','Hợp tác'),details(a).work+' · '+details(b).work],
      [tr('Shared themes and differences','Điểm chung và khác biệt'),same ? tr('Shared element: '+elementName(a.element)+'. Their modes are '+modeName(a.modality)+' and '+modeName(b.modality)+'.','Cùng nguyên tố '+elementName(a.element)+'. Tính chất của hai cung lần lượt là '+modeName(a.modality)+' và '+modeName(b.modality)+'.') : tr('Different elements: '+elementName(a.element)+' and '+elementName(b.element)+'.','Hai nguyên tố khác nhau: '+elementName(a.element)+' và '+elementName(b.element)+'.')]
    ];
    section.querySelector('.comparison').innerHTML = '<div class="connection" aria-hidden="true"><span class="glyph">'+a.symbol+'︎</span><i></i><span class="glyph">'+b.symbol+'︎</span></div><dl>'+lines.map(([label,content])=>'<dt><strong>'+label+'</strong></dt><dd>'+content+'</dd>').join('')+'</dl>';
  }
  compare();
}
let loreObserver;
function renderLore() {
  loreObserver?.disconnect();
  document.querySelector('#lore').innerHTML = '<h2>'+tr('Where sky meets <em>story</em>','Nơi bầu trời gặp <em>huyền thoại</em>')+'</h2><h3>'+tr('Astronomy and astrology','Thiên văn và chiêm tinh')+'</h3><p>'+tr('A constellation is one of 88 regions defined by the International Astronomical Union. Star figures vary across cultures. The ecliptic is the Sun’s apparent yearly path against the stars, seen from Earth.','Chòm sao là một trong 88 vùng trời do Liên đoàn Thiên văn Quốc tế xác định. Các nền văn hóa nối sao thành những hình khác nhau. Hoàng đạo là đường đi biểu kiến của Mặt Trời trên nền sao trong một năm khi nhìn từ Trái Đất.')+'</p><p>'+tr('Babylonian skywatching informed the historical zodiac. The Western tropical system divides the ecliptic into twelve equal 30° signs from the March equinox. Constellations span unequal stretches, including Ophiuchus along the ecliptic. Earth’s axial precession gradually shifts the equinox against the stars. Astrology is a cultural tradition whose personality and forecasting claims lack scientific validation.','Truyền thống quan sát bầu trời ở Babylon đã góp phần hình thành hệ hoàng đạo. Chiêm tinh nhiệt đới phương Tây chia hoàng đạo thành mười hai cung bằng nhau, mỗi cung 30°, bắt đầu tại điểm xuân phân tháng Ba. Các chòm sao chiếm những đoạn dài ngắn khác nhau và đường hoàng đạo còn đi qua chòm Xà Phu. Tuế sai của trục Trái Đất khiến điểm xuân phân dịch dần so với nền sao. Chiêm tinh là một truyền thống văn hóa và các nhận định về tính cách hay dự đoán tương lai chưa được khoa học xác nhận.')+'</p><p><a class="source" href="https://www.iau.org/IAU/IAU/Astronomy-FAQs/Constellations.aspx">'+tr('IAU constellation guide','Danh mục chòm sao của IAU')+'</a> · <a class="source" href="https://pwg.gsfc.nasa.gov/stargaze/Sprecess.htm">'+tr('NASA on precession','NASA giải thích tuế sai')+'</a></p><h3>'+tr('Mythology journey','Hành trình thần thoại')+'</h3><p><a class="source" href="https://www.theoi.com/Text/HyginusAstronomica2.html">Hyginus, <i>Astronomica</i></a> · <a class="source" href="https://www.theoi.com/Text/AratusPhaenomena.html">Aratus, <i>Phaenomena</i></a></p>'+signs.map(s=>'<article class="myth" style="--accent:'+s.color+'"><img loading="lazy" decoding="async" src="'+art(s)+'" alt=""><div><a href="#sign/'+s.id+'" class="eyebrow">'+name(s)+'</a><h3>'+details(s).title+'</h3><p>'+details(s).myth+'</p></div></article>').join('');
  loreObserver = new IntersectionObserver(entries=>entries.forEach(entry=>{
    if (entry.isIntersecting) {entry.target.classList.add('in-view');loreObserver.unobserve(entry.target);}
  }),{threshold:.22});
  document.querySelectorAll('.myth').forEach(node=>loreObserver.observe(node));
}

export function setupLocale(onChange) {
  const select = document.querySelector('#language');
  select.value = lang;
  function render() { staticCopy(); renderTools(); renderLore(); onChange(); }
  select.onchange = () => {lang = select.value;localStorage.setItem('zodiac-language',lang);render();};
  render();
}
