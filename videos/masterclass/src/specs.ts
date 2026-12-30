import {Spec} from './engine/Episode';

/* Price paths reused across episodes (pivot values for zigzag) */
const BRK = [40, 60, 48, 60, 52, 70, 64, 80];   // clean breakout above 60
const FAKE = [40, 60, 48, 60, 52, 66, 54, 46];  // pokes above 60, falls back
const UP = [30, 50, 40, 60, 50, 70];
const CHOCH = [30, 50, 40, 60, 50, 70, 58, 44];
const RETEST = [40, 60, 48, 60, 52, 68, 60, 76];
const R = {v: 60, c: 'dn', label: 'RESISTANCE'};

export const SPECS: Spec[] = [
  /* =================================== FOREX CITY (Badini) =================================== */
  {id: 'fc02', brand: 'fc', ep: 'EP 02', title: 'SUPPORT & RESISTANCE', beats: [
    {h: ['بۆچی نرخ', 'پاشڤە دزڤریت؟'], v: {k: 'chart', piv: [42, 60, 46, 60, 44, 59, 45], leg: 4, r0: 0.5, levels: [{v: 60, c: 'a', at: 'دگەهیتە'}]}},
    {h: ['د شارتیدا', 'هندەک ناوچە هەن'], v: {k: 'chart', piv: [36, 52, 38, 53, 37, 54, 40], leg: 4, full: true, zones: [{a: 50, b: 54, c: 'dn', at: 'ناوچە'}, {a: 35, b: 39, c: 'up', at: 'ناوچان'}]}},
    {h: ['ژ خوارڤە بەرەڤ ژۆر', 'SUPPORT', 'up'], v: {k: 'chart', piv: [62, 40, 56, 40, 58, 41, 64], leg: 4, zones: [{a: 37, b: 43, c: 'up', label: 'SUPPORT', at: 'Support'}], labels: [{p: 1, text: '↑', c: 'up', pos: 'bottom', at: 'خوارڤە'}, {p: 3, text: '↑', c: 'up', pos: 'bottom', at: 'ژۆر'}]}},
    {h: ['ژ ژۆرڤە بەرەڤ خوار', 'RESISTANCE', 'dn'], v: {k: 'chart', piv: [32, 56, 38, 56, 36, 55, 30], leg: 4, zones: [{a: 53, b: 59, c: 'dn', label: 'RESISTANCE', at: 'Resistance'}], labels: [{p: 1, text: '↓', c: 'dn', at: 'ژۆرڤە'}, {p: 3, text: '↓', c: 'dn', at: 'خوار'}]}},
    {n: 2, h: ['ئەڤ ناوچە هەمیشە', 'نرخێ ڕاناگرن', 'w'], v: {k: 'chart', piv: [40, 60, 46, 60, 48, 78], leg: 4, steps: [['ڕاناگرن', 0.55], ['بشکێنیت', 1]], levels: [{...R, label: 'RESISTANCE'}], badge: {text: 'BREAKOUT', c: 'w', at: 'بشکێنیت'}}},
    {h: ['ناوچەن', 'نە دیوار', 'w'], frame: false, v: {k: 'cards', items: [{text: 'SUPPORT', c: 'up', at: 'Support'}, {text: 'RESISTANCE', c: 'dn', at: 'Resistance'}, {text: 'نە دیوار', c: 'w', at: 'دیوارێن'}]}},
  ]},
  {id: 'fc03', brand: 'fc', ep: 'EP 03', title: 'BREAKOUT VS FAKEOUT', beats: [
    {h: ['هەر شکاندنەکا Resistance', 'Breakout ـە؟'], v: {k: 'chart', piv: BRK, r0: 0.4, levels: [R], badge: {text: '?', c: 'a', at: 'Breakout'}}},
    {n: 3, h: ['نموونەیا ئێکێ', 'FAKEOUT', 'w'], v: {k: 'chart', piv: FAKE, r0: 0.45, steps: [['دەرباز', 0.72], ['دزڤریتە', 1]], levels: [R], badge: {text: 'FAKEOUT', c: 'w', at: 'Fakeout'}}},
    {n: 2, h: ['نموونەیا دووێ', 'BREAKOUT', 'up'], v: {k: 'chart', piv: BRK, r0: 0.45, steps: [['شەمە', 0.7], ['بەردەوام', 1]], levels: [R], badge: {text: 'BREAKOUT', c: 'up', at: 'Breakout'}}},
    {h: ['جوداهی د گرتنا شەمێ', 'و جووڵەیا نرخیدایە'], v: {k: 'split', L: {title: 'FAKEOUT', tc: 'w', piv: FAKE, full: true, levels: [R]}, R: {title: 'BREAKOUT', tc: 'up', piv: BRK, full: true, levels: [R]}, focus: [['شەمێ', 'both']]}},
    {h: ['هیچ Breakout ـەک', 'گەرەنتی ناکەت', 'w'], v: {k: 'big', text: 'NO GUARANTEE', c: 'w', size: 100, at: 'گەرەنتی', ghost: {piv: BRK, full: true}}},
  ]},
  {id: 'fc04', brand: 'fc', ep: 'EP 04', title: 'LIQUIDITY', beats: [
    {h: ['Liquidity', 'ب چ مانایە؟'], v: {k: 'big', text: 'LIQUIDITY', size: 150, at: 'Liquidity', ghost: {piv: [40, 60, 46, 60, 45, 60, 46], full: true}}},
    {h: ['ب شێوازەکێ سادە', 'LIQUIDITY'], frame: false, v: {k: 'cards', items: [{text: 'BUY', c: 'up', at: 0.3}, {text: 'SELL', c: 'dn', at: 'بفرۆشیت'}, {text: 'بێ گوهۆڕینەکا مەزن', c: 'a', at: 'گوهۆڕینەکا'}]}},
    {h: ['لووتکە و نزمگەهێن', 'هەڤسان'], v: {k: 'chart', piv: [42, 60, 45, 60, 45, 60, 46], leg: 4, r0: 0.6, levels: [{v: 60, c: 'b', label: 'EQUAL HIGHS', at: 'لووتکەیێن'}, {v: 45, c: 'b', label: 'EQUAL LOWS', at: 'نزمگەهێن'}]}},
    {h: ['ئەگەر هەیە', 'ORDERS · STOPS'], v: {k: 'chart', piv: [42, 60, 45, 60, 45, 60, 46], leg: 4, full: true, zones: [{a: 60, b: 64, c: 'w', label: 'STOP ORDERS?', at: 'Stop'}, {a: 41, b: 45, c: 'w', label: 'ORDERS?', at: 'Order'}]}},
    {h: ['دەمێ نرخ دگەهیتە', 'جووڵە دکاریت زێدەتر بیت'], v: {k: 'chart', piv: [42, 60, 45, 60, 45, 61, 47, 74], leg: 4, steps: [['دگەهیتە', 0.75], ['زێدەتر', 1]], levels: [{v: 60, c: 'b'}], badge: {text: 'SIMULATION', c: 'a', at: 'زێدەتر'}}},
    {n: 2, h: ['تەنێ ئەگەرە', 'نە زانیاری پشتڕاستکری', 'w'], v: {k: 'big', text: '?', size: 300, c: 'w', sub: 'NOT CONFIRMED DATA', subAt: 'ئەگەرە', ghost: {piv: [42, 60, 45, 60, 45, 60, 46], full: true}}},
  ]},
  {id: 'fc05', brand: 'fc', ep: 'EP 05', title: 'PULLBACK & RETEST', beats: [
    {n: 2, h: ['Trend', 'گوهۆڕی؟'], v: {k: 'chart', piv: [30, 46, 40, 58, 50, 66, 58, 63], leg: 4, steps: [['ژۆر', 0.75], ['خوارێ', 1]], labels: [{p: 6, text: 'PULLBACK', c: 'w', pos: 'bottom', at: 'نە'}]}},
    {h: ['جووڵەیەکا کورت', 'PULLBACK', 'w'], v: {k: 'chart', piv: [30, 50, 42, 60, 52, 70], leg: 4, labels: [{p: 2, text: 'PULLBACK', c: 'w', pos: 'bottom', at: 'Pullback'}, {p: 4, text: 'PULLBACK', c: 'w', pos: 'bottom', at: 'بەرامبەر'}], path: {ps: [0, 1, 3, 5], use: 'h', c: 'a', at: 'سەرەکی'}}},
    {h: ['پشتی شکاندنێ', 'RETEST'], v: {k: 'chart', piv: RETEST, levels: [{v: 60, c: 'b', at: 'ناوچەیەکێ'}], labels: [{p: 6, text: 'RETEST', c: 'a', pos: 'bottom', at: 'دزڤریت'}]}},
    {n: 2, h: ['Resistance', 'دبیتە Support؟'], v: {k: 'chart', piv: RETEST, full: true, zones: [{a: 58, b: 62, c: 'dn', label: 'RESISTANCE', x0: 0, x1: 0.5, at: 'Resistance'}, {a: 58, b: 62, c: 'up', label: 'SUPPORT', x0: 0.5, x1: 1, at: 'Support'}]}},
    {h: ['هەر Retest ـەک', 'سەرکەفتی نابیت', 'w'], v: {k: 'chart', piv: [40, 60, 48, 60, 52, 68, 58, 42], levels: [{v: 60, c: 'b'}], labels: [{p: 7, text: 'FAILED', c: 'w', pos: 'bottom', at: 'سەرکەفتی'}]}},
  ]},
  {id: 'fc06', brand: 'fc', ep: 'EP 06', title: 'SUPPLY & DEMAND', beats: [
    {h: ['بۆچی نرخ', 'ب خێرایی دویر دکەڤیت؟'], v: {k: 'chart', piv: [44, 40, 43, 41, 74], leg: [3, 3, 3, 4], steps: [['خێرایی', 1]], r0: 0.55, zones: [{a: 38, b: 45, c: 'a', at: 'ناوچەیەکێ', x1: 0.6}]}},
    {h: ['Technical Analysis', 'SUPPLY & DEMAND'], frame: false, v: {k: 'cards', items: [{text: 'SUPPLY', c: 'dn', at: 0.3}, {text: 'DEMAND', c: 'up', at: 'Demand'}]}},
    {h: ['DEMAND ZONE', 'بەرەڤ ژۆر', 'up'], v: {k: 'chart', piv: [60, 40, 44, 41, 76], leg: [4, 3, 3, 4], zones: [{a: 38, b: 45, c: 'up', label: 'DEMAND ZONE', at: 'Demand'}]}},
    {h: ['SUPPLY ZONE', 'بەرەڤ خوار', 'dn'], v: {k: 'chart', piv: [40, 72, 67, 70, 36], leg: [4, 3, 3, 4], zones: [{a: 66, b: 73, c: 'dn', label: 'SUPPLY ZONE', at: 'Supply'}]}},
    {n: 2, h: ['با سەرەدانا', 'نموونەیەکێ بکەین'], v: {k: 'chart', piv: [52, 44, 47, 44, 76, 70], leg: [3, 3, 3, 5, 3], r0: 0.5, steps: [['جووڵەیەکا', 0.7], ['Demand', 1]], zones: [{a: 42, b: 48, c: 'up', label: 'DEMAND?', at: 'Demand'}]}},
    {n: 2, h: ['تەنێ شێوازەکن', 'بۆ ڤەکۆلینا شارتی'], v: {k: 'split', L: {title: 'REACTION', tc: 'up', piv: [72, 45, 62, 46, 74], leg: 4, full: true, zones: [{a: 42, b: 48, c: 'up'}]}, R: {title: 'NO REACTION', tc: 'w', piv: [72, 45, 62, 40, 30], leg: 4, full: true, zones: [{a: 42, b: 48, c: 'up'}]}, focus: [['Order', 'R']]}},
  ]},
  {id: 'fc07', brand: 'fc', ep: 'EP 07', title: 'FAIR VALUE GAP', beats: [
    {h: ['FAIR VALUE GAP', 'چییە؟'], v: {k: 'fvg', gap: 'Gap', badge: {text: 'FVG', c: 'x', at: 'دیتن'}}},
    {h: ['FVG', 'سێ شەمە'], v: {k: 'fvg', num: true, c1: 'شێوازەکە', c2: 'شیکرنا', c3: 'شەمەیان', gap: 'دیارکرن'}},
    {h: ['شەمەیا ١ و ٣', 'ناوچەیەک دەمینیت'], v: {k: 'fvg', num: true, lo: 'نزمتری', hi: 'بلندترین', gap: 'ناوچەیەک'}},
    {h: ['ئەو ناوچە', 'FAIR VALUE GAP'], v: {k: 'fvg', badge: {text: 'FAIR VALUE GAP', c: 'x', at: 'Fair'}}},
    {h: ['دیسان بگەهیتە', 'وێ ناوچەیێ'], v: {k: 'fvg', out: 'fill', outAt: 'چاوەڕێ'}},
    {h: ['نرخ نەچار نینە', 'بۆ وێ ناوچەیێ بزڤریت', 'w'], v: {k: 'fvg', out: 'nofill', outAt: 'نرخ'}},
    {h: ['FVG ب تنێ', 'نیشانە نینە', 'w'], v: {k: 'big', text: 'NOT A SIGNAL', c: 'w', size: 100, at: 'نیشانەیا', ghost: {piv: [40, 50, 78, 84], leg: 1, full: true}}},
  ]},
  {id: 'fc08', brand: 'fc', ep: 'EP 08', title: 'BOS & CHoCH', beats: [
    {h: ['کەنگی BOS ـە؟', 'کەنگی CHoCH ـە؟'], v: {k: 'big', text: 'BOS · CHoCH', size: 115, at: 'BOS', ghost: {piv: CHOCH, full: true}}},
    {h: ['SMART MONEY CONCEPTS', 'BOS', 'up'], v: {k: 'chart', piv: UP, levels: [{v: 60, c: 'b', x0: 0.4, at: 'لووتکە'}], labels: [{p: 5, text: 'BOS', c: 'up', at: 'شکاندنا'}]}},
    {h: ['UPTREND', 'BOS', 'up'], v: {k: 'chart', piv: [30, 50, 40, 60, 50, 70, 60, 80], full: true, levels: [{v: 60, c: 'b', x0: 0.3, x1: 0.75}, {v: 70, c: 'b', x0: 0.55}], labels: [{p: 5, text: 'BOS', c: 'up', at: 'Uptrend'}, {p: 7, text: 'BOS', c: 'up', at: 'BOS'}]}},
    {h: ['نزمگەها گرنگ', 'CHoCH', 'w'], v: {k: 'chart', piv: CHOCH, r0: 0.7, levels: [{v: 50, c: 'w', label: 'LOW', x0: 0.45, at: 'نزمگەها'}], labels: [{p: 7, text: 'CHoCH', c: 'w', pos: 'bottom', at: 'CHoCH'}]}},
    {h: ['گوهۆڕینا', 'MARKET STRUCTURE'], v: {k: 'chart', piv: CHOCH, full: true, levels: [{v: 50, c: 'w', x0: 0.45}], labels: [{p: 7, text: 'CHoCH', c: 'w', pos: 'bottom'}], badge: {text: 'POSSIBLE SHIFT', c: 'w', at: 'Market'}}},
    {h: ['CHoCH', 'گەرەنتی نینە', 'w'], v: {k: 'chart', piv: [30, 50, 40, 60, 50, 70, 58, 44, 62, 78], r0: 0.75, levels: [{v: 50, c: 'w', x0: 0.4}], labels: [{p: 7, text: 'CHoCH', c: 'w', pos: 'bottom'}, {p: 9, text: '↑', c: 'up', at: 'گەرەنتیا'}]}},
  ]},
  {id: 'fc09', brand: 'fc', ep: 'EP 09', title: 'MULTI-TIMEFRAME', beats: [
    {h: ['هەمان شارت', 'دوو ئاڕاستە؟'], v: {k: 'tf', rows: [undefined, undefined, 'Timeframe#2'], pb: 'خوارە'}},
    {h: ['هەر Timeframe ـەک', 'ماوەیەکا جودا'], v: {k: 'tf', rows: [undefined, undefined, undefined], box: 'ماوەیەکا'}},
    {n: 2, h: ['H4 · H1 · M15', 'چەند ماوە؟'], v: {k: 'tf', rows: ['H4', 'H1', 'M15']}},
    {h: ['د M15 ـێدا', 'PULLBACK', 'w'], v: {k: 'tf', rows: [undefined, undefined, undefined], pb: 'Pullback', box: 'مەزن'}},
    {h: ['MULTI-TIMEFRAME', 'ANALYSIS'], frame: false, v: {k: 'cards', items: [{text: 'H4', c: 'a', at: 'Multi'}, {text: 'H1', c: 'b', at: 'هاریکارە'}, {text: 'M15', c: 'w', at: 'دیدەکێن'}]}},
    {h: ['هەڤڕایی Timeframe ـان', 'گەرەنتی ناکەت', 'w'], v: {k: 'big', text: 'NO GUARANTEE', c: 'w', size: 100, at: 'گەرەنتی', ghost: {piv: UP, full: true}}},
  ]},
  {id: 'fc10', brand: 'fc', ep: 'EP 10', title: 'RISK MANAGEMENT', beats: [
    {h: ['پیڤانا سەرکەفتنێ', 'تەنێ قازانجە؟'], v: {k: 'rr', path: 'win', pathAt: 0}},
    {h: ['Risk Management', 'بەشەکا گرنگە'], v: {k: 'big', text: 'RISK MANAGEMENT', size: 76, at: 'Risk'}},
    {n: 2, h: ['نموونەیەکا خەیالی', 'RISK : REWARD'], v: {k: 'rr', risk: 'مەترسیا', reward: 'بیست', ratio: 'Ratio', badge: 'RISK : REWARD = 1 : 2'}},
    {h: ['ئەڤە گەرەنتیا', 'قازانجێ نینە', 'w'], v: {k: 'rr', path: 'slip', ratio: -5, badge: '1 : 2'}},
    {h: ['STOP LOSS', 'سنووردارکرنا زیانێ', 'dn'], v: {k: 'rr', ratio: 'Stop', badge: 'STOP LOSS  −$10', badgeC: 'dn'}},
    {h: ['دەمێ نرخ ب خێرایی', 'دجووڵیت', 'w'], v: {k: 'rr', path: 'slip', slipAt: 'جوداتر'}},
    {h: ['LEVERAGE', 'قازانج و زیان مەزنتر', 'w'], v: {k: 'lev', at: 'Leverage', at2: 'مەزنتر'}},
  ]},

  /* =================================== INVESSTEP (Arabic) =================================== */
  {id: 'iv02', brand: 'iv', ep: 'EP 02', title: 'SUPPORT & RESISTANCE', beats: [
    {h: ['تخيّل', 'السعر مثل كرة'], v: {k: 'ball'}},
    {h: ['الكرة تصل إلى الأرض', 'وترتد إلى الأعلى'], v: {k: 'ball', floor: 'الأرض', floorTxt: ' '}},
    {h: ['في الشارت', 'Support'], v: {k: 'ball', floor: 'Support', chart: 'الشارت'}},
    {h: ['سقف الغرفة', 'Resistance', 'w'], v: {k: 'ball', floor: -5, ceil: 'Resistance', chart: 'سقف'}},
    {h: ['لكن سعر السوق', 'يختلف عن الكرة'], v: {k: 'chart', piv: [42, 60, 44, 61, 41, 58, 45], leg: 4, levels: [{v: 60, c: 'w', label: 'RESISTANCE'}, {v: 42, c: 'a', label: 'SUPPORT'}]}},
    {h: ['ليسا قويين', 'دائمًا', 'w'], v: {k: 'ball', floor: -5, ceil: -5, weak: 'قويين'}},
    {h: ['يمكن أن يكسر', 'Support و Resistance', 'w'], v: {k: 'ball', floor: -5, ceil: -5, brk: 'يكسر'}},
  ]},
  {id: 'iv03', brand: 'iv', ep: 'EP 03', title: 'BREAKOUT VS FAKEOUT', beats: [
    {h: ['إذا تجاوز السعر خطًا', 'فماذا يعني ذلك؟'], v: {k: 'chart', piv: BRK, r0: 0.4, steps: [['تجاوز', 0.68]], levels: [R]}},
    {h: ['لنشاهد', 'مثالين!'], v: {k: 'split', L: {title: '١', tc: 'a', piv: BRK, full: true, levels: [R]}, R: {title: '٢', tc: 'w', piv: FAKE, full: true, levels: [R]}}},
    {n: 2, h: ['المثال الأول', 'Breakout'], v: {k: 'chart', piv: BRK, r0: 0.45, steps: [['يكسر', 0.72], ['ويستمر', 1]], levels: [R], badge: {text: 'BREAKOUT', c: 'a', at: 'Breakout'}}},
    {n: 2, h: ['المثال الثاني', 'Fakeout', 'w'], v: {k: 'chart', piv: FAKE, r0: 0.45, steps: [['يتجاوز', 0.72], ['يعود', 1]], levels: [R], badge: {text: 'FAKEOUT', c: 'w', at: 'Fakeout'}}},
    {h: ['الحركتان قد تبدوان', 'متشابهتين في البداية'], v: {k: 'split', L: {title: '?', tc: 'a', piv: BRK, r0: 0.66, steps: [['البداية', 0.66]], levels: [R]}, R: {title: '?', tc: 'w', piv: FAKE, r0: 0.66, steps: [['البداية', 0.66]], levels: [R]}}},
    {h: ['كسر الخط وحده', 'ليس دليلًا كاملًا', 'w'], v: {k: 'big', text: 'كسر ≠ دليل', c: 'w', size: 150, at: 'كسر', ghost: {piv: FAKE, full: true}}},
  ]},
  {id: 'iv04', brand: 'iv', ep: 'EP 04', title: 'LIQUIDITY', beats: [
    {h: ['تخيّل', 'أنك تبيع شيئًا في السوق'], v: {k: 'market', buyers: [[undefined, 0]], price: [['تبيع', '$10']]}},
    {h: ['مشترون كثيرون', 'البيع أسهل'], v: {k: 'market', buyers: [[undefined, 0], ['مشترون', 9]], price: [[undefined, '$10']], badge: {text: 'EASY', c: 'a', at: 'أسهل'}}},
    {h: ['المشترون قليلين', 'تغيير السعر', 'w'], v: {k: 'market', buyers: [[undefined, 9], ['قليلين', 2]], price: [[undefined, '$10'], ['تغيير', '$8']]}},
    {h: ['في الأسواق المالية', 'Liquidity'], v: {k: 'big', text: 'LIQUIDITY', size: 150, at: 'Liquidity'}},
    {h: ['Liquidity عالية', 'تغيّر أقل في السعر'], v: {k: 'market', buyers: [[undefined, 10]], spread: [[undefined, 24]], badge: {text: 'HIGH LIQUIDITY', c: 'a', at: 'عالية'}}},
    {h: ['Liquidity منخفضة', 'Spread أكبر', 'w'], v: {k: 'market', buyers: [[undefined, 10], ['منخفضة', 2]], spread: [[undefined, 24], ['Spread', 220]], badge: {text: 'LOW LIQUIDITY', c: 'w', at: 'منخفضة'}}},
    {h: ['لهذا', 'جزء مهم من فهم السوق'], v: {k: 'big', text: 'LIQUIDITY', size: 150, sub: 'جزء مهم من فهم السوق', at: 'Liquidity'}},
  ]},
  {id: 'iv05', brand: 'iv', ep: 'EP 05', title: 'PULLBACK & RETEST', beats: [
    {h: ['أنت', 'تصعد جبلًا'], v: {k: 'hill'}},
    {h: ['أحيانًا تصعد', 'وأحيانًا تنزل قليلًا'], v: {k: 'hill', pb: 'تنزل'}},
    {h: ['والسعر أيضًا', 'لا يتحرك في خط مستقيم'], v: {k: 'hill', chart: 'خط'}},
    {h: ['اتجاه معاكس قصير', 'Pullback', 'w'], v: {k: 'chart', piv: [30, 50, 42, 60, 52, 70], leg: 4, labels: [{p: 2, text: 'PULLBACK', c: 'w', pos: 'bottom', at: 'المعاكس'}, {p: 4, text: 'PULLBACK', c: 'w', pos: 'bottom', at: 'Pullback'}]}},
    {h: ['العودة بعد الكسر', 'Retest'], v: {k: 'chart', piv: RETEST, levels: [{v: 60, c: 'b', at: 'منطقة'}], labels: [{p: 6, text: 'RETEST', c: 'a', pos: 'bottom', at: 'كسرها'}]}},
    {h: ['ليس كل Pullback', 'هو Retest', 'w'], v: {k: 'split', L: {title: 'PULLBACK', tc: 'w', piv: [30, 50, 42, 60, 52, 70], full: true}, R: {title: 'RETEST', tc: 'a', piv: RETEST, full: true, levels: [{v: 60, c: 'b'}]}}},
    {h: ['ليست كل عودة', 'تعني استمرار الـ Trend', 'w'], v: {k: 'chart', piv: [30, 50, 42, 60, 52, 70, 56, 40], r0: 0.7, labels: [{p: 7, text: '?', c: 'w', pos: 'bottom', at: 'استمرار'}]}},
  ]},
  {id: 'iv06', brand: 'iv', ep: 'EP 06', title: 'SUPPLY & DEMAND', beats: [
    {h: ['لماذا يرتفع السعر', 'وينخفض أحيانًا؟'], v: {k: 'sd', goods: [[undefined, 5]], buyers: [[undefined, 5]], price: [[undefined, '$10', '='], ['يرتفع', '$12', 'up'], ['وينخفض', '$8', 'down']]}},
    {h: ['طلب أكثر', 'قد يرتفع السعر'], v: {k: 'sd', goods: [[undefined, 4]], buyers: [[undefined, 3], ['المشترين', 9]], price: [[undefined, '$10', '='], ['يرتفع', '$13', 'up']]}},
    {h: ['سلع أكثر', 'قد ينخفض السعر', 'w'], v: {k: 'sd', goods: [[undefined, 3], ['السلع', 9]], buyers: [[undefined, 4]], price: [[undefined, '$10', '='], ['ينخفض', '$7', 'down']]}},
    {h: ['هذه هي فكرة', 'Supply و Demand'], frame: false, v: {k: 'cards', items: [{text: 'SUPPLY', c: 'b', at: 'Supply'}, {text: 'DEMAND', c: 'a', at: 'Demand'}]}},
    {n: 2, h: ['على الشارت', 'Supply Zone · Demand Zone'], v: {k: 'chart', piv: [50, 40, 43, 40, 72, 75, 71, 75, 46], leg: 3, r0: 0.45, steps: [['الشارت', 0.6], ['Supply', 1]], zones: [{a: 37, b: 44, c: 'a', label: 'DEMAND', x0: 0.02, x1: 0.55, at: 'Demand'}, {a: 70, b: 77, c: 'w', label: 'SUPPLY', x0: 0.4, x1: 1, at: 'Supply'}]}},
    {h: ['لا توجد منطقة', 'تضمن الحركة القادمة', 'w'], v: {k: 'split', L: {title: 'REACTION', tc: 'a', piv: [72, 45, 62, 46, 74], leg: 4, full: true, zones: [{a: 42, b: 48, c: 'a'}]}, R: {title: 'NO REACTION', tc: 'w', piv: [72, 45, 62, 40, 30], leg: 4, full: true, zones: [{a: 42, b: 48, c: 'a'}]}, focus: [['تضمن', 'R']]}},
  ]},
  {id: 'iv07', brand: 'iv', ep: 'EP 07', title: 'FAIR VALUE GAP', beats: [
    {h: ['ثلاث شموع', 'Fair Value Gap'], v: {k: 'fvg', gap: 'Fair', num: true}},
    {h: ['لنتعلّم', 'بمثال واحد!'], v: {k: 'big', text: '1 · 2 · 3', size: 170, at: 'بمثال'}},
    {h: ['الشمعة', 'الأولى'], v: {k: 'fvg', num: true, c1: 'الشمعة', c2: 99, c3: 99, gap: 99}},
    {h: ['الشمعة الثانية', 'حركة قوية'], v: {k: 'fvg', num: true, c2: 'الشمعة', c3: 99, gap: 99}},
    {h: ['منطقة بين', 'الشمعة ١ و ٣'], v: {k: 'fvg', num: true, c3: 'أدنى', lo: 'الثالثة', hi: 'أعلى#2', gap: 'منطقة'}},
    {h: ['هذه المنطقة', 'FVG'], v: {k: 'fvg', badge: {text: 'FVG', c: 'x', at: 'FVG'}}},
    {h: ['أحيانًا يعود', 'السعر إلى المنطقة'], v: {k: 'fvg', out: 'fill', outAt: 'أحيانًا'}},
    {h: ['وأحيانًا', 'لا يعود', 'w'], v: {k: 'fvg', out: 'nofill', outAt: 'وأحيانًا'}},
    {h: ['هذه مجرد طريقة', 'لقراءة الشارت'], v: {k: 'big', text: 'FVG', size: 220, sub: 'طريقة لقراءة الشارت', at: 'مجرد'}},
  ]},
  {id: 'iv08', brand: 'iv', ep: 'EP 08', title: 'BOS & CHoCH', beats: [
    {h: ['كلمتين جديدتين', 'BOS و CHoCH'], v: {k: 'big', text: 'BOS · CHoCH', size: 115, at: 'BOS'}},
    {h: ['السعر يصنع', 'قممًا أعلى'], v: {k: 'chart', piv: UP, path: {ps: [1, 3, 5], use: 'h', c: 'x', at: 'قمم'}}},
    {h: ['كسر القمة السابقة', 'BOS'], v: {k: 'chart', piv: UP, full: true, levels: [{v: 60, c: 'b', x0: 0.4, at: 'القمة'}], labels: [{p: 5, text: 'BOS', c: 'a', at: 'BOS'}]}},
    {n: 2, h: ['كسر القاع السابق', 'CHoCH', 'w'], v: {k: 'chart', piv: CHOCH, r0: 0.7, steps: [['كسر', 1]], levels: [{v: 50, c: 'w', label: 'LOW', x0: 0.45, at: 'القاع'}], labels: [{p: 7, text: 'CHoCH', c: 'w', pos: 'bottom', at: 'CHoCH'}]}},
    {h: ['BOS', 'كسر مع اتجاه الـ Trend'], v: {k: 'split', L: {title: 'BOS', tc: 'a', piv: UP, full: true, labels: [{p: 5, text: 'BOS', c: 'a'}]}, R: {title: 'CHoCH', tc: 'w', piv: CHOCH, full: true, labels: [{p: 7, text: 'CHoCH', c: 'w', pos: 'bottom'}]}, focus: [['BOS', 'L']]}},
    {h: ['CHoCH', 'تنبيه لاحتمال التغيّر', 'w'], v: {k: 'split', L: {title: 'BOS', tc: 'a', piv: UP, full: true, labels: [{p: 5, text: 'BOS', c: 'a'}]}, R: {title: 'CHoCH', tc: 'w', piv: CHOCH, full: true, labels: [{p: 7, text: 'CHoCH', c: 'w', pos: 'bottom'}]}, focus: [[0, 'L'], ['CHoCH', 'R']]}},
    {h: ['CHoCH وحده', 'لا يعني تغيّرًا كاملًا', 'w'], v: {k: 'chart', piv: [30, 50, 40, 60, 50, 70, 58, 44, 62, 78], r0: 0.75, levels: [{v: 50, c: 'w', x0: 0.4}], labels: [{p: 7, text: 'CHoCH', c: 'w', pos: 'bottom'}, {p: 9, text: '↑', c: 'a', at: 'Trend'}]}},
  ]},
  {id: 'iv09', brand: 'iv', ep: 'EP 09', title: 'TIMEFRAMES', beats: [
    {h: ['كل شمعة', 'تمثّل فترة زمنية'], v: {k: 'merge', n: 12, g: 3, from: 'M5', to: 'M15'}},
    {h: ['M5', 'خمس دقائق'], v: {k: 'merge', n: 12, g: 3, from: 'M5', to: 'M15'}},
    {h: ['M15', 'خمس عشرة دقيقة'], v: {k: 'merge', n: 12, g: 3, from: 'M5', to: 'M15', at: 'M15'}},
    {h: ['H1', 'ساعة واحدة'], v: {k: 'merge', n: 12, g: 12, from: 'M5', to: 'H1', at: 'H1', ohlc: true}},
    {h: ['H4', 'أربع ساعات'], v: {k: 'merge', n: 4, g: 4, from: 'H1', to: 'H4', at: 'H4', ohlc: true}},
    {h: ['حركة السعر لم تتغيّر', 'طريقة التجميع تغيّرت'], v: {k: 'merge', n: 12, g: 12, from: 'M5', to: 'H1', at: 'طريقة', ohlc: true}},
    {h: ['Timeframes الصغيرة', 'تفاصيل أكثر'], v: {k: 'tf', rows: [undefined, undefined, 'الصغيرة'], labels: ['H4', 'H1', 'M15']}},
    {h: ['Timeframes الكبيرة', 'رؤية أوسع'], v: {k: 'tf', rows: [undefined, undefined, undefined], box: 'أوسع'}},
  ]},
  {id: 'iv10', brand: 'iv', ep: 'EP 10', title: 'RISK MANAGEMENT', beats: [
    {h: ['كيف نحسب الـ Risk', 'بطريقة سهلة؟'], v: {k: 'acc'}},
    {h: ['حساب Demo', 'فيه ألف دولار'], v: {k: 'acc'}},
    {h: ['الخسارة المخطط لها', 'عشرة دولارات', 'w'], v: {k: 'acc', risk: 'عشرة'}},
    {h: ['عشرة من ألف', 'واحد بالمئة', 'w'], v: {k: 'acc', risk: -5, pct: 'تساوي'}},
    {h: ['ربح مخطط له', 'عشرين دولارًا'], v: {k: 'rr', reward: 'عشرين', ratio: 'Risk', badge: 'RISK : REWARD = 1 : 2'}},
    {h: ['هذا لا يعني', 'أن الصفقة ستنجح', 'w'], v: {k: 'rr', path: 'slip', ratio: -5, badge: '1 : 2'}},
    {h: ['الخسارة الفعلية', 'قد تختلف عن الخطة', 'w'], v: {k: 'rr', path: 'slip', slipAt: 'تختلف'}},
    {h: ['Risk Management', 'فهم المخاطرة والحدّ منها'], frame: false, v: {k: 'cards', items: [{text: 'إلغاء المخاطرة ✗', c: 'w', at: 'إلغاء'}, {text: 'فهم المخاطرة ✓', c: 'a', at: 'فهم'}, {text: 'الحدّ منها ✓', c: 'a', at: 'والحدّ'}]}},
  ]},
];

export const COVERS: Record<string, string> = {
  fc02: 'بۆچی نرخ پاشڤە دزڤریت؟', fc03: 'هەر شکاندنەک Breakout ـە؟', fc04: 'Liquidity ب چ مانایە؟', fc05: 'ئەرێ Trend گوهۆڕی؟', fc06: 'Supply و Demand',
  fc07: 'Fair Value Gap چییە؟', fc08: 'کەنگی BOS؟ کەنگی CHoCH؟', fc09: 'هەمان شارت، دوو ئاڕاستە؟', fc10: 'سەرکەفتن تەنێ قازانجە؟',
  iv01: 'بطريقة سهلة جدًا', iv02: 'السعر مثل كرة', iv03: 'ماذا يعني كسر الخط؟', iv04: 'تخيّل أنك تبيع في السوق', iv05: 'أنت تصعد جبلًا',
  iv06: 'لماذا يرتفع السعر؟', iv07: 'ثلاث شموع فقط', iv08: 'كلمتين جديدتين', iv09: 'ماذا تمثّل كل شمعة؟', iv10: 'احسب الـ Risk بسهولة',
};
