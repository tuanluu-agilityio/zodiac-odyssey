import { dates, elementName, lang, modeName, name, rulerName } from './locale.js';

const text = {
  en: {
    back: 'Return to the atlas',
    title: 'The celestial lion',
    lead: 'Look for the curve of a mane in the night sky. At its base shines Regulus, the heart of the lion.',
    dates: 'Tropical dates',
    element: 'Element',
    mode: 'Modality',
    ruler: 'Traditional ruler',
    mythology: 'Greek mythology',
    mythTitle: 'The lion of Nemea',
    myth: 'The first task set for Heracles was to bring back the skin of the Nemean lion. In the Library attributed to Apollodorus, an arrow fails to pierce the animal’s hide. The lion retreats to a cave with two entrances. Heracles seals one, enters through the other and overcomes the beast with his arms.',
    mythSource: 'Read the ancient account',
    astronomy: 'Astronomy',
    chartTitle: 'Trace the constellation',
    sky: 'Find Regulus at the foot of the Sickle. The curve above it outlines the lion’s mane. At the opposite end, Denebola marks the tail. Between those points lies a patch of sky that also contains distant galaxies, including the Leo Triplet.',
    skySource: 'NASA’s guide to Leo',
    tradition: 'Traditional astrology',
    reading: 'Under the Sun',
    intro: 'In Western astrology, Leo belongs to the Sun and to fixed fire. Astrologers read this combination as sustained creative energy. These interpretations belong to a cultural tradition.',
    character: 'Strengths and challenges',
    characterText: 'The lion is associated with generosity and the courage to be seen. Pride is its familiar challenge, especially when sharing attention feels like giving something up.',
    friendship: 'Love and friendship',
    friendshipText: 'Loyalty often takes an expressive form in this reading. Celebrating a friend’s achievement or showing affection openly matters as much as receiving appreciation.',
    work: 'Work and creativity',
    workText: 'Performance, teaching and creative leadership are recurring themes. The common thread is having room to shape an idea and an audience with whom to share it.',
    adjacent: 'Adjacent signs',
    previous: 'Previous sign',
    next: 'Next sign'
  },
  vi: {
    back: 'Trở về bản đồ hoàng đạo',
    title: 'Sư tử giữa trời sao',
    lead: 'Tìm trên bầu trời đường cong phác nên chiếc bờm. Ở chân đường cong ấy, Regulus tỏa sáng nơi trái tim sư tử.',
    dates: 'Ngày theo hoàng đạo nhiệt đới',
    element: 'Nguyên tố',
    mode: 'Tính chất',
    ruler: 'Thiên thể chủ quản theo truyền thống',
    mythology: 'Thần thoại Hy Lạp',
    mythTitle: 'Sư tử xứ Nemea',
    myth: 'Trong chiến công đầu tiên, Heracles phải mang về bộ da sư tử xứ Nemea. Theo tác phẩm Bibliotheca thường được gán cho Apollodorus, mũi tên của chàng không xuyên nổi bộ da ấy. Con sư tử rút vào một hang đá có hai lối ra. Heracles bịt một lối, vào hang theo lối kia rồi dùng đôi tay khuất phục mãnh thú.',
    mythSource: 'Đọc bản kể cổ đại',
    astronomy: 'Thiên văn học',
    chartTitle: 'Lần theo các vì sao',
    sky: 'Hãy tìm Regulus ở chân nhóm sao Lưỡi Liềm. Đường cong phía trên vẽ nên chiếc bờm sư tử. Ở đầu kia của chòm sao, Denebola đánh dấu chóp đuôi. Vùng trời giữa hai sao còn có những thiên hà xa xôi, trong đó có nhóm ba thiên hà Leo Triplet.',
    skySource: 'Khám phá chòm Sư Tử cùng NASA',
    tradition: 'Chiêm tinh truyền thống',
    reading: 'Dưới ánh Mặt Trời',
    intro: 'Trong chiêm tinh phương Tây, Sư Tử thuộc nhóm Lửa, mang tính chất kiên định và do Mặt Trời chủ quản. Truyền thống này xem đó là biểu tượng của sức sáng tạo bền bỉ. Những chân dung dưới đây là cách diễn giải trong văn hóa chiêm tinh.',
    character: 'Điểm mạnh và thử thách',
    characterText: 'Hình tượng sư tử gắn với lòng hào phóng và sự can đảm khi đứng trước đám đông. Lòng kiêu hãnh cũng là một thử thách, nhất là những lúc cần nhường sự chú ý cho người khác.',
    friendship: 'Tình yêu và tình bạn',
    friendshipText: 'Trong cách luận giải này, Sư Tử thường bày tỏ tình cảm một cách nồng nhiệt. Niềm vui khi chúc mừng thành quả của bạn bè cũng quan trọng như cảm giác được người khác trân trọng.',
    work: 'Công việc và sáng tạo',
    workText: 'Biểu diễn, giảng dạy và dẫn dắt các dự án sáng tạo là những công việc thường gắn với hình tượng này. Điểm chung là cơ hội nuôi dưỡng ý tưởng riêng rồi chia sẻ với mọi người.',
    adjacent: 'Các cung liền kề',
    previous: 'Cung trước',
    next: 'Cung sau'
  }
};

const greekAccount = 'https://beta.perseus.tufts.edu/urn%3Acts%3AgreekLit%3Atlg0548.tlg001.perseus-eng2/section%3A2.5.1/';
const skyGuide = 'https://science.nasa.gov/solar-system/skywatching/night-sky-network/celestial-wonders-in-leo/';

function solarMark() {
  return `<svg class="solar-mark" aria-hidden="true" viewBox="0 0 48 48" fill="none">
    <circle cx="24" cy="24" r="10" stroke="currentColor"/>
    <circle cx="24" cy="24" r="3" fill="currentColor"/>
    <path d="M24 2v7m0 30v7M2 24h7m30 0h7M8.4 8.4l5 5m21.2 21.2 5 5M8.4 39.6l5-5m21.2-21.2 5-5" stroke="currentColor"/>
  </svg>`;
}

export function renderLeo(sign, renderChart, previous, next) {
  const t = text[lang];
  const facts = [
    [t.dates, dates(sign)],
    [t.element, elementName(sign.element)],
    [t.mode, modeName(sign.modality)],
    [t.ruler, rulerName(sign.ruler)]
  ];
  // Follow the body from the tail to the heart, then the curve of the mane.
  const pathOrder = ['Denebola', 'Zosma', 'Regulus', 'Algieba', 'Adhafera', 'Rasalas'];
  const chartSign = { ...sign, stars: pathOrder.map(label => sign.stars.find(star => star.label === label)) };
  return `<div class="leo-experience">
    <header class="leo-opening">
      <a class="leo-back" href="#atlas">${t.back}</a>
      <div class="leo-opening-copy">
        <p class="leo-kicker"><span class="glyph" aria-hidden="true">${sign.symbol}&#xfe0e;</span>${t.title}</p>
        <h3 tabindex="-1">${name(sign)}</h3>
        <p class="leo-lead">${t.lead}</p>
      </div>
    </header>
    <dl class="leo-facts">${facts.map(([label,value]) => `<div><dt>${label}</dt><dd>${value}</dd></div>`).join('')}</dl>
    <section class="leo-sky" aria-labelledby="leo-chart-title">
      <div class="leo-sky-copy">
        <p class="leo-kicker">${t.astronomy}</p>
        <h4 id="leo-chart-title">${t.chartTitle}</h4>
        <p>${t.sky}</p>
        <a class="leo-source" href="${skyGuide}">${t.skySource}</a>
      </div>
      <div class="leo-chart">${renderChart(chartSign)}</div>
    </section>
    <section class="leo-myth" aria-labelledby="leo-myth-title">
      <div class="leo-chapter-title">
        <p class="leo-kicker">${t.mythology}</p>
        <h4 id="leo-myth-title">${t.mythTitle}</h4>
      </div>
      <div>
        <p>${t.myth}</p>
        <a class="leo-source" href="${greekAccount}">${t.mythSource}</a>
      </div>
    </section>
    <section class="leo-reading" aria-labelledby="leo-reading-title">
      <div class="leo-reading-heading">
        ${solarMark()}
        <div><p class="leo-kicker">${t.tradition}</p><h4 id="leo-reading-title">${t.reading}</h4></div>
      </div>
      <p class="leo-reading-intro">${t.intro}</p>
      <div class="leo-interpretations">${[[t.character,t.characterText],[t.friendship,t.friendshipText],[t.work,t.workText]].map(([heading,body]) => `<section><h5>${heading}</h5><p>${body}</p></section>`).join('')}</div>
    </section>
    <nav class="sign-pages leo-pages" aria-label="${t.adjacent}">
      <a href="#sign/${previous.id}"><small>${t.previous}</small>${name(previous)}</a>
      <a href="#sign/${next.id}"><small>${t.next}</small>${name(next)}</a>
    </nav>
  </div>`;
}
