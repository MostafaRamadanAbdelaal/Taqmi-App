'use strict';
/* طقمي — تطبيق دولاب لوكال بالكامل.
   البيانات: صور القطع في IndexedDB على جهاز المستخدم، والإعدادات والسجل في localStorage.
   مفيش أي خادم ولا قاعدة بيانات أونلاين. */

/* ================= التصنيفات ================= */
// الطبقات: اللي هيتلبس تحت، الخارجي، السفلي، الكوتشي، الإكسسوار
var GROUPS = {
  innerTop:  { label: 'تحت الجاكيت', placeholder: '👕' },
  outerTop:  { label: 'جاكيت / بالطو', placeholder: '🧥' },
  bottom:    { label: 'بنطلون', placeholder: '👖' },
  shoes:     { label: 'كوتشي / جزمة', placeholder: '👟' },
  accessory: { label: 'إكسسوار', placeholder: '👜' }
};

var TYPES_BY_GROUP = {
  innerTop: [
    ['tshirt', 'تيشرت عادي'],
    ['shirt', 'قميص'],
    ['polo', 'بولو'],
    ['sweatshirt-light', 'سويت شيرت خفيف'],
    ['sweater', 'بلوفر'],
    ['hoodie-light', 'هودي خفيف'],
    ['longsleeve', 'تيشرت بكم طويل']
  ],
  outerTop: [
    ['jacket', 'جاكيت'],
    ['denim-jacket', 'جاكيت جينز'],
    ['leather-jacket', 'جاكيت جلد'],
    ['coat', 'بالطو / كوت'],
    ['hoodie', 'هودي تقيل'],
    ['sweatshirt', 'سويت شيرت تقيل'],
    ['overshirt', 'شميز / قميص خارجي'],
    ['blazer', 'بليزر'],
    ['cardigan', 'كارديجان'],
    ['hoodie-zip', 'هودي بسوستة'],
    ['vest', 'فيست / صديري']
  ],
  bottom: [
    ['jeans', 'بنطلون جينز'],
    ['pants', 'بنطلون قماش'],
    ['chinos', 'تشينو'],
    ['cargo', 'كارجو'],
    ['joggers', 'سويت بانتس'],
    ['shorts', 'شورت']
  ],
  shoes: [
    ['sneakers', 'كوتشي'],
    ['runner', 'كوتشي رياضي (رانر)'],
    ['classic-shoes', 'جزمة كلاسيك'],
    ['boots', 'بوت'],
    ['sandals', 'صندل'],
    ['slippers', 'سليبر خفيف']
  ],
  accessory: [
    ['cap', 'كاب'],
    ['watch', 'ساعة'],
    ['glasses', 'نظارة'],
    ['belt', 'حزام'],
    ['bag', 'شنطة']
  ]
};

var TYPE_LABELS = {};
Object.keys(TYPES_BY_GROUP).forEach(function (g) {
  TYPES_BY_GROUP[g].forEach(function (pair) { TYPE_LABELS[pair[0]] = pair[1]; });
});

var FIT_LABELS = {
  oversize: 'أوفر سايز',
  boxy: 'بوكس فيت',
  regular: 'عادي / ريجولار',
  slim: 'سليم فيت',
  skinny: 'سكيني',
  wideleg: 'وايد ليج',
  baggy: 'واسع / باجي',
  straight: 'مستقيم / ستريت',
  cropped: 'كروب',
  cargo: 'كارجو'
};

var FITS_BY_GROUP = {
  innerTop: ['oversize', 'boxy', 'regular', 'slim', 'skinny', 'cropped'],
  outerTop: ['oversize', 'boxy', 'regular', 'slim', 'cropped'],
  bottom: ['wideleg', 'baggy', 'straight', 'regular', 'slim', 'skinny', 'cargo'],
  shoes: [],
  accessory: []
};

var COLORS = [
  ['black', 'أسود', '#262626'],
  ['white', 'أبيض', '#ffffff'],
  ['offwhite', 'أوف وايت / كريمي', '#f1e7d0'],
  ['beige', 'بيج', '#d8c2a4'],
  ['grey', 'رمادي', '#9aa0a3'],
  ['charcoal', 'رمادي غامق', '#4b4f54'],
  ['navy', 'كحلي', '#24365e'],
  ['blue', 'أزرق', '#335fa3'],
  ['lightblue', 'أزرق فاتح / جينز', '#8fb4d9'],
  ['olive', 'زيتي', '#6c7143'],
  ['green', 'أخضر', '#2f6b46'],
  ['brown', 'بني', '#7a5230'],
  ['tan', 'جملي / هافان', '#c19a6b'],
  ['burgundy', 'عنابي / نبيتي', '#6e2434'],
  ['red', 'أحمر', '#b3312c'],
  ['mustard', 'أصفر خردلي', '#d29a26'],
  ['orange', 'برتقالي', '#dd7a35'],
  ['pink', 'وردي', '#e3a1b2'],
  ['purple', 'موف', '#6d5aa8'],
  ['multicolor', 'متعدد الألوان', '#8b8b8b']
];
var COLOR_LABELS = {}, COLOR_HEX = {};
COLORS.forEach(function (c) { COLOR_LABELS[c[0]] = c[1]; COLOR_HEX[c[0]] = c[2]; });

var REASON_LABELS = {
  washing: 'بتتغسل دلوقتي',
  dirty: 'بتتغسل / محتاجة غسيل',
  lent: 'مسلفها لحد',
  other: 'لسبب تاني'
};
var OCCASION_LABELS = {
  any: 'كل المناسبات', casual: 'كاجوال', formal: 'رسمي / كلاسيك', semiformal: 'سيمي فورمال',
  sport: 'رياضي', night: 'خروج بالليل', work: 'شغل / جامعة'
};
var SEASON_LABELS = { all: 'كل المواسم', summer: 'صيفي', winter: 'شتوي', between: 'بين المواسم' };
var MATERIAL_LABELS = {
  denim: 'جينز', leather: 'جلد', cotton: 'قطن', wool: 'صوف / تقيل',
  fabric: 'قماش رسمي', sport: 'خامة رياضية', other: 'أخرى'
};
var PATTERN_LABELS = {
  plain: 'سادة', striped: 'مخطط', checkered: 'مقلم / كاروهات',
  printed: 'مطبوع', patterned: 'منقوش'
};

/* ===== خرائط الأسماء بالإنجليزية (بتتفعّل حسب لغة الواجهة) ===== */
var LANG = 'ar'; // AR is default; updated from settings on init
var TYPE_LABELS_EN = {
  'tshirt': 'T-shirt', 'shirt': 'Shirt', 'polo': 'Polo', 'sweatshirt-light': 'Light sweatshirt',
  'sweater': 'Sweater', 'hoodie-light': 'Light hoodie', 'longsleeve': 'Long-sleeve tee',
  'jacket': 'Jacket', 'denim-jacket': 'Denim jacket', 'leather-jacket': 'Leather jacket',
  'coat': 'Coat', 'hoodie': 'Hoodie', 'sweatshirt': 'Sweatshirt', 'overshirt': 'Open shirt / Overshirt',
  'blazer': 'Blazer', 'cardigan': 'Cardigan', 'hoodie-zip': 'Zip-up hoodie', 'vest': 'Vest',
  'jeans': 'Jeans', 'pants': 'Trousers', 'chinos': 'Chinos', 'cargo': 'Cargo pants',
  'joggers': 'Sweatpants', 'shorts': 'Shorts',
  'sneakers': 'Sneakers', 'runner': 'Running shoes', 'classic-shoes': 'Classic shoes',
  'boots': 'Boots', 'sandals': 'Sandals', 'slippers': 'Slippers',
  'cap': 'Cap', 'watch': 'Watch', 'glasses': 'Sunglasses', 'belt': 'Belt', 'bag': 'Bag'
};
var FIT_LABELS_EN = {
  oversize: 'Oversized', boxy: 'Boxy fit', regular: 'Regular fit', slim: 'Slim fit',
  skinny: 'Skinny', wideleg: 'Wide-leg', baggy: 'Baggy', straight: 'Straight fit',
  cropped: 'Cropped', cargo: 'Cargo'
};
var COLOR_LABELS_EN = {
  black: 'Black', white: 'White', offwhite: 'Off-white', beige: 'Beige', grey: 'Grey',
  charcoal: 'Charcoal', navy: 'Navy', blue: 'Blue', lightblue: 'Light blue / Jeans',
  olive: 'Olive', green: 'Green', brown: 'Brown', tan: 'Camel', burgundy: 'Burgundy',
  red: 'Red', mustard: 'Mustard', orange: 'Orange', pink: 'Pink', purple: 'Purple', multicolor: 'Multicolor'
};
var GROUP_LABELS_EN = {
  innerTop: 'Under-layer tops', outerTop: 'Jackets & coats', bottom: 'Bottoms',
  shoes: 'Shoes', accessory: 'Accessories'
};
var MATERIAL_LABELS_EN = {
  denim: 'Denim', leather: 'Leather', cotton: 'Cotton', wool: 'Wool / Heavy',
  fabric: 'Formal fabric', sport: 'Sport fabric', other: 'Other'
};
var PATTERN_LABELS_EN = {
  plain: 'Plain', striped: 'Striped', checkered: 'Checked', printed: 'Printed', patterned: 'Patterned'
};
var SEASON_LABELS_EN = { all: 'All seasons', summer: 'Summer', winter: 'Winter', between: 'Autumn/Spring' };
var OCCASION_LABELS_EN = {
  any: 'All occasions', casual: 'Casual', formal: 'Formal / Classic', semiformal: 'Semi-formal',
  sport: 'Sport', night: 'Night out', work: 'Work / University'
};

var PLACEHOLDER_EMOJI = {
  'coat': '🧥', 'leather-jacket': '🧥', 'denim-jacket': '🧥', 'jacket': '🧥',
  'hoodie': '🏃', 'cap': '🧢', 'boots': '🥾', 'sneakers': '👟',
  'runner': '👟', 'classic-shoes': '👞', 'sandals': '🩴', 'watch': '⌚', 'glasses': '🕶️'
};
function placeholderEmoji(item) {
  if (!item) return '👕';
  return PLACEHOLDER_EMOJI[item.type] || (GROUPS[item.group] ? GROUPS[item.group].placeholder : '👕');
}

/* ================= تناسق الألوان ================= */
// ألوان محايدة بتنفع مع أغلب الحاجات، وألوان شبه محايدة بتنفع مع ألوان كتير
var NEUTRAL_COLORS = ['black', 'white', 'offwhite', 'beige', 'grey', 'charcoal'];
var SEMI_NEUTRAL_COLORS = ['navy', 'brown', 'tan', 'olive'];

// تركيبات مثبتة إنها متناسقة (تُقرأ في الاتجاهين)
var HARMONY_PAIRS = [
  ['navy', 'white'], ['navy', 'offwhite'], ['navy', 'grey'], ['navy', 'beige'],
  ['navy', 'tan'], ['navy', 'brown'], ['navy', 'lightblue'], ['navy', 'burgundy'], ['navy', 'charcoal'],
  ['lightblue', 'white'], ['lightblue', 'offwhite'], ['lightblue', 'black'], ['lightblue', 'grey'],
  ['lightblue', 'beige'], ['lightblue', 'burgundy'], ['lightblue', 'charcoal'], ['lightblue', 'red'],
  ['blue', 'white'], ['blue', 'grey'], ['blue', 'beige'], ['blue', 'brown'], ['blue', 'black'],
  ['olive', 'beige'], ['olive', 'offwhite'], ['olive', 'tan'], ['olive', 'brown'],
  ['olive', 'white'], ['olive', 'black'], ['olive', 'navy'], ['olive', 'charcoal'],
  ['green', 'beige'], ['green', 'tan'], ['green', 'brown'], ['green', 'white'],
  ['green', 'offwhite'], ['green', 'black'], ['green', 'navy'], ['green', 'grey'],
  ['brown', 'beige'], ['brown', 'offwhite'], ['brown', 'tan'], ['brown', 'white'],
  ['brown', 'navy'], ['brown', 'olive'], ['brown', 'burgundy'],
  ['tan', 'white'], ['tan', 'offwhite'], ['tan', 'beige'], ['tan', 'olive'],
  ['tan', 'navy'], ['tan', 'burgundy'], ['tan', 'black'], ['tan', 'charcoal'],
  ['burgundy', 'grey'], ['burgundy', 'beige'], ['burgundy', 'offwhite'], ['burgundy', 'white'],
  ['burgundy', 'navy'], ['burgundy', 'black'], ['burgundy', 'charcoal'], ['burgundy', 'tan'],
  ['red', 'black'], ['red', 'white'], ['red', 'offwhite'], ['red', 'navy'],
  ['red', 'grey'], ['red', 'charcoal'], ['red', 'beige'],
  ['mustard', 'olive'], ['mustard', 'brown'], ['mustard', 'navy'], ['mustard', 'white'],
  ['mustard', 'black'], ['mustard', 'grey'], ['mustard', 'beige'],
  ['orange', 'navy'], ['orange', 'white'], ['orange', 'offwhite'], ['orange', 'olive'],
  ['orange', 'black'], ['orange', 'charcoal'],
  ['pink', 'grey'], ['pink', 'white'], ['pink', 'offwhite'], ['pink', 'navy'],
  ['pink', 'beige'], ['pink', 'charcoal'],
  ['purple', 'grey'], ['purple', 'white'], ['purple', 'offwhite'], ['purple', 'black'],
  ['purple', 'beige'], ['purple', 'charcoal']
];
// تركيبات بتتصادم بصريًا في الغالب
var CLASH_PAIRS = [
  ['red', 'orange'], ['red', 'purple'], ['red', 'pink'],
  ['orange', 'purple'], ['orange', 'pink'], ['mustard', 'purple'], ['mustard', 'red']
];

function pairKey(a, b) { return a < b ? a + '|' + b : b + '|' + a; }
var HARMONY_SET = {}, CLASH_SET = {};
HARMONY_PAIRS.forEach(function (p) { HARMONY_SET[pairKey(p[0], p[1])] = true; });
CLASH_PAIRS.forEach(function (p) { CLASH_SET[pairKey(p[0], p[1])] = true; });

function isNeutral(c) { return NEUTRAL_COLORS.indexOf(c) >= 0; }
function isSemiNeutral(c) { return SEMI_NEUTRAL_COLORS.indexOf(c) >= 0; }

/* ===== تحويل HEX لـ HSL (نظرية الألوان الرياضية اللي بتستخدمها أدوات الموضة) =====
   مستوحاة من منهجيات SimplyStylo Wardrobe Color Checker وSelion HSV:
   - فَرْق hue أقل من ~35° = analogous (متناسق هادي)
   - 110–130° = triadic، و150–210° = complementary / split-complementary
   - المحايد (تشبّع قليل جدًا) بيناسب أي لون */
function hexToHsl(hex) {
  var h = String(hex || '').replace('#', '');
  if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
  var r = parseInt(h.slice(0, 2), 16) / 255, g = parseInt(h.slice(2, 4), 16) / 255, b = parseInt(h.slice(4, 6), 16) / 255;
  if (isNaN(r) || isNaN(g) || isNaN(b)) return { h: 0, s: 0, l: 50 };
  var max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
  var l = (max + min) / 2, s = 0, hue = 0;
  if (d > 0) {
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === r) hue = ((g - b) / d + (g < b ? 6 : 0)) * 60;
    else if (max === g) hue = ((b - r) / d + 2) * 60;
    else hue = ((r - g) / d + 4) * 60;
  }
  return { h: Math.round(hue), s: Math.round(s * 100), l: Math.round(l * 100) };
}
var HSL_CACHE = {};
function colorHsl(colorId) {
  if (!HSL_CACHE[colorId]) HSL_CACHE[colorId] = hexToHsl(COLOR_HEX[colorId] || '#cccccc');
  return HSL_CACHE[colorId];
}
function hueDiff(a, b) {
  var d = Math.abs(colorHsl(a).h - colorHsl(b).h) % 360;
  return d > 180 ? 360 - d : d;
}
function isChromatic(c) {
  if (!c || c === 'multicolor') return false;
  if (isNeutral(c) || isSemiNeutral(c)) return false;
  return colorHsl(c).s >= 18; // تشبّع قليل جدًا = عمليًا محايد
}
/* نظرية عجلة الألوان البحتة لزوج لونين (من غير قوايم الموضة الخاصة) */
function theoryPairScore(a, b) {
  if (!a || !b || a === 'multicolor' || b === 'multicolor') return 55;
  if (a === b) return 95;
  // محايد مع أي حاجة = آمن دايمًا (SimplyStylo: neutral + anything = easy pair)
  if (!isChromatic(a) || !isChromatic(b)) {
    if (isNeutral(a) && isNeutral(b)) return 88;
    return isNeutral(a) || isNeutral(b) ? 84 : 80;
  }
  var diff = hueDiff(a, b);
  var sa = colorHsl(a).s, sb = colorHsl(b).s;
  var bothSaturated = sa >= 62 && sb >= 62; // لونين صارخين مع بعض بيخبطوا (قاعدة موازنة التشبع عند Selion)
  if (diff <= 35) return bothSaturated ? 72 : 92; // analogous
  if (diff <= 60) return bothSaturated ? 66 : 86;
  if (diff >= 105 && diff <= 135) return bothSaturated ? 68 : 82; // triadic-ish
  if (diff >= 145 && diff <= 215) return bothSaturated ? 62 : 88; // complementary / split
  return 52; // علاقة hue غريبة مش مصنفة
}

/* درجة تناسق لونين من 0 إلى 100: بنمزج قوايم الموضة المثبتة مع نظرية العجلة */
function colorIdPairScore(a, b) {
  if (!a || !b) return 60; // لون مش معروف: درجة محايدة
  if (a === b) return 95; // أحادي اللون
  if (a === 'multicolor' || b === 'multicolor') return 55; // متعدد ألوان: صعب الحكم عليه
  var k = pairKey(a, b);
  if (CLASH_SET[k]) return Math.min(14, theoryPairScore(a, b)); // تصادم موضة مثبت بيكسر النظرية
  var theory = theoryPairScore(a, b);
  if (HARMONY_SET[k]) return Math.max(94, theory); // تركيبة أزياء مثبتة تفضل في الصدارة
  if (isNeutral(a) && isNeutral(b)) return Math.max(88, theory);
  if (isNeutral(a) || isNeutral(b)) return Math.max(82, theory);
  if (isSemiNeutral(a) || isSemiNeutral(b)) return Math.max(76, theory);
  return theory; // لونين قويين: الحكم لعجلة الألوان وموازنة التشبع
}

/* درجة تناسق قطعتين (تاخد في الاعتبار اللون الأساسي والثانوي) */
function itemColorScore(itemA, itemB) {
  if (!itemA || !itemB) return 60;
  var colsA = [itemA.primaryColor, itemA.secondaryColor].filter(Boolean);
  var colsB = [itemB.primaryColor, itemB.secondaryColor].filter(Boolean);
  var best = 0;
  colsA.forEach(function (ca) {
    colsB.forEach(function (cb) {
      var s = colorIdPairScore(ca, cb);
      if (s > best) best = s;
    });
  });
  return best;
}

/* ================= تناسق الستايل / القصة ================= */
function isBulkyFit(fit) { return fit === 'oversize' || fit === 'boxy'; }
function isSlimFit(fit) { return fit === 'slim' || fit === 'skinny'; }
function isWideFit(fit) { return fit === 'wideleg' || fit === 'baggy'; }

/* توازن القصة بين فوقي وسفلي: واسع فوق + ضيق تحت (والعكس) أجمل بصريًا */
function fitStyleScore(topItem, bottomItem) {
  if (!topItem || !bottomItem) return 75;
  var tf = topItem.fit || '', bf = bottomItem.fit || '';
  if (!tf || !bf) return 78;
  if (isBulkyFit(tf) && isSlimFit(bf)) return 100;
  if (isBulkyFit(tf) && isWideFit(bf)) return 74; // ستايل ستريت مقبول بس تقيل بصريًا
  if (isBulkyFit(tf) && (bf === 'regular' || bf === 'straight')) return 92;
  if (isSlimFit(tf) && isWideFit(bf)) return 92;
  if (isSlimFit(tf) && isSlimFit(bf)) return 64; // ضيق فوق وتحت مع بعض
  if (tf === 'regular' || tf === 'straight') return 90;
  if (bf === 'straight') return 90;
  return 85;
}

/* طبقات الجاكيت فوق التيشرت: جاكيت واسع فوق تيشرت أوفر سايز بيبقى زيادة */
function layerStyleScore(outerItem, innerItem) {
  if (!outerItem || !innerItem) return 75;
  var of = outerItem.fit || '', inf = innerItem.fit || '';
  if (!of || !inf) return 78;
  if (isBulkyFit(of) && isBulkyFit(inf)) return 55;
  if (isBulkyFit(of) && inf === 'regular') return 80;
  if ((of === 'regular' || of === 'slim') && isBulkyFit(inf)) return 84;
  if (isSlimFit(of) && isBulkyFit(inf)) return 70;
  return 88;
}

/* تصادمات ستايل واضحة: رانر مع بنطلون رسمي، بوت مع شورت… */
function shoeStyleScore(bottomItem, shoeItem) {
  if (!bottomItem || !shoeItem) return 80;
  if (shoeItem.type === 'runner' && (bottomItem.type === 'pants' || bottomItem.type === 'chinos')) return 38;
  if (shoeItem.type === 'classic-shoes' && bottomItem.type === 'joggers') return 40;
  if (shoeItem.type === 'boots' && bottomItem.type === 'shorts') return 35;
  if (shoeItem.material === 'fabric' && shoeItem.type === 'runner') return 45;
  return 88;
}

/* ===== توزيع الألوان 60-30-10 (قاعدة الكبسول واردروب الشهيرة) =====
   مساحة القطعة التقريبية: خارجي وسفلي هما المهيمنين، والتيشرت داعم، والكوتشي أكسنت صغير */
var PIECE_AREA = { outerTop: 30, bottom: 30, innerTop: 25, shoes: 10, accessory: 5 };
function distributionScore(parts) {
  var pieces = [parts.outer, parts.inner, parts.bottom, parts.shoes].filter(Boolean);
  if (pieces.length < 2) return 70;
  var total = 0, shares = {};
  pieces.forEach(function (p) {
    var w = PIECE_AREA[p.group] || 20;
    total += w;
    var c = p.primaryColor || 'unknown';
    shares[c] = (shares[c] || 0) + w;
  });
  var sorted = Object.keys(shares).map(function (c) { return shares[c] / total; }).sort(function (a, b) { return b - a; });
  var topShare = sorted[0] || 0;
  var score;
  if (topShare >= 0.45 && topShare <= 0.68) score = 96;        // مهيمن واضح 60% تقريبًا
  else if (topShare >= 0.35 && topShare <= 0.78) score = 80;   // مقبول
  else score = 62;
  // أكتر من لونين صارخين كل واحد واخد مساحة كبيرة = زحمة بصرية
  var loudColors = Object.keys(shares).filter(function (c) {
    return isChromatic(c) && shares[c] / total > 0.15;
  });
  if (loudColors.length >= 3) score -= 18;
  else if (loudColors.length === 2 && topShare < 0.4) score -= 8;
  // الكوتشي كأكسنت وحيد بلون مختلف = تطبيق مثالي لقاعدة 10%
  if (parts.shoes && isChromatic(parts.shoes.primaryColor)) {
    var shoeShare = (shares[parts.shoes.primaryColor] || 0) / total;
    var shoeIsOnlyPieceOfColor = pieces.filter(function (p) { return p.primaryColor === parts.shoes.primaryColor; }).length === 1;
    if (shoeIsOnlyPieceOfColor && shoeShare <= 0.16) score += 5;
  }
  return Math.max(0, Math.min(100, Math.round(score)));
}

/* ===== موازنة التشبع: باستيل مع باستيل، صارخ مع صارخ (قاعدة Selion) ===== */
function saturationBalanceScore(parts) {
  var pieces = [parts.outer, parts.inner, parts.bottom, parts.shoes].filter(Boolean);
  var sats = pieces.map(function (p) { return p.primaryColor; })
    .filter(isChromatic)
    .map(function (c) { return colorHsl(c).s; });
  if (sats.length < 2) return 90; // لون صارخ واحد بس = أكسنت آمن
  var range = Math.max.apply(null, sats) - Math.min.apply(null, sats);
  if (range <= 25) return 95;
  if (range <= 45) return 80;
  if (range <= 65) return 64;
  return 48;
}

/* ===== مستوى الرسمية/الرياضية للقطعة (0 رياضي .. 3 رسمي) ===== */
var FORMALITY_BY_TYPE = {
  'joggers': 0, 'runner': 0, 'slippers': 0, 'sandals': 0, 'shorts': 0,
  'hoodie-light': 0, 'sweatshirt-light': 0, 'hoodie': 0, 'hoodie-zip': 0,
  'tshirt': 1, 'longsleeve': 1, 'sneakers': 1, 'cargo': 1, 'jeans': 1,
  'denim-jacket': 1, 'sweatshirt': 1,
  'polo': 2, 'shirt': 2, 'chinos': 2, 'overshirt': 2, 'coat': 2,
  'sweater': 2, 'cardigan': 2,
  'leather-jacket': 2, 'boots': 2, 'jacket': 2, 'vest': 2,
  'pants': 3, 'blazer': 3, 'classic-shoes': 3
};
function formalityOf(item) {
  if (!item) return 1;
  var level = (item.type in FORMALITY_BY_TYPE) ? FORMALITY_BY_TYPE[item.type] : 1;
  if (item.material === 'fabric' && (item.group === 'bottom' || item.group === 'outerTop')) level += 1;
  if (item.material === 'sport') level -= 1;
  if (item.occasion === 'formal') level += 1;
  if (item.occasion === 'sport') level -= 1;
  return Math.max(0, Math.min(3, level));
}
/* اتساق مستوى الرسمية عبر الطقم كله (من محاور خوارزميات التوصية الحديثة) */
function formalityScore(parts) {
  var pieces = [parts.outer, parts.inner, parts.bottom, parts.shoes].filter(Boolean);
  if (pieces.length < 2) return 85;
  var levels = pieces.map(formalityOf);
  var range = Math.max.apply(null, levels) - Math.min.apply(null, levels);
  if (range === 0) return 100;
  if (range === 1) return 84;
  if (range === 2) return 56;
  return 32;
}

/* ===== اهتمام الخامات: لو الألوان قريبة، تنويع الخامات بيمنع الشكل المسطح ===== */
function textureScore(parts) {
  var pieces = [parts.outer, parts.inner, parts.bottom, parts.shoes].filter(Boolean);
  var mats = pieces.map(function (p) { return p.material; }).filter(Boolean);
  var distinct = mats.filter(function (m, i) { return mats.indexOf(m) === i; });
  if (mats.length < 2 || distinct.length < 2) return 72; // خامات مش معروفة: درجة محايدة
  if (distinct.length >= 3) return 92;
  return 82;
}

/* أنواع خارجية مقفولة تقدر تتلبس كقطعة علوية لوحدها من غير اللي تحتها */
var STANDALONE_OUTER_TYPES = ['hoodie', 'sweatshirt'];

/* الدرجة الكلية للطقم من 0 إلى 100، مع تفاصيل المكونات (أوزان على نمط Digidrobe والأبحاث الحديثة) */
function scoreOutfitDetailed(parts) {
  var outer = parts.outer || null, inner = parts.inner, bottom = parts.bottom, shoes = parts.shoes || null;
  var total = 0, weight = 0;
  function add(score, w) { total += score * w; weight += w; }

  // 1) تناسق الألوان الزوجي (الأثقل وزنًا)
  var colorTotal = 0, colorWeight = 0;
  function addColor(score, w) { colorTotal += score * w; colorWeight += w; }
  if (inner) addColor(itemColorScore(inner, bottom), 3);
  if (shoes) {
    addColor(itemColorScore(bottom, shoes), 2);
    if (inner) addColor(itemColorScore(inner, shoes), 1);
  }
  if (outer) {
    if (inner) addColor(itemColorScore(outer, inner), 2.5);
    addColor(itemColorScore(outer, bottom), 1.5);
    if (shoes) addColor(itemColorScore(outer, shoes), 1);
  }
  var colorScore = Math.round(colorTotal / colorWeight);
  add(colorScore, 42);

  // 2) توزيع 60-30-10 + موازنة تشبع
  var distScore = distributionScore(parts);
  var satScore = saturationBalanceScore(parts);
  add(distScore, 12);
  add(satScore, 7);

  // 3) توافق الستايل والقصة والطبقات والرسمية
  var fitScore = fitStyleScore(outer || inner, bottom);
  var styleScore = (outer && inner) ? Math.round((fitScore + layerStyleScore(outer, inner)) / 2) : fitScore;
  if (shoes) styleScore = Math.round((styleScore * 2 + shoeStyleScore(bottom, shoes)) / 3);
  var formScore = formalityScore(parts);
  add(styleScore, 14);
  add(formScore, 12);

  // 4) تنويع الخامات
  var texScore = textureScore(parts);
  add(texScore, 5);

  // 5) لمسة النقشات: لو قطعة منقوشة/مطبوعة، الأفضل باقي الطقم سادة
  var pieces = [outer, inner, bottom, shoes].filter(Boolean);
  var flashy = pieces.filter(function (p) { return p.pattern && p.pattern !== 'plain'; }).length;
  var plainCount = pieces.filter(function (p) { return !p.pattern || p.pattern === 'plain'; }).length;
  var patternScore = flashy === 0 ? 90 : (plainCount >= pieces.length - 1 ? 88 : 55);
  add(patternScore, 8);

  return {
    score: Math.round(total / weight),
    components: {
      color: colorScore, distribution: distScore, saturation: satScore,
      style: styleScore, formality: formScore, texture: texScore, pattern: patternScore
    }
  };
}
function scoreOutfit(parts) { return scoreOutfitDetailed(parts).score; }

/* ===== تناسق الطقم ككل: كل زوج أساسي + عدد الألوان الصارخة =====
   النتيجة الكاملة لازم تبقى متناسقة على بعضها، مش بس متوسط درجات كويس يخبي خناقة لونين. */
function outfitCorePairScores(parts) {
  var pairs = [];
  if (parts.inner && parts.bottom) pairs.push(itemColorScore(parts.inner, parts.bottom));
  if (parts.outer && parts.inner) pairs.push(itemColorScore(parts.outer, parts.inner));
  if (parts.outer && parts.bottom) pairs.push(itemColorScore(parts.outer, parts.bottom));
  if (parts.bottom && parts.shoes) pairs.push(itemColorScore(parts.bottom, parts.shoes));
  return pairs;
}
function loudChromaticCount(parts) {
  var pieces = [parts.outer, parts.inner, parts.bottom, parts.shoes].filter(Boolean);
  var total = 0, shares = {};
  pieces.forEach(function (p) {
    var w = PIECE_AREA[p.group] || 20;
    total += w;
    if (isChromatic(p.primaryColor)) shares[p.primaryColor] = (shares[p.primaryColor] || 0) + w;
  });
  return Object.keys(shares).filter(function (c) { return shares[c] / total > 0.15; }).length;
}
function isHarmoniousOutfit(parts) {
  var pairs = outfitCorePairScores(parts);
  var minPair = pairs.length ? Math.min.apply(null, pairs) : 100;
  return minPair >= 55 && loudChromaticCount(parts) <= 2;
}

function outfitKey(ids) { return ids.slice().sort().join('+'); }

function matchesFilters(item, occasion, season) {
  if (!item.available) return false;
  if (occasion && occasion !== 'all') {
    if (item.occasion !== 'any' && item.occasion !== occasion) return false;
  }
  if (season && season !== 'all') {
    if (item.season !== 'all' && item.season !== season) return false;
  }
  return true;
}

/* ===== التعلم من ذوقك: تركيبات الألوان اللي لبستها فعلًا بتاخد نقاط =====
   نفس فكرة feedback/like في Digidrobe وأبحاث outfit compatibility:
   كل طقم أكدت إنك لبسته بيقوّي تركيبات ألوانه في الاختيارات الجاية */
function colorPairAffinityScore(parts, history, precomputedCounts) {
  if (!history || !history.length) return 62; // لسه بنتعلم ذوقك: درجة محايدة
  var counts = precomputedCounts || {};
  if (!precomputedCounts) {
    history.forEach(function (h) {
      var cols = (h.snapshot || []).map(function (s) { return s.primaryColor; }).filter(Boolean);
      for (var i = 0; i < cols.length; i++) {
        for (var j = i + 1; j < cols.length; j++) {
          var k = pairKey(cols[i], cols[j]);
          counts[k] = (counts[k] || 0) + 1;
        }
      }
    });
  }
  var pieces = [parts.outer, parts.inner, parts.bottom, parts.shoes].filter(Boolean);
  var cols = pieces.map(function (p) { return p.primaryColor; }).filter(Boolean);
  if (cols.length < 2) return 62;
  var sum = 0, n = 0;
  for (var i2 = 0; i2 < cols.length; i2++) {
    for (var j2 = i2 + 1; j2 < cols.length; j2++) {
      sum += counts[pairKey(cols[i2], cols[j2])] || 0;
      n++;
    }
  }
  var avg = sum / n;
  return Math.max(30, Math.min(100, Math.round(50 + avg * 22)));
}

/* ===== درجة التنوع: القطع الأساسية (تيشرت/جاكيت) ليها فترة أطول من الكوتشي والبنطلون =====
   التيشرت والجاكيت هما اللي بيبانوا في المظهر، فتكرارهم ملحوظ بعد 3-5 أيام،
   أما الكوتشي والبنطلون الأساسي فتكرارهم طبيعي أكتر (مرجع أقصر). */
function varietyScore(parts, history, now, cooldownDays, precomputedLastWorn) {
  var pieces = [parts.outer, parts.inner, parts.bottom, parts.shoes].filter(Boolean);
  if (!pieces.length) return 70;
  var lastWorn = precomputedLastWorn || {};
  if (!precomputedLastWorn) {
    (history || []).forEach(function (h) {
      (h.itemIds || []).forEach(function (id) {
        if (!lastWorn[id] || h.ts > lastWorn[id]) lastWorn[id] = h.ts;
      });
    });
  }
  var cd = cooldownDays || 7;
  function refDaysFor(group) {
    if (group === 'innerTop' || group === 'outerTop') return 5; // القطع الأساسية: 5 أيام
    if (group === 'bottom') return Math.max(2, cd * 0.35);      // البنطلون: أسرع
    if (group === 'shoes') return Math.max(1, cd * 0.25);       // الكوتشي: الأسرع
    return Math.max(5, cd * 0.5);
  }
  var scores = pieces.map(function (p) {
    if (!lastWorn[p.id]) return 100; // عمرها ما اتلبست: أولوية كاملة
    var daysAgo = (now - lastWorn[p.id]) / (24 * 60 * 60 * 1000);
    var ref = refDaysFor(p.group);
    return Math.max(8, Math.min(100, Math.round((daysAgo / ref) * 100)));
  });
  return Math.round(scores.reduce(function (a, b) { return a + b; }, 0) / scores.length);
}

/* المعادلة النهائية الموحدة لأي طقم مرشح (جمال + تنوع + ذوق متعلم + سياق) */
function finalScoreParts(parts, ctx) {
  ctx = ctx || {};
  var detailed = scoreOutfitDetailed(parts);
  var variety = ctx.allowRepeat ? 85 : varietyScore(parts, ctx.history || [], ctx.now || Date.now(), ctx.cooldownDays, ctx.listMaps ? ctx.listMaps.lastWorn : undefined);
  var affinity = colorPairAffinityScore(parts, ctx.history || [], ctx.listMaps ? ctx.listMaps.affinityCounts : undefined);
  var context = 85; // المناسبة/الموسم مفلترين أصلًا كشرط صارم قبل التجميع
  if (ctx.occasion && ctx.occasion !== 'all' && ctx.allItems) {
    var pieces = [parts.outer, parts.inner, parts.bottom, parts.shoes].filter(Boolean);
    context = Math.round(pieces.reduce(function (acc, p) {
      var it = ctx.allItems.find(function (x) { return x.id === p.id; });
      return acc + (it && it.occasion === ctx.occasion ? 100 : 78);
    }, 0) / Math.max(1, pieces.length));
  }
  var score = Math.round(detailed.score * 0.70 + variety * 0.15 + affinity * 0.075 + context * 0.075);
  // مكافأة اكتشاف: قطعك الحقيقية (مش التجريبية) اللي عمرها ما اتلبست ليها أولوية
  // عشان توصل لدورها بسرعة وما تفضلش التجريبي الماضي واخد كل الاختيارات
  var wornEver = ctx.listMaps ? ctx.listMaps.lastWorn : {};
  if (!ctx.listMaps) {
    (ctx.history || []).forEach(function (h) {
      (h.itemIds || []).forEach(function (id) { wornEver[id] = true; });
    });
  }
  var discovery = 0;
  if (!ctx.allowRepeat) {
    [parts.outer, parts.inner, parts.bottom, parts.shoes].filter(Boolean).forEach(function (p) {
      if (p.id && p.id.indexOf('seed-') !== 0 && !wornEver[p.id]) discovery += 3;
    });
  }
  discovery = Math.min(9, discovery);
  score = Math.min(100, score + discovery);
  return {
    score: score,
    breakdown: Object.assign({}, detailed.components, { variety: variety, affinity: affinity, discovery: discovery })
  };
}

/*
 * اختيار طقم عشوائي متناسق.
 * opts: { outerMode:'auto'|'required'|'none', cooldownDays, history:[{key,itemIds,ts}],
 *         occasion, season, excludeKeys:[], rng, now, attempts }
 * بترجع { ok:true, parts:{outer,inner,bottom,shoes}, score, key, warnings }
 * أو { ok:false, reason:'missing'|'all-recent', missing:[{group,label}] }
 */
function pickOutfit(allItems, opts) {
  opts = opts || {};
  var outerMode = opts.outerMode || 'auto';
  var cooldownDays = (typeof opts.cooldownDays === 'number') ? opts.cooldownDays : 7;
  var history = opts.history || [];
  var rng = opts.rng || Math.random;
  var now = opts.now || Date.now();
  var attempts = opts.attempts || 400;

  function pool(group) {
    return allItems.filter(function (it) {
      return it.group === group && matchesFilters(it, opts.occasion, opts.season);
    });
  }
  var inners = pool('innerTop'), bottoms = pool('bottom'),
      shoesPool = pool('shoes'), outers = pool('outerTop');

  var warnings = [];

  // القطع الأساسية اللي اتلبست في آخر 3 أيام: أولوية أقل (تتستبعد لو فيه بدايل)
  var mainRecentIds = {};
  history.forEach(function (h) {
    if (now - h.ts <= 3 * 24 * 60 * 60 * 1000) {
      (h.itemIds || []).forEach(function (id) { mainRecentIds[id] = true; });
    }
  });
  function deprioritizeRecentMain(poolArr) {
    var filtered = poolArr.filter(function (it) { return !mainRecentIds[it.id]; });
    return filtered.length ? filtered : poolArr;
  }
  if (!opts.allowRepeat) {
    inners = deprioritizeRecentMain(inners);
    outers = deprioritizeRecentMain(outers);
  }

  // تثبيت قطعة (Pin): الطقم بيتبني حولها
  var pinnedItem = null;
  if (opts.pinnedItemId) {
    var pinCandidate = allItems.find(function (x) { return x.id === opts.pinnedItemId; });
    if (pinCandidate && pinCandidate.group !== 'accessory' &&
        matchesFilters(pinCandidate, opts.occasion, opts.season)) {
      pinnedItem = pinCandidate;
      if (pinnedItem.group === 'innerTop') inners = [pinnedItem];
      else if (pinnedItem.group === 'bottom') bottoms = [pinnedItem];
      else if (pinnedItem.group === 'shoes') shoesPool = [pinnedItem];
      else if (pinnedItem.group === 'outerTop') outers = [pinnedItem];
    } else if (pinCandidate) {
      warnings.push('القطعة المثبتة «' + pinCandidate.name + '» مش متاحة أو مش في فلاتر الموسم/المناسبة الحالية، فاتجاهلنا التثبيت المرة دي.');
    }
  }
  var effectiveOuterMode = (pinnedItem && pinnedItem.group === 'outerTop') ? 'required' :
    (pinnedItem && pinnedItem.group === 'innerTop' && pinnedItem.standalone) ? 'none' : outerMode;
  // في وضع «لازم جاكيت» القطع اللي بتتلبس لوحدها ما تنفعش (ما يتلبسش فوقها حاجة)
  if (outerMode === 'required' && !(pinnedItem && pinnedItem.group === 'innerTop')) {
    inners = inners.filter(function (it) { return !it.standalone; });
  }
  var hasStandaloneOuter = outers.some(function (o) { return o.standalone || STANDALONE_OUTER_TYPES.indexOf(o.type) >= 0; });

  var missing = [];
  if (!inners.length && !(effectiveOuterMode !== 'none' && hasStandaloneOuter)) missing.push({ group: 'innerTop', label: 'تيشرت أو قميص أو أي حاجة تلبس تحت' });
  if (!bottoms.length) missing.push({ group: 'bottom', label: 'بنطلون أو شورت' });
  if (effectiveOuterMode === 'required' && !outers.length) missing.push({ group: 'outerTop', label: 'جاكيت أو بالطو أو هودي' });
  if (missing.length) return { ok: false, reason: 'missing', missing: missing };

  // (warnings اتعرفت فوق مع منطق التثبيت)
  if (!shoesPool.length) warnings.push('لسه ما ضفتش كوتشي متاح في دولابك، فالطقم طلع من غير كوتشي.');

  // منع التكرار: الطقم الكامل + خصم بسيط لأي قطعة اتلبست قريب (عشان يكون فيه تنوع)
  var effectiveCooldownDays = opts.allowRepeat ? 0 : cooldownDays;
  var cooldownMs = effectiveCooldownDays * 24 * 60 * 60 * 1000;
  var recentKeys = {}, recentItemIds = {};
  if (effectiveCooldownDays > 0) {
    history.forEach(function (h) {
      if (now - h.ts <= cooldownMs) {
        recentKeys[h.key] = true;
        (h.itemIds || []).forEach(function (id) { recentItemIds[id] = true; });
      }
    });
  }
  var exclude = {};
  (opts.excludeKeys || []).forEach(function (k) { exclude[k] = true; });
  Object.keys(recentKeys).forEach(function (k) { exclude[k] = true; });

  function rand(arr) { return arr[Math.floor(rng() * arr.length)]; }
  var best = null;
  var bestSameColor = null; // احتياطي أخير بس لو مفيش أي تركيبة بألوان مختلفة فوق وتحت
  var bestFallback = null; // تركيبة كاملة ألوانها مش متناسقة كليًا (تتاخد بس لو مفيش متناسقة)

  // خرائط الهيستوري بتتحسب مرة واحدة للتوليدة كلها بدل كل مرشح (أداء على الموبايل)
  var perfLastWorn = {}, perfAffinityCounts = {};
  history.forEach(function (h) {
    (h.itemIds || []).forEach(function (id) {
      if (!perfLastWorn[id] || h.ts > perfLastWorn[id]) perfLastWorn[id] = h.ts;
    });
    var hcols = (h.snapshot || []).map(function (s) { return s.primaryColor; }).filter(Boolean);
    for (var ci = 0; ci < hcols.length; ci++) {
      for (var cj = ci + 1; cj < hcols.length; cj++) {
        var ck = pairKey(hcols[ci], hcols[cj]);
        perfAffinityCounts[ck] = (perfAffinityCounts[ck] || 0) + 1;
      }
    }
  });
  var perfMaps = { lastWorn: perfLastWorn, affinityCounts: perfAffinityCounts };

  function considerCandidate(parts) {
    var ids = [parts.outer, parts.inner, parts.bottom, parts.shoes].filter(Boolean).map(function (x) { return x.id; });
    var key = outfitKey(ids);
    if (exclude[key]) return;
    var scored = finalScoreParts(parts, {
      history: history, now: now, cooldownDays: effectiveCooldownDays, allowRepeat: !!opts.allowRepeat,
      occasion: opts.occasion, allItems: allItems, listMaps: perfMaps
    });
    var score = scored.score;

    // قاعدة صارمة: التيشرت/الجاكيت ما يبقاش بنفس لون البنطلون الأساسي
    var sameColorTopBottom = (parts.inner && parts.inner.primaryColor === parts.bottom.primaryColor) ||
      (parts.outer && parts.outer.primaryColor === parts.bottom.primaryColor);
    if (sameColorTopBottom) {
      if (!bestSameColor || score > bestSameColor.score) {
        bestSameColor = { parts: parts, score: score, key: key, breakdown: scored.breakdown };
      }
      return;
    }

    // الطقم ككل لازم ألوانه متناسقة: مفيش زوج بيخبط ولا أكتر من لونين صارخين
    if (!isHarmoniousOutfit(parts)) {
      if (!bestFallback || score > bestFallback.score) {
        bestFallback = { parts: parts, score: score, key: key, breakdown: scored.breakdown };
      }
      return;
    }

    if (!best || score > best.score) {
      best = { parts: parts, score: score, key: key, breakdown: scored.breakdown };
    }
  }

  // في وضع «تكرار عادي»: الأطقم اللي اتلبست قبل كده بتدخل الترشيحات بنفسها
  // عشان تقدر ترجع تظهر تاني بدل ما تعتمد على صدفة العيّنات العشوائية
  if (opts.allowRepeat) {
    history.forEach(function (h) {
      var byGroup = {};
      (h.itemIds || []).forEach(function (id) {
        var it = allItems.find(function (x) { return x.id === id; });
        if (it) byGroup[it.group] = it;
      });
      var cand = {
        outer: byGroup.outerTop || null, inner: byGroup.innerTop || null,
        bottom: byGroup.bottom || null, shoes: byGroup.shoes || null
      };
      if (!cand.bottom || (!cand.inner && !cand.outer)) return;
      var candPieces = [cand.outer, cand.inner, cand.bottom, cand.shoes].filter(Boolean);
      if (!candPieces.every(function (it) { return matchesFilters(it, opts.occasion, opts.season); })) return;
      if (cand.inner && cand.inner.standalone && cand.outer) return;
      if (cand.outer && cand.outer.standalone && cand.inner) return;
      if (pinnedItem && pinnedItem.group !== 'accessory') {
        var hasPin = candPieces.some(function (it) { return it.id === pinnedItem.id; });
        if (!hasPin) return;
      }
      considerCandidate(cand);
    });
  }

  for (var i = 0; i < attempts; i++) {
    var inner = inners.length ? rand(inners) : null;
    var bottom = rand(bottoms);
    var shoes = shoesPool.length ? rand(shoesPool) : null;
    var outer = null;
    if (effectiveOuterMode === 'required') outer = rand(outers);
    else if (effectiveOuterMode === 'auto' && outers.length && rng() < 0.45) outer = rand(outers);
    // هودي/سويت شيرت مقفول يقدر يقف لوحده من غير قطعة تحت في بعض المحاولات،
    // والقطعة المُعلَّمة «لوحدها» بتقف لوحدها دايمًا: لا تحتها ولا فوقها حاجة
    if (outer && inner && (outer.standalone || STANDALONE_OUTER_TYPES.indexOf(outer.type) >= 0) &&
        (outer.standalone || rng() < 0.4)) inner = null;
    if (inner && inner.standalone) outer = null;
    if (pinnedItem && pinnedItem.group === 'innerTop') inner = pinnedItem;

    considerCandidate({ outer: outer, inner: inner, bottom: bottom, shoes: shoes });
    if (best && best.score >= 93 && i >= 80) break; // لقينا تنسيق ممتاز، كفاية تجارب
  }

  if (!best && bestFallback) {
    best = bestFallback;
    warnings.push('ملقيناش طقم كل ألوانه متناسقة مع بعضها بالكامل بالقطع المتاحة، فطلعنا أقرب تنسيق كامل — ضيف قطع بألوان تانية وهتلاقي أحسن.');
  }
  if (!best && bestSameColor) {
    best = bestSameColor;
    warnings.push('ملقيناش في دولابك تركيبة لون التيشرت فيها مختلف عن البنطلون، فطلعنا أقرب تركيبة بنفس اللون — ضيف قطعة بلون تاني وهنلاقي أحسن.');
  }
  if (!best) return { ok: false, reason: 'all-recent', missing: [] };
  return { ok: true, parts: best.parts, score: best.score, key: best.key, warnings: warnings, breakdown: best.breakdown };
}

/*
 * استبدال قطعة واحدة بس من طقم موجود (Reroll Single Item) مع الحفاظ على الباقي.
 * بترجع { parts, score, key, breakdown } أو null لو مفيش بديل مناسب.
 */
function pickReplacement(parts, replaceGroup, allItems, opts) {
  opts = opts || {};
  var fieldByGroup = { innerTop: 'inner', outerTop: 'outer', bottom: 'bottom', shoes: 'shoes' };
  var field = fieldByGroup[replaceGroup];
  if (!field || !parts[field]) return null;
  var current = parts[field];
  if (opts.pinnedItemId && opts.pinnedItemId === current.id) return null; // المثبتة ماينفعش تتغير

  var poolArr = allItems.filter(function (it) {
    return it.group === replaceGroup && it.id !== current.id &&
      matchesFilters(it, opts.occasion, opts.season);
  });
  if (opts.pinnedItemId) {
    var pinned = allItems.find(function (x) { return x.id === opts.pinnedItemId; });
    if (pinned && pinned.group === replaceGroup && pinned.id !== current.id &&
        matchesFilters(pinned, opts.occasion, opts.season)) {
      poolArr = [pinned];
    }
  }
  if (!poolArr.length) return null;

  var rng = opts.rng || Math.random;
  var now = opts.now || Date.now();
  var cooldownDays = opts.allowRepeat ? 0 : ((typeof opts.cooldownDays === 'number') ? opts.cooldownDays : 7);
  var cooldownMs = cooldownDays * 24 * 60 * 60 * 1000;
  var exclude = {};
  (opts.history || []).forEach(function (h) {
    if (cooldownDays > 0 && now - h.ts <= cooldownMs) exclude[h.key] = true;
  });
  var currentKey = outfitKey([parts.outer, parts.inner, parts.bottom, parts.shoes].filter(Boolean).map(function (x) { return x.id; }));
  exclude[currentKey] = true;

  // نفس خرائط الهيستوري المحسوبة مرة واحدة لاستبدال القطع كمان
  var replLastWorn = {}, replAffinityCounts = {};
  (opts.history || []).forEach(function (h) {
    (h.itemIds || []).forEach(function (id) {
      if (!replLastWorn[id] || h.ts > replLastWorn[id]) replLastWorn[id] = h.ts;
    });
    var rcols = (h.snapshot || []).map(function (s) { return s.primaryColor; }).filter(Boolean);
    for (var ri = 0; ri < rcols.length; ri++) {
      for (var rj = ri + 1; rj < rcols.length; rj++) {
        var rk = pairKey(rcols[ri], rcols[rj]);
        replAffinityCounts[rk] = (replAffinityCounts[rk] || 0) + 1;
      }
    }
  });
  var replMaps = { lastWorn: replLastWorn, affinityCounts: replAffinityCounts };

  var best = null;
  var attempts = opts.attempts || 300;
  for (var i = 0; i < attempts; i++) {
    var candidate = poolArr[Math.floor(rng() * poolArr.length)];
    var newParts = { outer: parts.outer || null, inner: parts.inner || null, bottom: parts.bottom, shoes: parts.shoes || null };
    newParts[field] = candidate;
    // لو شيلنا القطعة اللي تحت والجديدة مش من النوع اللي يقف لوحده، المحاولة باطلة
    if (!newParts.inner && newParts.outer &&
        STANDALONE_OUTER_TYPES.indexOf(newParts.outer.type) < 0 && !newParts.outer.standalone) continue;
    if (!newParts.inner && !newParts.outer) continue;
    // نفس القاعدة عند تغيير قطعة واحدة: مفيش تيشرت/جاكيت بنفس لون البنطلون
    if ((newParts.inner && newParts.inner.primaryColor === newParts.bottom.primaryColor) ||
        (newParts.outer && newParts.outer.primaryColor === newParts.bottom.primaryColor)) continue;
    // والطقم البديل ككل لازم يفضل متناسق الألوان
    if (!isHarmoniousOutfit(newParts)) continue;
    // والقطعة اللي بتتلبس لوحدها ما يركبش عليها أي طبقة
    if ((newParts.inner && newParts.inner.standalone && newParts.outer) ||
        (newParts.outer && newParts.outer.standalone && newParts.inner)) continue;
    var ids = [newParts.outer, newParts.inner, newParts.bottom, newParts.shoes]
      .filter(Boolean).map(function (x) { return x.id; });
    var key = outfitKey(ids);
    if (exclude[key]) continue;
    var scored = finalScoreParts(newParts, {
      history: opts.history || [], now: now, cooldownDays: cooldownDays, allowRepeat: !!opts.allowRepeat,
      occasion: opts.occasion, allItems: allItems, listMaps: replMaps
    });
    if (!best || scored.score > best.score) {
      best = { parts: newParts, score: scored.score, key: key, breakdown: scored.breakdown };
    }
    if (best.score >= 93 && i >= 60) break;
  }
  return best;
}

/* بيانات تجريبية للتجربة قبل ما ترفع هدومك الحقيقية */
function createSeedItems(now) {
  now = now || Date.now();
  function mk(n, group, type, fit, color, extra) {
    var o = { name: n, group: group, type: type, fit: fit || '', primaryColor: color, secondaryColor: '' };
    if (extra) Object.keys(extra).forEach(function (k) { o[k] = extra[k]; });
    o.id = 'seed-' + now + '-' + Math.random().toString(36).slice(2, 9);
    o.photo = o.photo || null; o.available = true; o.unavailableReason = '';
    o.standalone = !!o.standalone;
    o.material = o.material || ''; o.pattern = o.pattern || 'plain';
    o.season = o.season || 'all'; o.occasion = o.occasion || 'any'; o.notes = '';
    o.createdAt = now; o.updatedAt = now;
    return o;
  }
  // النسخة التجريبية: 30 قطعة (15 تيشرت + 10 بناطيل + 5 كوتشيات) بصور منتجات محلية
  return [
    mk('تيشرت أبيض', 'innerTop', 'tshirt', 'regular', 'white', { material: 'cotton', photo: 'demo-images/tee-01.jpg' }),
    mk('تيشرت أسود', 'innerTop', 'tshirt', 'boxy', 'black', { material: 'cotton', photo: 'demo-images/tee-02.jpg' }),
    mk('تيشرت كحلي', 'innerTop', 'tshirt', 'regular', 'navy', { photo: 'demo-images/tee-03.jpg' }),
    mk('تيشرت رمادي', 'innerTop', 'tshirt', 'oversize', 'grey', { photo: 'demo-images/tee-04.jpg' }),
    mk('تيشرت بيج', 'innerTop', 'tshirt', 'regular', 'beige', { photo: 'demo-images/tee-05.jpg' }),
    mk('تيشرت زيتي', 'innerTop', 'tshirt', 'boxy', 'olive', { photo: 'demo-images/tee-06.jpg' }),
    mk('تيشرت أزرق فاتح', 'innerTop', 'tshirt', 'regular', 'lightblue', { photo: 'demo-images/tee-07.jpg' }),
    mk('قميص أبيض', 'innerTop', 'shirt', 'regular', 'white', { material: 'cotton', photo: 'demo-images/tee-08.jpg' }),
    mk('قميص أزرق فاتح', 'innerTop', 'shirt', 'slim', 'lightblue', { photo: 'demo-images/tee-09.jpg' }),
    mk('بلوفر كريمي', 'innerTop', 'sweater', 'regular', 'offwhite', { material: 'wool', season: 'winter', photo: 'demo-images/tee-10.jpg' }),
    mk('بلوفر رمادي غامق', 'innerTop', 'sweater', 'regular', 'charcoal', { material: 'wool', season: 'winter', photo: 'demo-images/tee-11.jpg' }),
    mk('سويت شيرت كحلي', 'innerTop', 'sweatshirt-light', 'regular', 'navy', { photo: 'demo-images/tee-12.jpg' }),
    mk('هودي خفيف رمادي', 'innerTop', 'hoodie-light', 'oversize', 'grey', { season: 'winter', photo: 'demo-images/tee-13.jpg' }),
    mk('تيشرت مخطط', 'innerTop', 'tshirt', 'regular', 'white', { secondaryColor: 'navy', pattern: 'striped', photo: 'demo-images/tee-14.jpg' }),
    mk('تيشرت عنابي', 'innerTop', 'tshirt', 'regular', 'burgundy', { photo: 'demo-images/tee-15.jpg' }),
    mk('بنطلون جينز أزرق', 'bottom', 'jeans', 'straight', 'lightblue', { material: 'denim', photo: 'demo-images/pants-01.jpg' }),
    mk('جينز أسود سكيني', 'bottom', 'jeans', 'skinny', 'black', { material: 'denim', photo: 'demo-images/pants-02.jpg' }),
    mk('جينز أزرق غامق', 'bottom', 'jeans', 'straight', 'blue', { material: 'denim', photo: 'demo-images/pants-03.jpg' }),
    mk('كارجو زيتي واسع', 'bottom', 'cargo', 'baggy', 'olive', { photo: 'demo-images/pants-04.jpg' }),
    mk('كارجو أسود', 'bottom', 'cargo', 'baggy', 'black', { photo: 'demo-images/pants-05.jpg' }),
    mk('بنطلون بيج واسع', 'bottom', 'pants', 'wideleg', 'beige', { material: 'fabric', season: 'between', photo: 'demo-images/pants-06.jpg' }),
    mk('بنطلون رمادي قماش', 'bottom', 'pants', 'regular', 'grey', { material: 'fabric', photo: 'demo-images/pants-07.jpg' }),
    mk('تشينو جملي', 'bottom', 'chinos', 'regular', 'tan', { photo: 'demo-images/pants-08.jpg' }),
    mk('سويت بانتس رمادي', 'bottom', 'joggers', 'regular', 'grey', { material: 'sport', photo: 'demo-images/pants-09.jpg' }),
    mk('شورت كحلي', 'bottom', 'shorts', 'regular', 'navy', { season: 'summer', photo: 'demo-images/pants-10.jpg' }),
    mk('كوتشي أبيض', 'shoes', 'sneakers', '', 'white', { secondaryColor: 'black', photo: 'demo-images/shoes-01.jpg' }),
    mk('كوتشي أسود', 'shoes', 'sneakers', '', 'black', { photo: 'demo-images/shoes-02.jpg' }),
    mk('كوتشي رياضي أحمر', 'shoes', 'runner', '', 'red', { material: 'sport', occasion: 'sport', photo: 'demo-images/shoes-03.jpg' }),
    mk('جزمة بني كلاسيك', 'shoes', 'classic-shoes', '', 'brown', { material: 'leather', photo: 'demo-images/shoes-04.jpg' }),
    mk('بوت أسود', 'shoes', 'boots', '', 'black', { material: 'leather', photo: 'demo-images/shoes-05.jpg' })
  ];
}

/* ================= التخزين المحلي =================
   الأساسي IndexedDB، ولو المتصفح رفضه بنرجع لـ localStorage كاحتياطي مع الذاكرة. */
var LS_ITEMS = 'taqmi-items-local-v1';
var LS_HISTORY = 'taqmi-history-v1';
var LS_SETTINGS = 'taqmi-settings-v1';
var idbDb = null, idbFailed = false;

function idbOpen() {
  if (idbDb) return Promise.resolve(idbDb);
  if (idbFailed || typeof indexedDB === 'undefined') return Promise.reject(new Error('no idb'));
  return new Promise(function (resolve, reject) {
    var req = indexedDB.open('taqmi-db', 1);
    req.onupgradeneeded = function () {
      if (!req.result.objectStoreNames.contains('items')) req.result.createObjectStore('items', { keyPath: 'id' });
    };
    req.onsuccess = function () { idbDb = req.result; resolve(idbDb); };
    req.onerror = function () { idbFailed = true; reject(req.error); };
  });
}
function idbRequest(mode, fn) {
  return idbOpen().then(function (db) {
    return new Promise(function (resolve, reject) {
      var tx = db.transaction('items', mode);
      var store = tx.objectStore('items');
      var req = fn(store);
      tx.oncomplete = function () { resolve(req && req.result); };
      tx.onerror = function () { reject(tx.error); };
    });
  });
}
function lsGetItems() {
  try { return JSON.parse(localStorage.getItem(LS_ITEMS) || '[]'); } catch (e) { return []; }
}
function lsSetItems(items) {
  try { localStorage.setItem(LS_ITEMS, JSON.stringify(items)); } catch (e) { /* مساحة ممتلئة: نتجاهل */ }
}
var memoryItems = null; // احتياطي أخير لو localStorage كمان رفض

function storeGetAll() {
  return idbRequest('readonly', function (s) { return s.getAll(); }).then(function (items) {
    return items || [];
  }).catch(function () {
    if (memoryItems) return memoryItems.slice();
    return lsGetItems();
  });
}
function storePut(item) {
  return idbRequest('readwrite', function (s) { return s.put(item); }).catch(function () {
    var arr = memoryItems || lsGetItems();
    var idx = arr.findIndex(function (x) { return x.id === item.id; });
    if (idx >= 0) arr[idx] = item; else arr.push(item);
    memoryItems = arr; lsSetItems(arr);
  });
}
function storeRemove(id) {
  return idbRequest('readwrite', function (s) { return s.delete(id); }).catch(function () {
    var arr = (memoryItems || lsGetItems()).filter(function (x) { return x.id !== id; });
    memoryItems = arr; lsSetItems(arr);
  });
}

function loadHistory() {
  try { return JSON.parse(localStorage.getItem(LS_HISTORY) || '[]'); } catch (e) { return []; }
}
function saveHistory(h) { try { localStorage.setItem(LS_HISTORY, JSON.stringify(h)); } catch (e) { /* نتجاهل */ } }
function loadSettings() {
  try { return JSON.parse(localStorage.getItem(LS_SETTINGS) || '{}'); } catch (e) { return {}; }
}
function saveSettings(s) { try { localStorage.setItem(LS_SETTINGS, JSON.stringify(s)); } catch (e) { /* نتجاهل */ } }

/* ================= أدوات صغيرة ================= */
function escapeHtml(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, function (ch) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
  });
}
function uid() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID();
  return 'id-' + Date.now() + '-' + Math.random().toString(36).slice(2, 10);
}
function colorLabel(id) {
  if (!id) return '';
  return (LANG === 'en' && COLOR_LABELS_EN[id]) || COLOR_LABELS[id] || id;
}
function typeLabelById(id) {
  if (!id) return '';
  return (LANG === 'en' && TYPE_LABELS_EN[id]) || TYPE_LABELS[id] || id;
}
function typeLabel(item) {
  if (!item) return '';
  return typeLabelById(item.type);
}
function fitLabelById(id) {
  if (!id) return '';
  return (LANG === 'en' && FIT_LABELS_EN[id]) || FIT_LABELS[id] || id;
}
function fitLabel(item) {
  if (!item || !item.fit) return '';
  return fitLabelById(item.fit);
}
function materialLabel(id) {
  if (!id) return '';
  return (LANG === 'en' && MATERIAL_LABELS_EN[id]) || MATERIAL_LABELS[id] || id;
}
function patternLabel(id) {
  if (!id) return '';
  return (LANG === 'en' && PATTERN_LABELS_EN[id]) || PATTERN_LABELS[id] || id;
}
function colorDotsHtml(colors) {
  return colors.filter(Boolean).map(function (c) {
    var hex = COLOR_HEX[c] || '#ccc';
    var multi = c === 'multicolor';
    var style = multi
      ? 'background:conic-gradient(#b3312c,#d29a26,#2f6b46,#335fa3,#6d5aa8,#b3312c)'
      : 'background:' + hex;
    return '<span class="color-dot" style="' + style + '" title="' + escapeHtml(colorLabel(c)) + '"></span>';
  }).join('');
}
/* ===== كشف اللون تلقائيًا من الصورة (Auto Color Detection) =====
   بنصغّر الصورة لـ 64×64، نجمع البكسلات في دلاء لونية (Color Buckets)،
   ونختار الدلو المهيمن (مع تجاهل الخلفية لو سيطرت على الصورة) ثم نقرّبه لأقرب لون مسمى. */
function colorFromRgb(r, g, b) {
  function hex2(v) {
    var s = Math.round(Math.max(0, Math.min(255, v))).toString(16);
    return s.length === 1 ? '0' + s : s;
  }
  var target = hexToHsl('#' + hex2(r) + hex2(g) + hex2(b));
  var bestId = 'black', bestDist = Infinity;
  COLORS.forEach(function (c) {
    if (c[0] === 'multicolor') return;
    var o = colorHsl(c[0]);
    var dh = Math.abs(o.h - target.h) % 360;
    if (dh > 180) dh = 360 - dh;
    if (o.s < 15 || target.s < 15) dh = 0; // ألوان شبه محايدة مالها hue فعلي
    var dist = (dh / 60) * 1.6 + Math.abs(o.s - target.s) / 35 + Math.abs(o.l - target.l) / 35;
    if (dist < bestDist) { bestDist = dist; bestId = c[0]; }
  });
  return bestId;
}
function analyzePixelData(data, w, h) {
  var buckets = {};
  var total = 0;
  for (var i = 0; i < w * h; i++) {
    var a = data[i * 4 + 3];
    if (a !== undefined && a < 128) continue;
    var r = data[i * 4], g = data[i * 4 + 1], b = data[i * 4 + 2];
    var key = ((r >> 5) << 6) | ((g >> 5) << 3) | (b >> 5);
    var bk = buckets[key] || (buckets[key] = { count: 0, r: 0, g: 0, b: 0 });
    bk.count++; bk.r += r; bk.g += g; bk.b += b; total++;
  }
  if (!total) return null;
  var sorted = Object.keys(buckets).map(function (k) { return buckets[k]; })
    .sort(function (x, y) { return y.count - x.count; });
  var primaryIdx = 0;
  if (sorted.length > 1 && sorted[0].count / total > 0.6) primaryIdx = 1; // خلفية مسيطرة: خد اللي بعدها
  function bucketColor(bk) {
    return colorFromRgb(bk.r / bk.count, bk.g / bk.count, bk.b / bk.count);
  }
  var colors = [];
  for (var j = primaryIdx; j < sorted.length && colors.length < 4; j++) {
    if (j > primaryIdx && sorted[j].count / total < 0.06) break;
    var cid = bucketColor(sorted[j]);
    if (colors.indexOf(cid) < 0) colors.push(cid);
  }
  var primaryId = colors[0] || bucketColor(sorted[primaryIdx]);
  var secondaryId = colors[1] || '';
  return {
    primaryId: primaryId, secondaryId: secondaryId, colors: colors,
    dominantShare: Math.round((sorted[primaryIdx].count / total) * 100)
  };
}
/* تحويل قايمة الألوان المكتشفة/المعدلة يدويًا لأساسي وثانوي */
function applyDetectedColors(list) {
  var arr = (list || []).filter(Boolean);
  return { primaryColor: arr[0] || '', secondaryColor: arr[1] || '' };
}
function analyzePhotoColors(file) {
  return new Promise(function (resolve) {
    var url = URL.createObjectURL(file);
    var img = new Image();
    img.onload = function () {
      try {
        var size = 64;
        var canvas = document.createElement('canvas');
        canvas.width = size; canvas.height = size;
        var ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, size, size);
        var data = ctx.getImageData(0, 0, size, size).data;
        resolve(analyzePixelData(data, size, size));
      } catch (e) { resolve(null); }
      URL.revokeObjectURL(url);
    };
    img.onerror = function () { URL.revokeObjectURL(url); resolve(null); };
    img.src = url;
  });
}

function compressImageFile(file) {
  return new Promise(function (resolve, reject) {
    var url = URL.createObjectURL(file);
    var img = new Image();
    img.onload = function () {
      var maxDim = 900;
      var scale = Math.min(1, maxDim / Math.max(img.width, img.height));
      var canvas = document.createElement('canvas');
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL('image/jpeg', 0.82));
    };
    img.onerror = function () { URL.revokeObjectURL(url); reject(new Error('image load failed')); };
    img.src = url;
  });
}

/* ================= حالة الواجهة ================= */
var items = [], wearHistory = []; // ⚠️ ممنوع تسميته history لأنه بيخبط في window.history بتاع المتصفح
var settings = { cooldownDays: 7, outerMode: 'auto', occasion: 'all', season: 'all', pinnedItemId: '', lang: 'ar', theme: 'light', allowRepeat: false };
var groupFilter = 'all', onlyAvailable = false, searchText = '', colorFilter = 'all';
var currentOutfit = null, lastShownKey = null, wornKeyShown = null;
var formPhoto = null, selectedPrimary = '', selectedSecondary = '', detectedColors = [];
var toastTimer = null;

function $(id) { return document.getElementById(id); }
function toast(msg) {
  var el = $('toast');
  el.textContent = msg; el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function () { el.hidden = true; }, 2600);
}

/* ===== اللغة (عربي/إنجليزي) والثيم ===== */
function L2(arabic, english) { return LANG === 'en' ? english : arabic; }

var EN_DICT = {
  'اختارلي طقم متناسق من دولابي': 'Pick a matching outfit from your wardrobe',
  'الرئيسية': 'Home', 'دولابي': 'My Wardrobe', 'الإعدادات والسجل': 'Settings & History', 'السجل': 'History',
  'بنركّبلك طقم متناسق الألوان من القطع المتاحة عندك — من الكوتشي لحد الجاكيت — من غير ما نكرر اللي لبسته قريب.': 'We build you a color-matched outfit from your available clothes — from the shoes to the jacket — without repeating what you wore recently.',
  '🎲 اختارلي طقم': '🎲 Pick my outfit',
  'إلغاء التثبيت': 'Unpin',
  'عايز تلبس إيه النهارده؟': 'What do you want to wear today?',
  'لازم تلبس جاكيت؟': 'Must you wear a jacket?',
  'تلقائي': 'Auto', 'لازم': 'Required', 'مش لازم': 'Not required',
  '🧪 جرّب النسخة التجريبية ←': '🧪 Try the demo version →',
  '🧪 عايز تجرب بسرعة؟ فعّل النسخة التجريبية من الإعدادات ←': '🧪 Want to try quickly? Enable the demo version in Settings →',
  '🧪 النسخة التجريبية': '🧪 Demo version',
  '🧪 فعّل النسخة التجريبية (30 قطعة)': '🧪 Enable the demo version (30 items)',
  'إعدادات': 'Settings',
  'لو اخترت جاكيت أو بالطو، الأبلكيشن هيطلعلك معاه التيشرت أو القميص اللي هيتلبس تحته.': 'If you pick a jacket or coat, the app will also show the tee or shirt to wear underneath.',
  'ما تكررش الطقم ده قبل': "Don't repeat this outfit for",
  'يوم': 'days',
  'المناسبة (اختياري)': 'Occasion (optional)',
  'موسم الجو (اختياري)': 'Weather (optional)',
  'حالة دولابك': 'Your wardrobe status',
  'كل المناسبات': 'All occasions', 'كاجوال': 'Casual', 'رسمي / كلاسيك': 'Formal / Classic',
  'سيمي فورمال': 'Semi-formal', 'رياضي': 'Sport', 'خروج بالليل': 'Night out', 'شغل / جامعة': 'Work / University',
  'كل المواسم': 'All seasons', 'صيفي': 'Summer', 'شتوي': 'Winter', 'خريفي/ربيعي': 'Autumn/Spring',
  'لسه ناقصك حاجات في الدولاب': 'Still missing from your wardrobe',
  'روح أضيف هدوم': 'Go add clothes',
  'طقمك النهارده': 'Your outfit today',
  '✓ هلبس الطقم ده النهارده': "✓ I'll wear this outfit today",
  '🎲 طقم تاني': '🎲 Another outfit',
  'لو قطعة من دول مش متاحة (بتتغسل)، دوس «مش متاحة النهارده» تحت صورتها وهتتقفل في الاختيارات الجاية.': 'If any of these pieces is unavailable (being washed), tap "Not available today" under its photo and it will be excluded from future picks.',
  'دوس «اختارلي طقم» وسيب الباقي علينا': 'Tap "Pick my outfit" and leave the rest to us',
  'بنختار من القطع المتاحة عندك بس، بألوان متناسقة، ومن غير ما نكرر طقم لبسته قريب.': 'We only pick from your available items, with matching colors, without repeating an outfit you wore recently.',
  '🧪 جرّب ببيانات تجريبية': '🧪 Try sample data',
  'أضيف هدومي الأول': 'Add my clothes first',
  '+ أضيف قطعة': '+ Add item',
  'أضيف قطعة جديدة': 'Add a new item',
  'دوس هنا وارفع صورة القطعة': 'Tap here to upload the item photo',
  'من الكاميرا أو الاستوديو — الصورة بتتصغر وبتتخزن على جهازك بس': 'From camera or gallery — the photo is resized and stored only on your device',
  'شيل الصورة': 'Remove photo',
  'اسم القطعة': 'Item name',
  'نوع القطعة *': 'Layer *',
  '— اختار الطبقة —': '— Choose the layer —',
  'تيشرت / حاجة هتتلبس تحت': 'Top worn underneath',
  'جاكيت / بالطو / هودي (خارجي)': 'Outerwear (jacket / coat / hoodie)',
  'بنطلون / شورت': 'Bottoms',
  'كوتشي / جزمة': 'Shoes',
  'إكسسوار': 'Accessory',
  'التصنيف بالظبط *': 'Exact type *',
  'اختار الطبقة الأول': 'Choose the layer first',
  'الستايل / القصة': 'Fit & Style',
  'مش محدد': 'Not specified',
  'الخامة': 'Material',
  'مش محددة': 'Not specified',
  'جينز': 'Denim', 'جلد': 'Leather', 'قطن': 'Cotton', 'صوف / تقيل شتوي': 'Wool / heavy',
  'قماش رسمي': 'Formal fabric', 'خامة رياضية': 'Sport fabric', 'حاجة تانية': 'Other',
  'النقشة': 'Pattern',
  'سادة': 'Plain', 'مخطط': 'Striped', 'مقلم / كاروهات': 'Checked', 'مطبوع / عليه رسمة': 'Printed', 'منقوش': 'Patterned',
  'الموسم المناسب': 'Suitable season',
  'المناسبة': 'Occasion',
  'تنفع في كل المناسبات': 'Works for all occasions',
  'اللون الأساسي *': 'Main color *',
  'لون تاني في القطعة (اختياري — دوس تاني على نفس اللون عشان تلغيه)': 'Second color (optional — tap again to clear)',
  'متاحة دلوقتي؟': 'Available now?',
  'مش هتدخل في الاختيار العشوائي': 'Excluded from random picks',
  'ملاحظات (اختياري)': 'Notes (optional)',
  'احفظ القطعة': 'Save item',
  'إلغاء': 'Cancel',
  'كل الألوان': 'All colors',
  'تحت الجاكيت': 'Under-layer',
  'جواكت وبالطوهات': 'Jackets & coats',
  'بناطيل': 'Bottoms', 'كوتشيهات': 'Shoes', 'إكسسوارات': 'Accessories', 'الكل': 'All',
  '+ أضيف لون آخر': '+ Add another color',
  'الأول هو اللون الأساسي والتاني ثانوي — دوس × على أي لون عشان تشيله، ودوس «+ أضيف لون آخر» واختار من الباليتة اللي هتظهر لك.': 'The first is the main color and the second is secondary — tap × to remove a color, or tap "+ Add another color" and pick from the palette that appears.',
  'تكرار الأطقم': 'Outfit repeats',
  'منع التكرار (حسب الأيام)': 'Prevent repeats (by days)',
  'تكرار عادي': 'Allow repeats',
  '«تكرار عادي» بيلغي منع التكرار وانتظار القطع الأساسية — أي طقم يقدر يتكرر فورًا.': '"Allow repeats" cancels the cooldown and the main-piece waiting — any outfit can repeat immediately.',
  'قطعة لوحدها؟': 'Worn on its own?',
  'ما يتلبسش فوقه أو تحته حاجة في الطقم': 'Nothing is worn over or under it in the outfit',
  'المتاح بس': 'Available only',
  'دولابك فاضي لسه': 'Your wardrobe is still empty',
  'أضيف أول قطعة بصورتها وتصنيفها، وبعدها الأبلكيشن هيعرف يختارلك أطقم متناسقة.': 'Add your first item with a photo and category, then the app can pick matching outfits for you.',
  'نسخة احتياطية على جهازك': 'Backup on your device',
  'كل حاجة متخزنة لوكال في متصفح الجهاز ده، مفيش أي داتابيز أونلاين. اعمل نسخة احتياطية قبل ما تغيّر المتصفح أو تمسح بياناته.': 'Everything is stored locally in this device browser — no online database. Make a backup before switching browsers or clearing its data.',
  '⬇ صدّر نسخة احتياطية': '⬇ Export backup',
  '⬆ استورد نسخة': '⬆ Import backup',
  'الأطقم اللي أكدت إنك لبستها — وبيتحسب منع التكرار منها': 'Outfits you confirmed wearing — the no-repeat period is calculated from them',
  'امسح السجل': 'Clear history',
  '⚙️ الإعدادات': '⚙️ Settings',
  'مدة منع تكرار الطقم (يوم)': 'Outfit no-repeat period (days)',
  'القطع الأساسية (تيشرت/جاكيت) كمان بتتجنب إعادة استخدامها في آخر 3–5 أيام تلقائيًا، والكوتشي والبناطيل الأساسية بتتكرر بمعدل طبيعي أكتر.': 'Key pieces (tee/jacket) also avoid being reused in the last 3–5 days automatically, while shoes and basic pants repeat at a more natural rate.',
  'لسه ما سجلتش أي طقم': 'No outfits recorded yet',
  'لما يعجبك طقم دوس «هلبس الطقم ده النهارده» وهيظهر هنا، ومش هيتكرر تاني قبل ما المدة اللي حددتها تعدي.': 'When you like an outfit, tap "I\'ll wear this outfit today" and it will appear here, without repeating until your chosen period passes.'
};
var EN_PH = {
  'مثال: تيشيرت أبيض أوفر سايز، جاكيت جينز أزرق…': 'e.g. White oversized tee, blue denim jacket…',
  'دوّر باسم القطعة أو اللون أو النوع…': 'Search by name, color or type…',
  'أي حاجة تفتكرها عن القطعة دي…': 'Anything you want to remember about this item…'
};
var AR_ALGO_HTML = '<summary>🧪 إزاي الأبلكيشن بيختار؟ (الخوارزمية)</summary><ul>'
  + '<li><b>الألوان (الأعلى وزنًا):</b> بنحسب علاقة كل لونين على عجلة الألوان (Analogous / Triadic / Complementary) مع قائمة تركيبات أزياء مثبتة، والألوان المحايدة بتنفع مع أي حاجة.</li>'
  + '<li><b>توزيع 60-30-10:</b> لون مهيمن، لون داعم، وأكسنت صغير (غالبًا الكوتشي).</li>'
  + '<li><b>الستايل والرسمية:</b> توازن القصة فوق وتحت، وعدم خلط رياضي مع رسمي في طقم واحد.</li>'
  + '<li><b>التنوع والذوق:</b> القطع اللي مش اتلبست من زمان ليها أولوية، وتركيبات الألوان اللي بتلبسها وبتأكدها بتتقوى في الاختيارات الجاية.</li></ul>';
var EN_ALGO_HTML = '<summary>🧪 How does the app pick? (The algorithm)</summary><ul>'
  + '<li><b>Colors (highest weight):</b> every color pair is scored on the color wheel (Analogous / Triadic / Complementary) blended with proven fashion pairings; neutrals work with everything.</li>'
  + '<li><b>60-30-10 distribution:</b> one dominant color, a supporting color, and a small accent (usually the shoes).</li>'
  + '<li><b>Style &amp; formality:</b> balanced fits top and bottom, and never mixing pure sport with formal pieces.</li>'
  + '<li><b>Variety &amp; taste:</b> pieces not worn recently get priority, and color combos you actually wear get stronger.</li></ul>';

function captureStaticTexts() {
  document.querySelectorAll('body *').forEach(function (el) {
    if (el.tagName === 'SCRIPT' || el.tagName === 'STYLE') return;
    if (el.closest('.lang-toggle-btn,.theme-toggle-btn')) return;
    if (el.childElementCount === 0) {
      var t = el.textContent;
      if (t && t.trim() && el.dataset.arText === undefined) el.dataset.arText = t;
    }
    if (el.placeholder && el.dataset.arPh === undefined) el.dataset.arPh = el.placeholder;
  });
}
function updateLangButtons() {
  document.querySelectorAll('.lang-toggle-btn').forEach(function (b) {
    b.textContent = b.id === 'langToggle' ? (LANG === 'ar' ? 'EN' : 'عربي') : (LANG === 'ar' ? 'English' : 'العربية');
  });
}
function applyLang() {
  var rtl = LANG !== 'en';
  document.documentElement.lang = rtl ? 'ar' : 'en';
  document.documentElement.dir = rtl ? 'rtl' : 'ltr';
  document.querySelectorAll('[data-ar-text]').forEach(function (el) {
    var ar = el.dataset.arText;
    el.textContent = rtl ? ar : (EN_DICT[ar.trim()] || ar);
  });
  document.querySelectorAll('[data-ar-ph]').forEach(function (el) {
    var ar = el.dataset.arPh;
    el.placeholder = rtl ? ar : (EN_PH[ar.trim()] || ar);
  });
  var ht = document.querySelector('.hero-title');
  if (ht) ht.innerHTML = rtl
    ? 'هتلبس إيه <span class="grad-text">النهارده؟</span>'
    : 'What are you <span class="grad-text">wearing today?</span>';
  var ad = document.querySelector('.algo-details');
  if (ad) ad.innerHTML = rtl ? AR_ALGO_HTML : EN_ALGO_HTML;
  var pn = $('privacyNote');
  if (pn) pn.innerHTML = rtl
    ? '🔒 <b>خصوصيتك على جهازك:</b> البرنامج بيشتغل على جهازك بالكامل — أي صور أو بيانات بترفعها بتتخزن عندك هنا بس، ولا بتتبعت لأي سيرفر ولا أي حد خارجي يقدر يوصلها أو يعرف عنها حاجة.'
    : '🔒 <b>Your privacy stays on your device:</b> the app runs entirely on your device — any photos or data you upload are stored only here, never sent to any server, and no outsider can access or even know about them.';
  var dd = $('demoDesc');
  if (dd) dd.innerHTML = rtl
    ? '30 قطعة جاهزة للتجربة: <b>15 تيشرت + 10 بناطيل + 5 كوتشيات</b>، بصور منتجات حقيقية الشكل على خلفية نضيفة ومخزنة جوه البرنامج (شغالة أوفلاين). القطع التجريبية قطع عادية — عدّلها أو امسحها من «دولابي» في أي وقت.'
    : '30 ready-to-try items: <b>15 tees/tops + 10 pants + 5 shoes</b>, with realistic product-style photos on a clean background, stored inside the app (works offline). Demo items are regular items — edit or delete them from "My Wardrobe" anytime.';
  document.querySelectorAll('.bottom-btn').forEach(function (b) {
    b.childNodes.forEach(function (n) {
      if (n.nodeType === 3 && n.textContent.trim()) {
        n.textContent = LANG === 'en'
          ? (b.dataset.page === 'home' ? 'Pick' : b.dataset.page === 'wardrobe' ? 'Wardrobe' : 'Settings')
          : (b.dataset.page === 'home' ? 'اختارلي' : b.dataset.page === 'wardrobe' ? 'دولابي' : 'إعدادات');
      }
    });
  });
  updateLangButtons();
  applyTheme();
}
function applyTheme() {
  var dark = settings.theme === 'dark';
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  document.querySelectorAll('.theme-toggle-btn').forEach(function (b) {
    if (b.id === 'themeToggle') b.textContent = dark ? '☀️' : '🌙';
    else b.textContent = LANG === 'en'
      ? (dark ? '☀️ Light mode' : '🌙 Dark mode')
      : (dark ? '☀️ الوضع النهاري' : '🌙 الوضع الليلي');
  });
}
function populateColorFilter() {
  var sel = $('colorFilter');
  if (!sel) return;
  sel.innerHTML = '<option value="all">' + L2('كل الألوان', 'All colors') + '</option>' +
    COLORS.map(function (c) {
      return '<option value="' + c[0] + '">' + escapeHtml(colorLabel(c[0])) + '</option>';
    }).join('');
  sel.value = colorFilter;
}

function availableCount(group) {
  return items.filter(function (it) { return it.group === group && it.available; }).length;
}
function totalInGroup(group) {
  return items.filter(function (it) { return it.group === group; }).length;
}

function renderPinnedBanner() {
  var banner = $('pinnedBanner');
  if (!banner) return;
  var pin = settings.pinnedItemId ? items.find(function (x) { return x.id === settings.pinnedItemId; }) : null;
  if (!pin) { banner.hidden = true; return; }
  banner.hidden = false;
  $('pinnedBannerText').textContent = pin.available
    ? L2('📌 القطعة المثبتة: ', '📌 Pinned item: ') + pin.name + L2(' — الطقم الجاي هيتبني حولها', ' — the next outfit will be built around it')
    : L2('📌 القطعة المثبتة «', '📌 Pinned item "') + pin.name + L2('» مقفولة حاليًا ومش هتدخل الاختيار', '" is currently off and will be excluded');
}

function renderStats() {
  var row = $('statsRow');
  var totalAvail = items.filter(function (it) { return it.available; }).length;
  var offCount = items.length - totalAvail;
  var counts = [availableCount('innerTop'), availableCount('outerTop'), availableCount('bottom'), availableCount('shoes')];
  var maxCount = Math.max.apply(null, counts.concat([1]));
  function statBlock(label, emoji, n, off) {
    var pct = off ? Math.round((n / Math.max(1, items.length)) * 100) : Math.round((n / maxCount) * 100);
    return '<div class="stat-block' + (off ? ' off' : '') + '"><b>' + n + '</b><span>' + emoji + ' ' + label + '</span><div class="stat-bar"><i style="--v:' + Math.max(6, pct) + '%"></i></div></div>';
  }
  row.innerHTML =
    '<div class="stats-card"><div class="stats-head"><span>📊 ' + L2('إحصائيات دولابك', 'Your wardrobe stats') + '</span><span>' + L2('متاح دلوقتي', 'Available now') + '</span></div><div class="stats-grid">' +
    statBlock(L2('تيشرتات', 'Tops'), '👕', counts[0]) +
    statBlock(L2('جواكت', 'Jackets'), '🧥', counts[1]) +
    statBlock(L2('بناطيل', 'Bottoms'), '👖', counts[2]) +
    statBlock(L2('كوتشيهات', 'Shoes'), '👟', counts[3]) +
    statBlock(L2('مقفولة حاليًا', 'Currently off'), '🚫', offCount, true) +
    '</div></div>';
  var hint = $('availabilityHint');
  if (!items.length) hint.textContent = L2('لسه ما ضفتش أي قطعة. ابدأ من صفحة «دولابي».', 'No items yet. Start from the My Wardrobe page.');
  else if (offCount === 0) hint.textContent = L2('كل القطع متاحة حاليًا (' + items.length + ' قطعة).', 'All items are available (' + items.length + ' items).');
  else hint.textContent = L2(totalAvail + ' متاحة من ' + items.length + ' قطعة — الباقي مقفول ومش هيدخل في الاختيار.', totalAvail + ' of ' + items.length + ' items available — the rest are off and excluded from picks.');

  // صندوق النواقص
  var missing = [];
  if (!availableCount('innerTop')) missing.push(L2('قطعة تتلبس تحت (تيشرت / قميص…)', 'An under-layer piece (tee / shirt…)'));
  if (!availableCount('bottom')) missing.push(L2('بنطلون أو شورت', 'Trousers or shorts'));
  if (!availableCount('shoes')) missing.push(L2('كوتشي أو جزمة (اختياري بس بيكمّل الطقم)', 'Shoes (optional, but completes the outfit)'));
  if (missing.length && items.length) {
    $('missingBox').hidden = false;
    $('missingList').innerHTML = missing.map(function (m) { return '<li>' + L2('ناقصك: ', 'Missing: ') + escapeHtml(m) + '</li>'; }).join('');
  } else {
    $('missingBox').hidden = true;
  }
  renderPinnedBanner();
}

function pieceMetaHtml(item) {
  var bits = [];
  var cols = [item.primaryColor, item.secondaryColor].filter(Boolean);
  bits.push('<span class="meta-part">' + colorDotsHtml(cols) + escapeHtml(colorLabel(item.primaryColor)) +
    (item.secondaryColor ? ' + ' + escapeHtml(colorLabel(item.secondaryColor)) : '') + '</span>');
  var fl = fitLabel(item);
  if (fl) bits.push('<span class="meta-part">• ' + escapeHtml(fl) + '</span>');
  if (item.material) bits.push('<span class="meta-part">• ' + escapeHtml(materialLabel(item.material)) + '</span>');
  if (item.pattern && item.pattern !== 'plain') bits.push('<span class="meta-part">• ' + escapeHtml(patternLabel(item.pattern)) + '</span>');
  return bits.join('');
}

function photoHtml(item, cls) {
  if (item.photo) return '<img class="' + cls + '" src="' + item.photo + '" alt="' + escapeHtml(item.name) + '" loading="lazy" decoding="async">';
  return '<div class="' + cls + '" role="img" aria-label="' + escapeHtml(item.name) + '">' + placeholderEmoji(item) + '</div>';
}

function renderWardrobe() {
  var grid = $('wardrobeGrid');
  $('wardrobeCount').textContent = items.length
    ? L2(items.length + ' قطعة في دولابك — ' + items.filter(function (i) { return i.available; }).length + ' متاحة حاليًا',
         items.length + ' items in your wardrobe — ' + items.filter(function (i) { return i.available; }).length + ' available now')
    : '';
  var filtered = items.filter(function (it) {
    if (groupFilter !== 'all' && it.group !== groupFilter) return false;
    if (onlyAvailable && !it.available) return false;
    if (colorFilter !== 'all' && it.primaryColor !== colorFilter) return false;
    if (searchText) {
      var hay = [it.name, typeLabel(it), fitLabel(it), colorLabel(it.primaryColor), colorLabel(it.secondaryColor)]
        .join(' ').toLowerCase();
      if (hay.indexOf(searchText.toLowerCase()) < 0) return false;
    }
    return true;
  });
  filtered.sort(function (a, b) { return (b.createdAt || 0) - (a.createdAt || 0); });

  grid.innerHTML = filtered.map(function (it) {
    var pinned = settings.pinnedItemId === it.id;
    var badge = it.available
      ? '<span class="badge">' + L2('متاحة', 'Available') + '</span>'
      : '<span class="badge off">' + L2('غير متاح', 'Unavailable') + '</span>';
    return '<article class="item-card' + (it.available ? '' : ' is-off') + '" data-id="' + escapeHtml(it.id) + '">' +
      photoHtml(it, 'ph') +
      '<div class="item-body"><h3>' + escapeHtml(it.name) + '</h3>' +
      '<div class="item-sub">' + escapeHtml(typeLabel(it)) + (it.standalone ? ' • ' + L2('لوحدها', 'Standalone') : '') + '</div>' +
      '<div class="item-sub">' + pieceMetaHtml(it) + '</div>' +
      '<div class="item-status-row">' + badge +
        '<label class="avail-toggle" title="' + L2('متاحة أو لأ (دوسة واحدة بتغيّر الحالة)', 'Available toggle (one tap flips it)') + '">' +
          '<input type="checkbox" data-avail="' + escapeHtml(it.id) + '"' + (it.available ? ' checked' : '') + '>' +
          '<span class="switch" aria-hidden="true"></span><span>' + (it.available ? L2('متاحة', 'Available') : L2('غير متاح', 'Unavailable')) + '</span>' +
        '</label>' +
      '</div>' +
      '</div>' +
      '<div class="item-actions">' +
        '<span class="icon-btns">' +
          '<button type="button" class="icon-btn' + (pinned ? ' pinned' : '') + '" data-pin="' + escapeHtml(it.id) + '" aria-label="' + escapeHtml((pinned ? L2('إلغاء تثبيت ', 'Unpin ') : L2('تثبيت ', 'Pin ')) + it.name) + '">' + (pinned ? '📌 ' + L2('مثبّتة', 'Pinned') : '📌 ' + L2('ثبّت', 'Pin')) + '</button>' +
          '<button type="button" class="icon-btn" data-edit="' + escapeHtml(it.id) + '" aria-label="' + escapeHtml(L2('تعديل ', 'Edit ') + it.name) + '">✏️ ' + L2('تعديل', 'Edit') + '</button>' +
          '<button type="button" class="icon-btn" data-del="' + escapeHtml(it.id) + '" aria-label="حذف ' + escapeHtml(it.name) + '">🗑</button>' +
        '</span>' +
      '</div></article>';
  }).join('');

  var isEmptyDb = items.length === 0;
  $('wardrobeEmpty').hidden = !(isEmptyDb || filtered.length === 0);
  if (!isEmptyDb && filtered.length === 0) {
    $('wardrobeEmptyTitle').textContent = 'مفيش قطع مطابقة للفلتر ده';
    $('wardrobeEmptyText').textContent = 'جرّب تغيّر الفلتر أو البحث.';
  } else if (isEmptyDb) {
    $('wardrobeEmptyTitle').textContent = 'دولابك فاضي لسه';
    $('wardrobeEmptyText').textContent = 'أضيف أول قطعة بصورتها وتصنيفها، وبعدها الأبلكيشن هيعرف يختارلك أطقم متناسقة.';
  }
}

function renderHistory() {
  var list = $('historyList');
  $('historyEmpty').hidden = wearHistory.length > 0;
  var sorted = wearHistory.slice().sort(function (a, b) { return b.ts - a.ts; });
  list.innerHTML = sorted.map(function (h) {
    var dateStr = new Date(h.ts).toLocaleDateString(LANG === 'en' ? 'en-US' : 'ar-EG', { weekday: 'long', day: 'numeric', month: 'long' });
    var names = (h.snapshot || []).map(function (s) { return escapeHtml(s.name); }).join(' + ');
    return '<div class="history-entry">' +
      '<button type="button" class="btn-ghost small h-remove" data-history-remove="' + escapeHtml(h.id) + '">' + L2('حذف من السجل', 'Remove from history') + '</button>' +
      '<span class="h-date">📅 ' + escapeHtml(dateStr) + '</span>' +
      '<div class="h-items">' + names + '</div></div>';
  }).join('');
}

/* ترجمة تنبيهات التوليد (بتتولد بالعربي في منطق الاختيار) للوضع الإنجليزي */
function localizeWarning(w) {
  if (LANG !== 'en') return w;
  if (w.indexOf('متناسقة مع بعضها') >= 0) return 'No fully harmonious outfit was found among your available items, so the closest complete match was used — add pieces in other colors for a better match.';
  if (w.indexOf('بنفس اللون') >= 0) return 'No outfit with a different top/bottom color pairing was found, so the closest same-color match was used — add a piece in another color.';
  if (w.indexOf('لسه ما ضفتش كوتشي') >= 0) return 'No available shoes in your wardrobe yet — the outfit was generated without shoes.';
  if (w.indexOf('القطعة المثبتة') >= 0) {
    var m = w.match(/«(.+?)»/);
    return 'The pinned item "' + (m ? m[1] : '') + '" is unavailable or outside the current filters, so pinning was ignored this time.';
  }
  return w;
}

function renderOutfit(result) {
  var parts = result.parts;
  var order = [
    { key: 'outer', label: 'القطعة الخارجية' },
    { key: 'inner', label: 'اللي هيتلبس تحتها' },
    { key: 'bottom', label: 'السفلي' },
    { key: 'shoes', label: 'الكوتشي / الجزمة' }
  ];
  var stack = $('outfitStack');
  stack.innerHTML = order.filter(function (o) { return parts[o.key]; }).map(function (o) {
    var it = parts[o.key];
    return '<div class="outfit-item layer-' + o.key + '">' +
      photoHtml(it, 'ph') +
      '<div class="outfit-main">' +
        '<span class="layer-tag tag-' + o.key + '">' + escapeHtml(typeLabel(it)) + '</span>' +
        '<h3>' + escapeHtml(it.name) + '</h3>' +
        '<div class="outfit-meta">' + pieceMetaHtml(it) + '</div>' +
      '</div>' +
      '<div class="outfit-side">' +
        '<button type="button" class="btn-ghost small" data-hide-item="' + escapeHtml(it.id) +
          '" title="' + L2('اقفل القطعة دي ومش هتدخل في الاختيارات الجاية', 'Turn this piece off so it is excluded from future picks') + '">🚫 ' + L2('مش متاحة النهارده', 'Not available today') + '</button>' +
        (settings.pinnedItemId === it.id ? '' :
          '<button type="button" class="btn-ghost small" data-reroll-one="' + escapeHtml(it.id) +
          '" title="' + L2('غيّر القطعة دي بس وسيب باقي الطقم زي ما هو', 'Change only this piece and keep the rest') + '">🔁 ' + L2('غيّر دي بس', 'Change only this') + '</button>') +
      '</div></div>';
  }).join('');

  var badge = $('harmonyScore');
  badge.textContent = L2('تناسق الألوان والستايل: ', 'Color & style match: ') + result.score + '%';
  badge.classList.toggle('mid', result.score < 70);

  // شرح قصير ليه الطقم ده متناسق
  var reasons = [];
  if (parts.outer) reasons.push(itemColorScore(parts.outer, parts.inner) >= 85
    ? L2('لون ' + colorLabel(parts.outer.primaryColor) + ' ماشي حلو مع اللي هيتلبس تحته',
         colorLabel(parts.outer.primaryColor) + ' goes well with the layer underneath')
    : L2('حاولنا نوازن لون ' + colorLabel(parts.outer.primaryColor) + ' مع باقي الطقم',
         'We balanced ' + colorLabel(parts.outer.primaryColor) + ' with the rest of the outfit'));
  if (parts.inner && itemColorScore(parts.inner, parts.bottom) >= 85) {
    reasons.push(L2(colorLabel(parts.inner.primaryColor) + ' مع ' + colorLabel(parts.bottom.primaryColor) + ' تركيبة متناسقة',
                    colorLabel(parts.inner.primaryColor) + ' with ' + colorLabel(parts.bottom.primaryColor) + ' is a matching combination'));
  }
  var styleScoreNow = fitStyleScore(parts.outer || parts.inner, parts.bottom);
  if (styleScoreNow >= 90) reasons.push(L2('القصة متوازنة فوق وتحت', 'The fit is balanced top and bottom'));
  if (parts.shoes && itemColorScore(parts.bottom, parts.shoes) >= 85) {
    reasons.push(L2('الكوتشي ' + colorLabel(parts.shoes.primaryColor) + ' مكمل البنطلون كويس',
                    colorLabel(parts.shoes.primaryColor) + ' shoes complete the trousers nicely'));
  }
  $('harmonyReason').textContent = reasons.length
    ? '💡 ' + reasons.join(LANG === 'en' ? ', ' : '، ') + '.'
    : L2('💡 ده أقرب تنسيق لقيناه بالقطع المتاحة حاليًا.', '💡 This is the closest match we found with your currently available items.');

  // تفاصيل الدرجة: ليه الطقم ده كسب من بين مئات التركيبات
  var bd = result.breakdown;
  var bdEl = $('harmonyBreakdown');
  if (bd && bdEl) {
    var chips = [
      ['👔 تناسق الستايل', '👔 Style match', bd.style], ['🌈 موازنة الدرجات', '🌈 Shade balance', bd.saturation]
    ];
    bdEl.innerHTML = chips.map(function (c) {
      var label = LANG === 'en' ? c[1] : c[0];
      var val = c[2];
      return '<span class="bd-chip"><span class="bd-label">' + label + '</span>' +
        '<span class="bd-bar"><span class="bd-fill' + (val < 60 ? ' low' : '') + '" style="--v:' + val + '%"></span></span>' +
        '<b>' + val + '%</b></span>';
    }).join('');
  }

  $('outfitResult').hidden = false;
  $('emptyResult').hidden = true;
  $('wearBtn').disabled = false;
  $('wearBtn').textContent = L2('✓ هلبس الطقم ده النهارده', "✓ I'll wear this outfit today");
  wornKeyShown = null;
  (result.warnings || []).forEach(function (w) { toast(localizeWarning(w)); });
}

function readControlsToSettings() {
  settings.outerMode = document.querySelector('#outerModeGroup .active').dataset.value;
  var repeatActive = document.querySelector('#repeatModeGroup .active');
  if (repeatActive) settings.allowRepeat = repeatActive.dataset.value === 'allow';
  var cd = parseInt($('cooldownDays').value, 10);
  settings.cooldownDays = isNaN(cd) ? 7 : Math.max(0, Math.min(60, cd));
  $('cooldownDays').value = settings.cooldownDays;
  var cdSetSync = $('cooldownDaysSettings');
  if (cdSetSync) cdSetSync.value = settings.cooldownDays;
  settings.occasion = $('occasionFilter').value;
  settings.season = $('seasonFilter').value;
  saveSettings(settings);
}
function applySettingsToControls() {
  document.querySelectorAll('#outerModeGroup button').forEach(function (b) {
    b.classList.toggle('active', b.dataset.value === settings.outerMode);
  });
  $('cooldownDays').value = settings.cooldownDays;
  var cdSetInit = $('cooldownDaysSettings');
  if (cdSetInit) cdSetInit.value = settings.cooldownDays;
  document.querySelectorAll('.repeat-mode-group').forEach(function (g) {
    g.querySelectorAll('button').forEach(function (b) {
      b.classList.toggle('active', (b.dataset.value === 'allow') === !!settings.allowRepeat);
    });
  });
  var cdHomeField = $('cooldownFieldHome'); if (cdHomeField) cdHomeField.classList.toggle('is-hidden', !!settings.allowRepeat);
  var cdSettingsField = $('cooldownFieldSettings'); if (cdSettingsField) cdSettingsField.classList.toggle('is-hidden', !!settings.allowRepeat);
  var cdHomeEl3 = $('cooldownDays'); if (cdHomeEl3) cdHomeEl3.disabled = !!settings.allowRepeat;
  if (cdSetInit) cdSetInit.disabled = !!settings.allowRepeat;
  var homeGrid1 = $('homeFiltersGrid1'); if (homeGrid1) homeGrid1.classList.toggle('single-col', !!settings.allowRepeat);
  $('occasionFilter').value = settings.occasion || 'all';
  $('seasonFilter').value = settings.season || 'all';
}

function doRerollOne(itemId) {
  if (!currentOutfit) return;
  var item = items.find(function (x) { return x.id === itemId; });
  if (!item) return;
  var result = pickReplacement(currentOutfit.parts, item.group, items, {
    history: wearHistory,
    cooldownDays: settings.cooldownDays,
    occasion: settings.occasion,
    season: settings.season,
    pinnedItemId: settings.pinnedItemId,
    allowRepeat: !!settings.allowRepeat
  });
  if (!result) {
    toast(L2('مفيش بديل متناسق متاح للقطعة دي دلوقتي', 'No matching alternative available for this piece right now'));
    return;
  }
  currentOutfit = result;
  lastShownKey = result.key;
  renderOutfit(result);
  toast(L2('اتغيرت القطعة دي بس وباقي الطقم زي ما هو ✓', 'Only this piece changed — the rest of the outfit stays ✓'));
}

function doPick() {
  readControlsToSettings();
  var result = pickOutfit(items, {
    outerMode: settings.outerMode,
    cooldownDays: settings.cooldownDays,
    history: wearHistory,
    occasion: settings.occasion,
    season: settings.season,
    pinnedItemId: settings.pinnedItemId,
    allowRepeat: !!settings.allowRepeat,
    excludeKeys: lastShownKey ? [lastShownKey] : []
  });
  if (!result.ok) {
    var missingText = (result.missing || []).map(function (m) {
      return LANG === 'en' ? (GROUP_LABELS_EN[m.group] || m.label) : m.label;
    }).join(LANG === 'en' ? ', ' : '، ');
    $('pickMessage').textContent = result.reason === 'all-recent'
      ? L2('كل الأطقم الممكنة بالقطع المتاحة اتلبست في آخر ' + settings.cooldownDays +
        ' يوم. قلّل مدة منع التكرار، أو افتح قطعة مقفولة، أو أضيف قطع جديدة.',
        'Every possible outfit from your available items was worn in the last ' + settings.cooldownDays +
        ' days. Lower the no-repeat period, turn on a locked item, or add new pieces.')
      : L2('لسه ناقصك في الفلاتر الحالية (الموسم/المناسبة): ' + missingText +
        ' — ضيفها من «دولابي» أو غيّر الفلاتر فوق.',
        'Still missing under the current filters (season/occasion): ' + missingText +
        ' — add it from My Wardrobe or change the filters above.');
    // لو النتيجة المعروضة فيها قطعة اتقفلت دلوقتي، نخفيها بدل ما تعرض طقم مستحيل
    var prevOutfit = currentOutfit;
    var shownHasUnavailable = !!(prevOutfit && prevOutfit.parts && ['outer', 'inner', 'bottom', 'shoes'].some(function (k) {
      var it = prevOutfit.parts[k];
      if (!it) return false;
      var fresh = items.find(function (x) { return x.id === it.id; });
      return !!(fresh && !fresh.available);
    }));
    currentOutfit = null;
    if (shownHasUnavailable) {
      $('outfitResult').hidden = true;
      $('emptyResult').hidden = false;
    }
    renderStats();
    return;
  }
  $('pickMessage').textContent = '';
  currentOutfit = result;
  lastShownKey = result.key;
  renderOutfit(result);
  $('outfitResult').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function navigate(page) {
  document.querySelectorAll('.page').forEach(function (p) { p.classList.remove('active'); });
  $('page-' + page).classList.add('active');
  document.querySelectorAll('.nav-btn, .bottom-btn').forEach(function (b) {
    b.classList.toggle('active', b.dataset.page === page);
  });
  window.scrollTo({ top: 0 });
}

/* ===== نموذج الإضافة / التعديل ===== */
/* (خانتي الأساسي/الثانوي المنفصلتين اتشالوا — اختيار الألوان بقى من قايمة واحدة تحت الصورة) */
function refreshColorChips() {
  renderDetectedChips();
  renderAddPalette();
}

/* ===== قايمة الألوان المكتشفة من الصورة: إضافة وحذف ===== */
function syncDetectedToVars() {
  if (!detectedColors.length) return;
  var applied = applyDetectedColors(detectedColors);
  selectedPrimary = applied.primaryColor;
  selectedSecondary = applied.secondaryColor;
}
function renderDetectedChips() {
  var box = $('detectedBox');
  if (!box) return;
  box.hidden = false;
  $('detectedChips').innerHTML = detectedColors.length ? detectedColors.map(function (cid, idx) {
    var role = idx === 0 ? L2('أساسي', 'Main') : idx === 1 ? L2('ثانوي', 'Second') : '';
    var style = cid === 'multicolor'
      ? 'background:conic-gradient(#b3312c,#d29a26,#2f6b46,#335fa3,#6d5aa8,#b3312c)'
      : 'background:' + (COLOR_HEX[cid] || '#ccc');
    return '<span class="color-chip detected-chip"><span class="swatch" style="' + style + '"></span>' +
      escapeHtml(colorLabel(cid)) +
      (role ? '<span class="role-badge">' + role + '</span>' : '') +
      '<span class="remove-x" data-remove-detected="' + cid + '" role="button" tabindex="0" aria-label="' + L2('شيل اللون ده', 'Remove this color') + '">×</span></span>';
  }).join('') : '<span class="hint">' + L2('لسه ما اخترتش ألوان — دوس «+ أضيف لون آخر» واختار من الباليتة 👇', 'No colors yet — tap "+ Add another color" and pick from the palette 👇') + '</span>';
}
function addDetectedColor(cid) {
  if (detectedColors.indexOf(cid) >= 0) {
    toast(L2('اللون ده موجود أصلًا في القايمة', 'This color is already in the list'));
    return;
  }
  detectedColors.push(cid);
  syncDetectedToVars();
  renderDetectedChips();
  refreshColorChips();
  renderAddPalette();
  $('addColorPalette').hidden = true; // تتقفل تلقائيًا بعد اختيار اللون
  toast(L2('اتضاف اللون «' + colorLabel(cid) + '» للقايمة', '"' + colorLabel(cid) + '" added to the list'));
}
function removeDetectedColor(cid) {
  detectedColors = detectedColors.filter(function (x) { return x !== cid; });
  syncDetectedToVars();
  renderDetectedChips();
  refreshColorChips();
  renderAddPalette();
}
function renderAddPalette() {
  var pal = $('addColorPalette');
  if (!pal) return;
  pal.innerHTML = COLORS.map(function (c) {
    var style = c[0] === 'multicolor'
      ? 'background:conic-gradient(#b3312c,#d29a26,#2f6b46,#335fa3,#6d5aa8,#b3312c)'
      : 'background:' + c[2];
    var inList = detectedColors.indexOf(c[0]) >= 0;
    return '<button type="button" class="color-chip" data-add-color="' + c[0] + '"' + (inList ? ' disabled style="opacity:.45"' : '') +
      '><span class="swatch" style="' + style + '"></span>' + escapeHtml(colorLabel(c[0])) + '</button>';
  }).join('');
}

function populateTypes() {
  var group = $('itemGroup').value;
  var typeSel = $('itemType');
  var fits = FITS_BY_GROUP[group] || [];
  typeSel.innerHTML = group
    ? TYPES_BY_GROUP[group].map(function (p) { return '<option value="' + p[0] + '">' + escapeHtml(typeLabelById(p[0])) + '</option>'; }).join('')
    : '<option value="">اختار الطبقة الأول</option>';
  var fitSel = $('itemFit');
  fitSel.innerHTML = '<option value="">مش محدد</option>' + fits.map(function (f) {
    return '<option value="' + f + '">' + escapeHtml(fitLabelById(f)) + '</option>';
  }).join('');
  $('fitField').style.display = fits.length ? '' : 'none';
}

function isFormOpen_() {
  var bd = $('formBackdrop');
  return bd ? !bd.hidden : !$('itemForm').hidden;
}
function setFormVisible_(show) {
  var bd = $('formBackdrop');
  if (bd) bd.hidden = !show;
  $('itemForm').hidden = !show;
  document.body.classList.toggle('form-open', !!show);
  $('toggleFormBtn').textContent = show ? L2('إغلاق النموذج', 'Close form') : L2('+ أضيف قطعة', '+ Add item');
}
function setNotesVisible_(show) {
  var f = $('notesField'), b = $('notesToggleBtn');
  if (!f) return;
  f.hidden = !show;
  if (b) b.textContent = show ? L2('📝 إخفاء', '📝 Hide') : L2('📝 ملاحظة', '📝 Note');
}
function resetForm() {
  $('itemForm').reset();
  $('itemId').value = '';
  $('itemAvailable').checked = true;
  $('itemStandalone').checked = false;
  $('autoColorHint').textContent = '';
  $('itemGroup').value = '';
  populateTypes();
  formPhoto = null; selectedPrimary = ''; selectedSecondary = ''; detectedColors = [];
  refreshColorChips();
  $('addColorPalette').hidden = true;
  updatePhotoPreview();
  $('formError').hidden = true;
  $('formTitle').textContent = L2('أضيف قطعة جديدة', 'Add a new item');
  $('saveItemBtn').textContent = L2('احفظ القطعة', 'Save item');
  setNotesVisible_(false);
}
function updatePhotoPreview() {
  var img = $('photoPreview'), label = $('photoLabel'), rmBtn = $('removePhotoBtn');
  if (formPhoto) {
    img.src = formPhoto; img.hidden = false;
    label.hidden = true; rmBtn.hidden = false;
  } else {
    img.hidden = true; img.removeAttribute('src');
    label.hidden = false; rmBtn.hidden = true;
  }
}
function openFormForEdit(item) {
  resetForm();
  $('itemId').value = item.id;
  $('itemName').value = item.name || '';
  $('itemGroup').value = item.group;
  populateTypes();
  $('itemType').value = item.type || '';
  $('itemFit').value = item.fit || '';
  $('itemMaterial').value = item.material || '';
  $('itemPattern').value = item.pattern || 'plain';
  $('itemSeason').value = item.season || 'all';
  $('itemOccasion').value = item.occasion || 'any';
  $('itemNotes').value = item.notes || '';
  $('itemAvailable').checked = !!item.available;
  $('itemStandalone').checked = !!item.standalone;
  selectedPrimary = item.primaryColor || '';
  selectedSecondary = item.secondaryColor || '';
  detectedColors = [item.primaryColor, item.secondaryColor].filter(Boolean);
  formPhoto = item.photo || null;
  refreshColorChips();
  renderDetectedChips();
  $('addColorPalette').hidden = true;
  updatePhotoPreview();
  $('formTitle').textContent = L2('تعديل: ', 'Edit: ') + (item.name || '');
  $('saveItemBtn').textContent = L2('احفظ التعديلات', 'Save changes');
  setNotesVisible_(!!(item.notes && String(item.notes).trim()));
  setFormVisible_(true);
}
function toggleForm(show) {
  var willShow = (typeof show === 'boolean') ? show : !isFormOpen_();
  if (willShow && !$('itemId').value) resetForm();
  setFormVisible_(willShow);
}

function formError(msg) {
  var el = $('formError');
  el.textContent = msg; el.hidden = false;
  el.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

async function handleSaveItem(ev) {
  ev.preventDefault();
  syncDetectedToVars();
  var group = $('itemGroup').value;
  var type = $('itemType').value;
  if (!group) return formError(L2('اختار طبقة القطعة الأول (تيشرت تحت، جاكيت، بنطلون، كوتشي، إكسسوار).', 'Choose the item layer first (under-layer top, jacket, bottom, shoes, accessory).'));
  if (!type) return formError(L2('اختار التصنيف بالظبط من القايمة.', 'Choose the exact type from the list.'));
  if (!selectedPrimary) return formError(L2('اختار اللون الأساسي للقطعة.', 'Choose the main color of the item.'));
  var available = $('itemAvailable').checked;
  var name = $('itemName').value.trim();
  if (!name) name = (typeLabelById(type) || L2('قطعة', 'item')) + ' ' + colorLabel(selectedPrimary);
  var id = $('itemId').value || uid();
  var existing = items.find(function (x) { return x.id === id; });
  var now = Date.now();
  var item = {
    id: id,
    name: name,
    group: group,
    type: type,
    fit: (FITS_BY_GROUP[group] || []).length ? $('itemFit').value : '',
    material: $('itemMaterial').value,
    pattern: $('itemPattern').value || 'plain',
    season: $('itemSeason').value || 'all',
    occasion: $('itemOccasion').value || 'any',
    primaryColor: selectedPrimary,
    secondaryColor: selectedSecondary || '',
    photo: formPhoto,
    available: available,
    standalone: $('itemStandalone').checked,
    unavailableReason: '',
    notes: $('itemNotes').value.trim(),
    createdAt: existing ? existing.createdAt : now,
    updatedAt: now
  };
  await storePut(item);
  if (existing) {
    items = items.map(function (x) { return x.id === id ? item : x; });
  } else {
    items.push(item);
  }
  resetForm();
  toggleForm(false);
  renderAll();
  toast(existing ? L2('اتحفظت تعديلات القطعة ✓', 'Item changes saved ✓') : L2('اتضافت القطعة للدولاب ✓', 'Item added to your wardrobe ✓'));
}

async function addSeedItems() {
  var seeds = createSeedItems(Date.now());
  var existingNames = {};
  items.forEach(function (x) { existingNames[x.name] = true; });
  var added = 0;
  for (var i = 0; i < seeds.length; i++) {
    if (existingNames[seeds[i].name]) continue;
    await storePut(seeds[i]);
    items.push(seeds[i]);
    added++;
  }
  renderAll();
  toast(added ? L2('اتضافت ' + added + ' قطعة تجريبية — دوس «اختارلي طقم» وجرّب 🎲', added + ' sample items added — tap "Pick my outfit" and try 🎲') : L2('القطع التجريبية موجودة فعلًا في دولابك', 'Sample items are already in your wardrobe'));
}

/* ===== التصدير والاستيراد ===== */
function handleExport() {
  var payload = {
    app: 'taqmi', version: 1, exportedAt: new Date().toISOString(),
    items: items, history: wearHistory, settings: settings
  };
  var blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  var a = document.createElement('a');
  var dateStr = new Date().toISOString().slice(0, 10);
  a.href = URL.createObjectURL(blob);
  a.download = 'taqmi-backup-' + dateStr + '.json';
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
  $('backupMessage').textContent = L2('اتصدّرت نسخة احتياطية فيها ' + items.length + ' قطعة.', 'Backup exported with ' + items.length + ' items.');
}
async function handleImport(ev) {
  var file = ev.target.files[0];
  ev.target.value = '';
  if (!file) return;
  try {
    var text = await file.text();
    var data = JSON.parse(text);
    var incoming = Array.isArray(data) ? data : data.items;
    if (!Array.isArray(incoming)) throw new Error('bad format');
    var count = 0;
    for (var i = 0; i < incoming.length; i++) {
      var raw = incoming[i];
      if (!raw || !raw.group || !raw.type || !raw.primaryColor) continue;
      var item = {
        id: raw.id || uid(), name: raw.name || typeLabelById(raw.type),
        group: raw.group, type: raw.type, fit: raw.fit || '',
        material: raw.material || '', pattern: raw.pattern || 'plain',
        season: raw.season || 'all', occasion: raw.occasion || 'any',
        primaryColor: raw.primaryColor, secondaryColor: raw.secondaryColor || '',
        photo: raw.photo || null, available: raw.available !== false,
        standalone: raw.standalone === true,
        unavailableReason: raw.unavailableReason || '', notes: raw.notes || '',
        createdAt: raw.createdAt || Date.now(), updatedAt: Date.now()
      };
      await storePut(item);
      count++;
    }
    items = await storeGetAll();
    if (Array.isArray(data.history)) { wearHistory = data.history; saveHistory(wearHistory); }
    renderAll();
    $('backupMessage').textContent = L2('اتستوردت ' + count + ' قطعة بنجاح ✓', 'Imported ' + count + ' items successfully ✓');
    toast(L2('اتستوردت النسخة الاحتياطية ✓', 'Backup imported ✓'));
  } catch (e) {
    $('backupMessage').textContent = L2('الملف ده مش نسخة احتياطية سليمة من طقمي.', 'This file is not a valid TAQMI backup.');
  }
}

function renderAll() {
  renderStats();
  renderWardrobe();
  renderHistory();
}

/* ================= التهيئة ================= */
async function init() {
  var saved = loadSettings();
  settings = Object.assign(settings, saved);
  wearHistory = loadHistory();
  LANG = settings.lang === 'en' ? 'en' : 'ar';
  captureStaticTexts();
  applyTheme();
  applyLang();
  populateColorFilter();
  applySettingsToControls();

  items = await storeGetAll();
  renderAll();
  resetForm();

  // التنقل بين الصفحات
  document.querySelectorAll('.nav-btn, .bottom-btn').forEach(function (b) {
    b.addEventListener('click', function () { navigate(b.dataset.page); });
  });
  document.querySelectorAll('[data-goto]').forEach(function (b) {
    b.addEventListener('click', function () { navigate(b.dataset.goto); });
  });

  // عناصر التحكم في اختيار الطقم
  $('outerModeGroup').querySelectorAll('button').forEach(function (b) {
    b.addEventListener('click', function () {
      document.querySelectorAll('#outerModeGroup button').forEach(function (x) { x.classList.remove('active'); });
      b.classList.add('active');
      readControlsToSettings();
    });
  });
  ['cooldownDays', 'occasionFilter', 'seasonFilter'].forEach(function (id) {
    $(id).addEventListener('change', readControlsToSettings);
  });
  document.querySelectorAll('.repeat-mode-group button').forEach(function (b) {
    b.addEventListener('click', function () {
      settings.allowRepeat = b.dataset.value === 'allow';
      saveSettings(settings);
      applySettingsToControls();
    });
  });
  $('pickBtn').addEventListener('click', doPick);
  $('rerollBtn').addEventListener('click', doPick);

  // الثيم واللغة والإعدادات من صفحة الإعدادات والسجل
  document.querySelectorAll('.theme-toggle-btn').forEach(function (b) {
    b.addEventListener('click', function () {
      settings.theme = (settings.theme === 'dark') ? 'light' : 'dark';
      saveSettings(settings);
      applyTheme();
    });
  });
  document.querySelectorAll('.lang-toggle-btn').forEach(function (b) {
    b.addEventListener('click', function () {
      LANG = (LANG === 'en') ? 'ar' : 'en';
      settings.lang = LANG;
      saveSettings(settings);
      applyLang();
      populateColorFilter();
      populateTypes();
      refreshColorChips();
      renderAll();
      if (currentOutfit) renderOutfit(currentOutfit);
      $('toggleFormBtn').textContent = isFormOpen_() ? L2('إغلاق النموذج', 'Close form') : L2('+ أضيف قطعة', '+ Add item');
      setNotesVisible_(!$('notesField').hidden);
    });
  });
  var cdSettingsInput = $('cooldownDaysSettings');
  if (cdSettingsInput) cdSettingsInput.addEventListener('change', function () {
    var v = parseInt(cdSettingsInput.value, 10);
    settings.cooldownDays = isNaN(v) ? 7 : Math.max(0, Math.min(60, v));
    $('cooldownDays').value = settings.cooldownDays;
    cdSettingsInput.value = settings.cooldownDays;
    saveSettings(settings);
  });
  $('colorFilter').addEventListener('change', function (ev) {
    colorFilter = ev.target.value;
    renderWardrobe();
  });
  $('unpinBtn').addEventListener('click', function () {
    settings.pinnedItemId = '';
    saveSettings(settings);
    renderStats();
    renderWardrobe();
    toast(L2('اتلغى التثبيت', 'Unpinned'));
  });

  $('wearBtn').addEventListener('click', function () {
    if (!currentOutfit || wornKeyShown === currentOutfit.key) return;
    var parts = currentOutfit.parts;
    var order = [parts.outer, parts.inner, parts.bottom, parts.shoes].filter(Boolean);
    wearHistory.unshift({
      id: uid(),
      ts: Date.now(),
      key: currentOutfit.key,
      itemIds: order.map(function (x) { return x.id; }),
      snapshot: order.map(function (x) {
        return { name: x.name, type: x.type, fit: x.fit, primaryColor: x.primaryColor };
      })
    });
    saveHistory(wearHistory);
    wornKeyShown = currentOutfit.key;
    lastShownKey = null; // بعد التأكيد باللبس الطقم يرجع متاح للاختيار تاني فورًا (خصوصًا في وضع التكرار العادي)
    $('wearBtn').disabled = true;
    $('wearBtn').textContent = L2('✓ اتسجل إنك لبسته النهارده', '✓ Saved as worn today');
    renderHistory();
    toast(settings.allowRepeat
      ? L2('اتسجل ✓ وتقدر تكرره في أي وقت عادي', 'Saved ✓ You can repeat it anytime')
      : L2('اتسجل ✓ الطقم ده مش هيتكرر قبل ' + settings.cooldownDays + ' يوم', 'Saved ✓ This outfit will not repeat for ' + settings.cooldownDays + ' days'));
  });

  // إخفاء قطعة من الطقم الناتج + إعادة اختيار
  document.addEventListener('click', async function (ev) {
    var removeDetectedBtn = ev.target.closest('[data-remove-detected]');
    if (removeDetectedBtn) { removeDetectedColor(removeDetectedBtn.dataset.removeDetected); return; }
    var addColorBtn = ev.target.closest('[data-add-color]');
    if (addColorBtn) { addDetectedColor(addColorBtn.dataset.addColor); return; }
    var rerollOneBtn = ev.target.closest('[data-reroll-one]');
    if (rerollOneBtn) { doRerollOne(rerollOneBtn.dataset.rerollOne); return; }
    var pinBtn = ev.target.closest('[data-pin]');
    if (pinBtn) {
      var pinId = pinBtn.dataset.pin;
      var wasPinned = settings.pinnedItemId === pinId;
      settings.pinnedItemId = wasPinned ? '' : pinId;
      saveSettings(settings);
      renderStats();
      renderWardrobe();
      toast(wasPinned
        ? L2('اتلغى التثبيت', 'Unpinned')
        : L2('اتثبتت القطعة 📌 الطقم الجاي هيتبني حولها', 'Pinned 📌 — the next outfit will be built around it'));
      return;
    }
    var hideBtn = ev.target.closest('[data-hide-item]');
    if (hideBtn) {
      var item = items.find(function (x) { return x.id === hideBtn.dataset.hideItem; });
      if (item) {
        item.available = false;
        item.unavailableReason = '';
        item.updatedAt = Date.now();
        await storePut(item);
        toast(L2('اتقفلت «' + item.name + '» — افتحها تاني من دولابي في أي وقت', '"' + item.name + '" turned off — turn it back on anytime from My Wardrobe'));
      }
      renderAll();
      doPick();
      return;
    }
    var editBtn = ev.target.closest('[data-edit]');
    if (editBtn) {
      var ed = items.find(function (x) { return x.id === editBtn.dataset.edit; });
      if (ed) { navigate('wardrobe'); openFormForEdit(ed); }
      return;
    }
    var delBtn = ev.target.closest('[data-del]');
    if (delBtn) {
      var del = items.find(function (x) { return x.id === delBtn.dataset.del; });
      if (del && window.confirm('تحذف «' + del.name + '» من دولابك؟ الصورة والبيانات هتتمسح من الجهاز.')) {
        await storeRemove(del.id);
        items = items.filter(function (x) { return x.id !== del.id; });
        renderAll();
        toast(L2('اتحذفت القطعة', 'Item deleted'));
      }
      return;
    }
    var histDel = ev.target.closest('[data-history-remove]');
    if (histDel) {
      wearHistory = wearHistory.filter(function (h) { return h.id !== histDel.dataset.historyRemove; });
      saveHistory(wearHistory);
      renderHistory();
      toast(L2('اتشال الطقم من السجل', 'Removed from history'));
    }
  });

  // تغيير إتاحة قطعة من كارت الدولاب
  $('wardrobeGrid').addEventListener('change', async function (ev) {
    var cb = ev.target.closest('[data-avail]');
    if (!cb) return;
    var item = items.find(function (x) { return x.id === cb.dataset.avail; });
    if (!item) return;
    item.available = cb.checked;
    item.unavailableReason = '';
    item.updatedAt = Date.now();
    await storePut(item);
    renderStats();
    // أنيميشن بطيء على الكارت نفسه قبل إعادة رسم الشبكة: بيغمق لما القطعة تقفل وبيفتح لما ترجع متاحة
    var card = cb.closest('.item-card');
    if (card) {
      card.classList.toggle('is-off', !item.available);
      var bdEl = card.querySelector('.badge');
      if (bdEl) {
        bdEl.classList.toggle('off', !item.available);
        bdEl.textContent = item.available ? L2('متاحة', 'Available') : L2('غير متاح', 'Unavailable');
      }
      var labSpans = card.querySelectorAll('.avail-toggle > span');
      if (labSpans.length > 1) labSpans[1].textContent = item.available ? L2('متاحة', 'Available') : L2('غير متاح', 'Unavailable');
      setTimeout(renderWardrobe, 620);
    } else {
      renderWardrobe();
    }
    toast(item.available ? L2('«' + item.name + '» بقت متاحة ✓', '"' + item.name + '" is now available ✓') : L2('اتقفلت «' + item.name + '» ومش هتدخل في الاختيار', '"' + item.name + '" turned off and excluded from picks'));
  });

  // فلاتر الدولاب
  $('groupFilterChips').querySelectorAll('.chip').forEach(function (chip) {
    chip.addEventListener('click', function () {
      $('groupFilterChips').querySelectorAll('.chip').forEach(function (x) { x.classList.remove('active'); });
      chip.classList.add('active');
      groupFilter = chip.dataset.group;
      renderWardrobe();
    });
  });
  $('onlyAvailableToggle').addEventListener('change', function (ev) {
    onlyAvailable = ev.target.checked;
    renderWardrobe();
  });
  $('wardrobeSearch').addEventListener('input', function (ev) {
    searchText = ev.target.value.trim();
    renderWardrobe();
  });

  // نموذج الإضافة
  $('toggleFormBtn').addEventListener('click', function () { toggleForm(); });
  $('cancelFormBtn').addEventListener('click', function () { resetForm(); toggleForm(false); });
  $('closeFormBtn').addEventListener('click', function () { resetForm(); toggleForm(false); });
  $('notesToggleBtn').addEventListener('click', function () {
    var show = $('notesField').hidden;
    setNotesVisible_(show);
    if (show) $('itemNotes').focus();
  });
  $('formBackdrop').addEventListener('click', function (ev) {
    if (ev.target === $('formBackdrop')) { resetForm(); toggleForm(false); }
  });
  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape' && isFormOpen_()) { resetForm(); toggleForm(false); }
  });
  $('emptyAddBtn').addEventListener('click', function () { toggleForm(true); });
  $('itemGroup').addEventListener('change', populateTypes);
  // (مفيش سبب للإغلاق: الزرار بيقلب القطعة متاحة/مش متاحة على طول)
  $('photoInput').addEventListener('change', async function (ev) {
    var file = ev.target.files[0];
    ev.target.value = '';
    if (!file) return;
    try {
      formPhoto = await compressImageFile(file);
    } catch (e) {
      formPhoto = await new Promise(function (resolve) {
        var r = new FileReader();
        r.onload = function () { resolve(r.result); };
        r.onerror = function () { resolve(null); };
        r.readAsDataURL(file);
      });
    }
    updatePhotoPreview();
    if (formPhoto) {
      try {
        var detected = await analyzePhotoColors(file);
        if (detected && detected.colors && detected.colors.length) {
          detectedColors = detected.colors.slice();
          syncDetectedToVars();
          renderDetectedChips();
          refreshColorChips();
          $('addColorPalette').hidden = true;
          $('autoColorHint').textContent =
            L2('🎨 اكتشفنا الألوان من الصورة: ', '🎨 We detected colors from the photo: ') +
            detected.colors.map(function (cid) { return colorLabel(cid); }).join(' + ') +
            L2(' — شيل أو ضيف من القايمة تحت.', ' — remove or add from the list below.');
        }
      } catch (e) { /* كشف اللون اختياري: الصورة اتحفظت خلاص */ }
    }
  });
  $('addDetectedBtn').addEventListener('click', function () {
    var pal = $('addColorPalette');
    pal.hidden = !pal.hidden;
    if (!pal.hidden) renderAddPalette();
  });
  $('removePhotoBtn').addEventListener('click', function () {
    formPhoto = null;
    updatePhotoPreview();
  });
  $('itemForm').addEventListener('submit', handleSaveItem);

  // بيانات تجريبية + باك أب + سجل
  $('seedBtnSettings').addEventListener('click', function () {
    addSeedItems().then(function () { navigate('home'); });
  });
  document.querySelectorAll('.demo-try-link').forEach(function (a) {
    a.addEventListener('click', function (ev) {
      ev.preventDefault();
      navigate('history');
      setTimeout(function () {
        var el = $('demoSection');
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
          el.classList.remove('demo-flash'); void el.offsetWidth; el.classList.add('demo-flash');
        }
      }, 90);
    });
  });
  $('exportBtn').addEventListener('click', handleExport);
  $('importInput').addEventListener('change', handleImport);
  $('clearHistoryBtn').addEventListener('click', function () {
    if (!wearHistory.length) return toast(L2('السجل فاضي أصلًا', 'History is already empty'));
    if (window.confirm('تمسح سجل اللبس كله؟ بعد كده منع التكرار هيبدأ من الصفر.')) {
      wearHistory = [];
      saveHistory(wearHistory);
      renderHistory();
      toast(L2('اتمسح السجل', 'History cleared'));
    }
  });

  if ('serviceWorker' in navigator && location.protocol.indexOf('http') === 0) {
    navigator.serviceWorker.register('sw.js').catch(function () { /* التثبيت على الشاشة الرئيسية اختياري */ });
  }
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
}

/* تصدير الدوال النقية للاختبارات في Node (بيتجاهل في المتصفح) */
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    pickOutfit: pickOutfit, scoreOutfit: scoreOutfit, scoreOutfitDetailed: scoreOutfitDetailed,
    outfitKey: outfitKey,
    colorIdPairScore: colorIdPairScore, itemColorScore: itemColorScore, theoryPairScore: theoryPairScore,
    hexToHsl: hexToHsl, hueDiff: hueDiff,
    fitStyleScore: fitStyleScore, layerStyleScore: layerStyleScore,
    distributionScore: distributionScore, saturationBalanceScore: saturationBalanceScore,
    formalityOf: formalityOf, formalityScore: formalityScore,
    colorPairAffinityScore: colorPairAffinityScore, varietyScore: varietyScore,
    finalScoreParts: finalScoreParts, pickReplacement: pickReplacement,
    isHarmoniousOutfit: isHarmoniousOutfit, outfitCorePairScores: outfitCorePairScores, loudChromaticCount: loudChromaticCount,
    analyzePixelData: analyzePixelData, colorFromRgb: colorFromRgb, applyDetectedColors: applyDetectedColors,
    createSeedItems: createSeedItems, COLORS: COLORS
  };
}
