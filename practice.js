/* =====================================================================
   AS AND A LEVEL PRACTICE: no timer, one question at a time.
   Pick an exam board and Pure / Statistics / Mechanics, answer a
   question, then see if you were right and a worked solution.
   index.html calls window.startPractice(section) for the AS and A level
   buttons. The screens are in index.html; everything else is here.
   ===================================================================== */
{
  const $ = id => document.getElementById(id);
  const G = 9.8;                                   // all boards use g = 9.8 m s⁻²

  /* ---------- 1. EXAM BOARDS ----------
     Every board teaches the same core content (set by the Department for
     Education), so Pure and Mechanics questions are the same for all.
     Statistics questions use the style of each board's large data set. */
  const BOARDS = [
    { id: 'aqa', name: 'AQA', about: 'Large data set: cars',
      data: { what: 'CO<sub>2</sub> emissions (g/km)', of: 'cars', min: 95, max: 210 },
      normal: { what: 'mass of a car (kg)', mu: 1400, sd: 200 } },
    { id: 'edexcel', name: 'Pearson Edexcel', about: 'Large data set: weather',
      data: { what: 'daily maximum temperature (°C) in Camborne', of: 'days', min: 9, max: 26 },
      normal: { what: 'daily maximum temperature (°C) in Heathrow', mu: 18, sd: 4 } },
    { id: 'ocra', name: 'OCR A', about: 'Large data set: travel to work (census)',
      data: { what: 'percentage of workers who cycle to work', of: 'local authorities', min: 1, max: 12 },
      normal: { what: 'percentage of workers who drive to work', mu: 60, sd: 8 } },
    { id: 'mei', name: 'OCR B (MEI)', about: 'Large data set: countries of the world',
      data: { what: 'life expectancy (years)', of: 'countries', min: 52, max: 84 },
      normal: { what: 'life expectancy (years)', mu: 72, sd: 8 } }
  ];
  const PARTS = [
    { id: 'pure', name: 'Pure', about: 'Algebra, calculus, trig, logs, sequences' },
    { id: 'stats', name: 'Statistics', about: 'Data, probability, distributions' },
    { id: 'mech', name: 'Mechanics', about: 'Motion, forces, moments' }
  ];

  /* ---------- 2. HELPERS ---------- */
  const ri = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
  const pick = list => list[ri(0, list.length - 1)];
  // Whole numbers as they are; anything else to 3 significant figures.
  const fmt = n => Number.isInteger(n) ? String(n) : String(+n.toPrecision(3));
  const neg = n => n < 0 ? `−${-n}` : `${n}`;
  const nCr = (n, r) => { let c = 1; for (let i = 0; i < r; i++) c = c * (n - i) / (i + 1); return c; };
  // q(text, answer, steps, extra): every question has the same shape.
  const q = (text, answer, steps, extra = {}) => ({ text, answer, steps, ...extra });

  /* ---------- 3. QUESTIONS ----------
     Each function returns { text, answer, steps }. `steps` is the worked
     solution shown after you answer. */

  // ===== AS Pure =====
  const asPure = [
    function logs() {
      const b = pick([2, 3, 5, 10]), k = ri(2, { 2: 7, 3: 4, 5: 3, 10: 4 }[b]);
      return q(`Find log<sub>${b}</sub> ${b ** k}`, k, [
        `log<sub>${b}</sub> ${b ** k} asks: “${b} to what power gives ${b ** k}?”`,
        `${b}<sup>${k}</sup> = ${b ** k}`, `So the answer is <b>${k}</b>`]);
    },
    function indices() {
      const [n, r, root] = pick([[8, 3, 2], [27, 3, 3], [64, 3, 4], [16, 4, 2], [81, 4, 3], [25, 2, 5], [49, 2, 7], [32, 5, 2]]);
      const p = pick([2, 3].filter(x => x % r !== 0 && root ** x <= 1000));
      return q(`Evaluate ${n}<sup>${p}/${r}</sup>`, root ** p, [
        `The bottom of the fraction (${r}) is the root, the top (${p}) is the power`,
        `${r === 2 ? 'Square' : r === 3 ? 'Cube' : r + 'th'} root of ${n} = ${root}`,
        `${root}<sup>${p}</sup> = <b>${root ** p}</b>`]);
    },
    function differentiate() {
      const a = ri(1, 5), n = ri(2, 4), c = ri(1, 9), k = ri(1, 3);
      const ans = a * n * k ** (n - 1) + c;
      return q(`y = ${a === 1 ? '' : a}x<sup>${n}</sup> + ${c}x. Find dy/dx when x = ${k}`, ans, [
        `Differentiate each term: multiply by the power, then take 1 off the power`,
        `dy/dx = ${a * n}x<sup>${n - 1 === 1 ? '' : n - 1}</sup> + ${c}`.replace('<sup></sup>', ''),
        `At x = ${k}: ${a * n} × ${k}<sup>${n - 1}</sup> + ${c} = <b>${ans}</b>`]);
    },
    function integrate() {
      const n = ri(1, 3), c = ri(1, 3), k = ri(1, 3), coef = (n + 1) * c;
      const ans = c * k ** (n + 1);
      return q(`Find ∫<sub>0</sub><sup>${k}</sup> ${coef}x${n > 1 ? `<sup>${n}</sup>` : ''} dx`, ans, [
        `Integrate: add 1 to the power, then divide by the new power`,
        `∫ ${coef}x${n > 1 ? `<sup>${n}</sup>` : ''} dx = ${c === 1 ? '' : c}x<sup>${n + 1}</sup>`,
        `Substitute the limits: ${c === 1 ? '' : c + ' × '}${k}<sup>${n + 1}</sup> − 0 = <b>${ans}</b>`]);
    },
    function binomial() {
      const a = ri(2, 4), n = ri(4, 7), c = nCr(n, 2);
      return q(`Find the coefficient of x<sup>2</sup> in the expansion of (1 + ${a}x)<sup>${n}</sup>`, c * a * a, [
        `The x<sup>2</sup> term is <sup>${n}</sup>C<sub>2</sub> × 1<sup>${n - 2}</sup> × (${a}x)<sup>2</sup>`,
        `<sup>${n}</sup>C<sub>2</sub> = ${c}, and (${a}x)<sup>2</sup> = ${a * a}x<sup>2</sup>`,
        `${c} × ${a * a} = <b>${c * a * a}</b>`]);
    },
    function gradient() {
      const m = ri(-4, 5) || 2, x1 = ri(-3, 3), x2 = x1 + ri(1, 4), y1 = ri(-5, 5), y2 = y1 + m * (x2 - x1);
      return q(`Find the gradient of the line through (${neg(x1)}, ${neg(y1)}) and (${neg(x2)}, ${neg(y2)})`, m, [
        `Gradient = change in y ÷ change in x`,
        `(${neg(y2)} − ${y1 < 0 ? '(' + neg(y1) + ')' : y1}) ÷ (${neg(x2)} − ${x1 < 0 ? '(' + neg(x1) + ')' : x1}) = ${neg(y2 - y1)} ÷ ${x2 - x1}`,
        `= <b>${neg(m)}</b>`]);
    },
    function circle() {
      const a = ri(1, 6), b = ri(1, 6), r = ri(2, 9), c = a * a + b * b - r * r;
      return q(`The circle x<sup>2</sup> + y<sup>2</sup> − ${2 * a}x − ${2 * b}y ${c < 0 ? '− ' + -c : '+ ' + c} = 0. Find its radius`, r, [
        `Complete the square: (x − ${a})<sup>2</sup> − ${a * a} + (y − ${b})<sup>2</sup> − ${b * b} ${c < 0 ? '− ' + -c : '+ ' + c} = 0`,
        `(x − ${a})<sup>2</sup> + (y − ${b})<sup>2</sup> = ${r * r}`,
        `Radius = √${r * r} = <b>${r}</b>`]);
    },
    function discriminant() {
      const a = ri(1, 4), b = ri(-9, 9), c = ri(-6, 6);
      const d = b * b - 4 * a * c;
      return q(`Find the discriminant of ${a === 1 ? '' : a}x<sup>2</sup> ${b < 0 ? '− ' + -b : '+ ' + b}x ${c < 0 ? '− ' + -c : '+ ' + c}`, d, [
        `Discriminant = b<sup>2</sup> − 4ac, with a = ${a}, b = ${neg(b)}, c = ${neg(c)}`,
        `${b < 0 ? '(' + neg(b) + ')' : b}<sup>2</sup> − 4 × ${a} × ${c < 0 ? '(' + neg(c) + ')' : c} = ${b * b} − ${c < 0 ? '(' + neg(4 * a * c) + ')' : 4 * a * c}`,
        `= <b>${neg(d)}</b>`]);
    },
    function trig() {
      const [f, v, x] = pick([['sin', '1/2', 30], ['cos', '1/2', 60], ['tan', '1', 45], ['sin', '√3/2', 60], ['cos', '√3/2', 30], ['tan', '√3', 60], ['tan', '1/√3', 30], ['sin', '1/√2', 45]]);
      return q(`${f} x = ${v}, for 0° < x < 90°. Find x (in degrees)`, x, [
        `This is one of the exact values to learn`,
        `${f} ${x}° = ${v}`, `So x = <b>${x}°</b>`]);
    },
    function vectors() {
      const [a, b, c] = pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15], [7, 24, 25]]);
      const [i, j] = Math.random() < 0.5 ? [a, b] : [b, a];
      const si = Math.random() < 0.5 ? -1 : 1;
      return q(`Find the magnitude of the vector ${neg(si * i)}<b>i</b> + ${j}<b>j</b>`, c, [
        `|a<b>i</b> + b<b>j</b>| = √(a<sup>2</sup> + b<sup>2</sup>)`,
        `√(${i * i} + ${j * j}) = √${c * c}`, `= <b>${c}</b>`]);
    }
  ];

  // ===== A level Pure =====
  const aPure = [
    function chainRule() {
      const a = ri(1, 4), b = ri(1, 3), n = ri(2, 4), ans = n * a * b ** (n - 1);
      return q(`y = (${a === 1 ? '' : a}x + ${b})<sup>${n}</sup>. Find dy/dx when x = 0`, ans, [
        `Chain rule: dy/dx = ${n}(${a === 1 ? '' : a}x + ${b})<sup>${n - 1}</sup> × ${a}`,
        `At x = 0: ${n} × ${b}<sup>${n - 1}</sup> × ${a}`, `= <b>${ans}</b>`]);
    },
    function productRule() {
      const a = ri(1, 6), b = ri(1, 5), ans = b * b + 2 * a * b;
      return q(`y = (x + ${a})(x + ${b})<sup>2</sup>. Find dy/dx when x = 0`, ans, [
        `Product rule: u = x + ${a}, v = (x + ${b})<sup>2</sup>, so u′ = 1, v′ = 2(x + ${b})`,
        `dy/dx = u′v + uv′ = (x + ${b})<sup>2</sup> + 2(x + ${a})(x + ${b})`,
        `At x = 0: ${b * b} + 2 × ${a} × ${b} = <b>${ans}</b>`]);
    },
    function partialFractions() {
      let A, B, p, qq;
      do { A = ri(-5, 6) || 3; B = ri(-5, 6) || 2; p = A + B; qq = 2 * A + B; } while (p === 0 || qq === 0);
      const top = `${p === 1 ? '' : p === -1 ? '−' : neg(p)}x ${qq < 0 ? '− ' + -qq : '+ ' + qq}`;
      return q(`(${top}) / ((x + 1)(x + 2)) ≡ A/(x + 1) + B/(x + 2). Find A`, A, [
        `Multiply through: ${top} ≡ A(x + 2) + B(x + 1)`,
        `Put x = −1 to remove B: ${neg(-p + qq)} = A × 1`,
        `So A = <b>${neg(A)}</b>`]);
    },
    function sigma() {
      const n = ri(5, 30), ans = n * (n + 1) / 2;
      return q(`Find Σ<sub>r=1</sub><sup>${n}</sup> r`, ans, [
        `This is an arithmetic series: 1 + 2 + … + ${n}`,
        `Sum = n(n + 1)/2 = ${n} × ${n + 1} ÷ 2`, `= <b>${ans}</b>`]);
    },
    function sumToInfinity() {
      const [r, rs] = pick([[0.5, '½'], [0.25, '¼'], [0.75, '¾']]);
      const a = ri(1, 10) * (r === 0.25 ? 3 : 1), ans = a / (1 - r);   // keeps the answer whole
      return q(`A geometric series has first term ${a} and common ratio ${rs}. Find its sum to infinity`, ans, [
        `S<sub>∞</sub> = a / (1 − r), which works because |r| < 1`,
        `${a} ÷ (1 − ${rs}) = ${a} ÷ ${fmt(1 - r)}`, `= <b>${fmt(ans)}</b>`]);
    },
    function composite() {
      const a = ri(2, 5), b = ri(1, 9), k = ri(-4, 4), ans = a * k * k + b;
      return q(`f(x) = ${a}x + ${b} and g(x) = x<sup>2</sup>. Find fg(${neg(k)})`, ans, [
        `fg means do g first, then f`,
        `g(${neg(k)}) = ${k < 0 ? '(' + neg(k) + ')' : k}<sup>2</sup> = ${k * k}`,
        `f(${k * k}) = ${a} × ${k * k} + ${b} = <b>${ans}</b>`]);
    },
    function lnAndE() {
      const k = ri(2, 9);
      return pick([
        q(`Simplify ln(e<sup>${k}</sup>)`, k, [`ln and e<sup>x</sup> undo each other`, `ln(e<sup>${k}</sup>) = <b>${k}</b>`]),
        q(`Simplify e<sup>2 ln ${k}</sup>`, k * k, [`2 ln ${k} = ln ${k}<sup>2</sup> = ln ${k * k}`, `e<sup>ln ${k * k}</sup> = <b>${k * k}</b>`])
      ]);
    },
    function arcLength() {
      const r = ri(2, 12), t = pick([0.4, 0.5, 0.8, 1.2, 1.5, 2]);
      return Math.random() < 0.5
        ? q(`A sector has radius ${r} cm and angle ${t} radians. Find the arc length (cm)`, r * t, [
            `Arc length = rθ (θ in radians)`, `${r} × ${t}`, `= <b>${fmt(r * t)}</b> cm`])
        : q(`A sector has radius ${r} cm and angle ${t} radians. Find its area (cm<sup>2</sup>)`, r * r * t / 2, [
            `Area = ½r<sup>2</sup>θ (θ in radians)`, `½ × ${r * r} × ${t}`, `= <b>${fmt(r * r * t / 2)}</b> cm<sup>2</sup>`]);
    },
    function geometricTerm() {
      const a = ri(1, 5), r = pick([2, 3, -2]), n = ri(4, r === 3 ? 6 : 8), ans = a * r ** (n - 1);
      return q(`A geometric sequence has first term ${a} and common ratio ${neg(r)}. Find the ${n}th term`, ans, [
        `u<sub>n</sub> = ar<sup>n−1</sup>`, `${a} × (${neg(r)})<sup>${n - 1}</sup>`, `= <b>${neg(ans)}</b>`]);
    }
  ];

  // ===== AS Statistics (uses the board's large data set style) =====
  function dataValues(board, count) {
    const { min, max } = board.data;
    return Array.from({ length: count }, () => ri(min, max));
  }
  const dataLabel = (board, n) => `The ${board.data.what} for ${n} ${board.data.of} are`;
  const asStats = [
    function mean(board) {
      let v = dataValues(board, 5);
      v[4] += (5 - v.reduce((s, x) => s + x, 0) % 5) % 5;   // make the mean a whole number
      const sum = v.reduce((s, x) => s + x, 0);
      return q(`${dataLabel(board, 5)}: ${v.join(', ')}. Find the mean`, sum / 5, [
        `Mean = total ÷ how many`, `Total = ${v.join(' + ')} = ${sum}`, `${sum} ÷ 5 = <b>${sum / 5}</b>`]);
    },
    function median(board) {
      const n = pick([5, 6]), v = dataValues(board, n), s = [...v].sort((a, b) => a - b);
      const ans = n === 5 ? s[2] : (s[2] + s[3]) / 2;
      return q(`${dataLabel(board, n)}: ${v.join(', ')}. Find the median`, ans, [
        `Put them in order: ${s.join(', ')}`,
        n === 5 ? `The middle (3rd) value is <b>${ans}</b>` : `Halfway between the 3rd and 4th values: (${s[2]} + ${s[3]}) ÷ 2 = <b>${fmt(ans)}</b>`]);
    },
    function range(board) {
      const v = dataValues(board, 6), hi = Math.max(...v), lo = Math.min(...v);
      return q(`${dataLabel(board, 6)}: ${v.join(', ')}. Find the range`, hi - lo, [
        `Range = largest − smallest`, `${hi} − ${lo} = <b>${hi - lo}</b>`]);
    },
    function binomialProb() {
      const n = ri(3, 6), p = pick([0.5, 0.2, 0.3, 0.1]), r = ri(0, Math.min(n, 3));
      const ans = nCr(n, r) * p ** r * (1 - p) ** (n - r);
      return q(`X ~ B(${n}, ${p}). Find P(X = ${r}) to 3 s.f.`, ans, [
        `P(X = r) = <sup>n</sup>C<sub>r</sub> p<sup>r</sup>(1 − p)<sup>n−r</sup>`,
        `<sup>${n}</sup>C<sub>${r}</sub> × ${p}<sup>${r}</sup> × ${fmt(1 - p)}<sup>${n - r}</sup> = ${nCr(n, r)} × ${fmt(p ** r)} × ${fmt((1 - p) ** (n - r))}`,
        `= <b>${fmt(ans)}</b>`]);
    },
    function binomialMean() {
      const p = pick([0.1, 0.2, 0.25, 0.4, 0.5]), n = ri(2, 12) * (p === 0.25 ? 4 : 10);
      return q(`X ~ B(${n}, ${p}). Find E(X)`, Math.round(n * p), [`E(X) = np`, `${n} × ${p} = <b>${Math.round(n * p)}</b>`]);
    },
    function venn() {
      const A = ri(3, 6), B = ri(2, 5), AB = ri(1, Math.min(A, B) - 1);   // in tenths
      const a = A / 10, b = B / 10, both = AB / 10, ans = (A + B - AB) / 10;
      return q(`P(A) = ${a}, P(B) = ${b} and P(A ∩ B) = ${both}. Find P(A ∪ B)`, ans, [
        `P(A ∪ B) = P(A) + P(B) − P(A ∩ B)`, `${a} + ${b} − ${both}`, `= <b>${ans}</b>`]);
    },
    function independent() {
      const a = ri(1, 9) / 10, b = ri(1, 9) / 10, ans = Math.round(a * b * 100) / 100;
      return q(`A and B are independent. P(A) = ${a} and P(B) = ${b}. Find P(A ∩ B)`, ans, [
        `Independent means P(A ∩ B) = P(A) × P(B)`, `${a} × ${b} = <b>${ans}</b>`]);
    }
  ];

  // ===== A level Statistics =====
  const PHI = { 0.5: 0.6915, 1: 0.8413, 1.5: 0.9332, 1.96: 0.975, 2: 0.9772 };
  const aStats = [
    function standardise(board) {
      const { what, mu, sd } = board.normal, z = pick([-2, -1.5, -1, 0.5, 1, 1.5, 2]), x = mu + z * sd;
      return q(`The ${what} is modelled as N(${mu}, ${sd}<sup>2</sup>). Find the z-value for x = ${fmt(x)}`, z, [
        `z = (x − μ) ÷ σ`, `(${fmt(x)} − ${mu}) ÷ ${sd} = ${neg(fmt(x - mu))} ÷ ${sd}`, `= <b>${neg(z)}</b>`]);
    },
    function normalProb(board) {
      const { what, mu, sd } = board.normal, z = pick([0.5, 1, 1.5, 1.96, 2]), x = mu + z * sd, below = Math.random() < 0.5;
      const ans = below ? PHI[z] : 1 - PHI[z];
      return q(`The ${what} is modelled as X ~ N(${mu}, ${sd}<sup>2</sup>). Find P(X ${below ? '<' : '>'} ${fmt(x)}) to 3 s.f.`, ans, [
        `Standardise: z = (${fmt(x)} − ${mu}) ÷ ${sd} = ${z}`,
        `P(Z < ${z}) = ${PHI[z]} (from your calculator or tables)`,
        below ? `So the answer is <b>${fmt(ans)}</b>` : `P(Z > ${z}) = 1 − ${PHI[z]} = <b>${fmt(ans)}</b>`]);
    },
    function conditional() {
      const B = ri(4, 8), AB = ri(1, B - 1), b = B / 10, both = AB / 10, ans = AB / B;
      return q(`P(B) = ${b} and P(A ∩ B) = ${both}. Find P(A | B) to 3 s.f.`, ans, [
        `P(A | B) = P(A ∩ B) ÷ P(B)`, `${both} ÷ ${b}`, `= <b>${fmt(ans)}</b>`]);
    },
    function binomialVariance() {
      const p = pick([0.1, 0.2, 0.25, 0.4, 0.5]), n = ri(2, 10) * (p === 0.25 ? 4 : 10), ans = n * p * (1 - p);
      return q(`X ~ B(${n}, ${p}). Find Var(X)`, ans, [`Var(X) = np(1 − p)`, `${n} × ${p} × ${fmt(1 - p)}`, `= <b>${fmt(ans)}</b>`]);
    },
    function oneSigma(board) {
      const { what, mu, sd } = board.normal;
      return q(`The ${what} is modelled as X ~ N(${mu}, ${sd}<sup>2</sup>). Find P(${mu - sd} < X < ${mu + sd}) to 3 s.f.`, 0.6827, [
        `${mu - sd} and ${mu + sd} are one standard deviation either side of the mean`,
        `P(−1 < Z < 1) = 2 × 0.8413 − 1`, `= <b>0.683</b>`]);
    }
  ];

  // ===== AS Mechanics =====
  const asMech = [
    function vuat() {
      const u = ri(0, 10), a = ri(1, 5), t = ri(2, 8), v = u + a * t;
      return q(`A car starts at ${u} m s<sup>−1</sup> and accelerates at ${a} m s<sup>−2</sup> for ${t} s. Find its final speed (m s<sup>−1</sup>)`, v, [
        `Use v = u + at`, `v = ${u} + ${a} × ${t}`, `= <b>${v}</b> m s<sup>−1</sup>`]);
    },
    function suat() {
      const u = ri(0, 8), a = ri(1, 4) * 2, t = ri(2, 6), s = u * t + a * t * t / 2;
      return q(`A particle starts at ${u} m s<sup>−1</sup> with acceleration ${a} m s<sup>−2</sup>. How far (m) does it travel in ${t} s?`, s, [
        `Use s = ut + ½at<sup>2</sup>`, `s = ${u} × ${t} + ½ × ${a} × ${t}<sup>2</sup> = ${u * t} + ${a * t * t / 2}`, `= <b>${s}</b> m`]);
    },
    function vuas() {
      const u = ri(1, 6), v = u + 2 * ri(1, 4), a = 2, s = (v * v - u * u) / (2 * a);
      return q(`A cyclist speeds up from ${u} m s<sup>−1</sup> at ${a} m s<sup>−2</sup> over ${s} m. Find the final speed (m s<sup>−1</sup>)`, v, [
        `Use v<sup>2</sup> = u<sup>2</sup> + 2as`, `v<sup>2</sup> = ${u * u} + 2 × ${a} × ${s} = ${v * v}`, `v = √${v * v} = <b>${v}</b> m s<sup>−1</sup>`]);
    },
    function newton2() {
      const m = ri(2, 12), a = ri(1, 6), D = m * a + ri(0, 3) * 10, R = D - m * a;
      return R === 0
        ? q(`A resultant force of ${D} N acts on a ${m} kg box. Find its acceleration (m s<sup>−2</sup>)`, a, [
            `F = ma, so a = F ÷ m`, `${D} ÷ ${m}`, `= <b>${a}</b> m s<sup>−2</sup>`])
        : q(`A ${m} kg box is pushed with ${D} N against a resistance of ${R} N. Find its acceleration (m s<sup>−2</sup>)`, a, [
            `Resultant force = ${D} − ${R} = ${m * a} N`, `F = ma, so a = ${m * a} ÷ ${m}`, `= <b>${a}</b> m s<sup>−2</sup>`]);
    },
    function weight() {
      const m = ri(2, 40) / 2;
      return q(`Find the weight (N) of a ${fmt(m)} kg mass. Use g = 9.8 m s<sup>−2</sup>`, m * G, [
        `Weight W = mg`, `${fmt(m)} × 9.8`, `= <b>${fmt(m * G)}</b> N`]);
    },
    function pulley() {
      const m1 = ri(3, 8), m2 = ri(1, m1 - 1), a = (m1 - m2) * G / (m1 + m2);
      return q(`Particles of mass ${m1} kg and ${m2} kg hang over a smooth pulley, connected by a light string. Find the acceleration (m s<sup>−2</sup>) to 3 s.f.`, a, [
        `Heavier side: ${m1}g − T = ${m1}a. Lighter side: T − ${m2}g = ${m2}a`,
        `Add them: (${m1} − ${m2})g = (${m1} + ${m2})a`,
        `a = ${m1 - m2} × 9.8 ÷ ${m1 + m2} = <b>${fmt(a)}</b> m s<sup>−2</sup>`]);
    }
  ];

  // ===== A level Mechanics =====
  const aMech = [
    function moments() {
      const m1 = ri(2, 8), d1 = ri(1, 6), m2 = pick([1, 2, 3, 4, 6].filter(m => (m1 * d1) % m === 0 && m !== m1)) || 1, d2 = m1 * d1 / m2;
      return q(`A light rod balances on a pivot. A ${m1} kg mass is ${d1} m to the left. How far (m) to the right must a ${m2} kg mass go?`, d2, [
        `Take moments about the pivot: clockwise = anticlockwise`,
        `${m2}g × d = ${m1}g × ${d1}  (g cancels)`, `d = ${m1 * d1} ÷ ${m2} = <b>${fmt(d2)}</b> m`]);
    },
    function friction() {
      const m = ri(2, 10), mu = pick([0.1, 0.2, 0.25, 0.3, 0.4, 0.5]), F = mu * m * G;
      return q(`A ${m} kg box rests on rough horizontal ground with μ = ${mu}. Find the maximum friction (N) to 3 s.f.`, F, [
        `Normal reaction R = mg = ${m} × 9.8 = ${fmt(m * G)} N`, `F<sub>max</sub> = μR = ${mu} × ${fmt(m * G)}`, `= <b>${fmt(F)}</b> N`]);
    },
    function resolve() {
      const F = ri(2, 20) * 2, [f, ang] = pick([['horizontal', 60], ['vertical', 30]]);
      return q(`A force of ${F} N acts at ${ang}° to the horizontal. Find its ${f} component (N)`, F / 2, [
        f === 'horizontal' ? `Horizontal component = F cos θ` : `Vertical component = F sin θ`,
        `${F} × ${f === 'horizontal' ? 'cos 60°' : 'sin 30°'} = ${F} × 0.5`, `= <b>${F / 2}</b> N`]);
    },
    function projectile() {
      const k = ri(1, 4), uy = G * k, ux = ri(5, 20);
      return Math.random() < 0.5
        ? q(`A ball is projected with horizontal speed ${ux} m s<sup>−1</sup> and vertical speed ${fmt(uy)} m s<sup>−1</sup>. Find the time (s) to its highest point`, k, [
            `At the top the vertical speed is 0: 0 = ${fmt(uy)} − 9.8t`, `t = ${fmt(uy)} ÷ 9.8`, `= <b>${k}</b> s`])
        : q(`A ball is projected with vertical speed ${fmt(uy)} m s<sup>−1</sup>. Find its greatest height (m) above the start, to 3 s.f.`, uy * uy / (2 * G), [
            `At the top v = 0. Use v<sup>2</sup> = u<sup>2</sup> − 2gs`, `0 = ${fmt(uy)}<sup>2</sup> − 2 × 9.8 × s`, `s = ${fmt(uy * uy)} ÷ 19.6 = <b>${fmt(uy * uy / (2 * G))}</b> m`]);
    },
    function variableAccel() {
      const a = ri(1, 4), b = ri(1, 6), k = ri(1, 4), ans = 2 * a * k + b;
      return q(`v = ${a === 1 ? '' : a}t<sup>2</sup> + ${b}t. Find the acceleration (m s<sup>−2</sup>) when t = ${k}`, ans, [
        `Acceleration = dv/dt = ${2 * a}t + ${b}`, `At t = ${k}: ${2 * a} × ${k} + ${b}`, `= <b>${ans}</b> m s<sup>−2</sup>`]);
    },
    function slope() {
      return q(`A particle slides down a smooth slope at 30° to the horizontal. Find its acceleration (m s<sup>−2</sup>)`, G / 2, [
        `Along the slope the only force is mg sin 30°`, `ma = mg sin 30°, so a = 9.8 × 0.5`, `= <b>4.9</b> m s<sup>−2</sup>`]);
    }
  ];

  // Which questions each choice uses. A level includes the AS content too.
  const BANK = {
    as:     { pure: asPure, stats: asStats, mech: asMech },
    alevel: { pure: [...aPure, ...asPure.slice(0, 4)], stats: [...aStats, ...asStats.slice(3)], mech: [...aMech, ...asMech.slice(0, 3)] }
  };

  /* ---------- 4. CHECKING ANSWERS ----------
     Accepts whole numbers, decimals, negatives (- or −) and fractions like 3/4.
     Whole-number answers must match exactly; others must be right to 3 s.f. */
  function parseAnswer(text) {
    const t = text.trim().replace(/−/g, '-').replace(/\s+/g, '');
    if (!/^-?\d*\.?\d+(\/-?\d*\.?\d+)?$/.test(t)) return NaN;
    const [a, b] = t.split('/').map(Number);
    return b === undefined ? a : a / b;
  }
  function isCorrect(given, answer) {
    if (Number.isNaN(given)) return false;
    if (Number.isInteger(answer)) return Math.abs(given - answer) < 1e-9;
    const place = Math.floor(Math.log10(Math.abs(answer)));     // e.g. 0.375 → −1
    return Math.abs(given - answer) <= 0.5 * 10 ** (place - 2) + 1e-12;
  }

  /* ---------- 5. STATE ---------- */
  const ps = {
    level: null,        // the AS or A level section from index.html
    board: null, part: null,
    current: null,      // the question on screen
    done: 0, correct: 0,
    startedAt: 0, timerId: null,
    answered: false     // true while the worked solution is showing
  };
  const levelId = () => ps.level.id;   // 'as' or 'alevel'

  /* ---------- 6. RECORDS: longest session and most questions ----------
     Kept in this browser for each level and part, e.g. "as-mech". */
  const clock = secs => `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`;
  function loadRecords() {
    try { return JSON.parse(localStorage.getItem('practiceRecords')) || {}; } catch { return {}; }
  }
  function saveRecords(all) {
    try { localStorage.setItem('practiceRecords', JSON.stringify(all)); } catch {}
  }
  const recordKey = partId => `${levelId()}-${partId}`;

  /* ---------- 7. SCREENS: board → part → practice → summary ---------- */
  function choiceButtons(list, key, extra = () => '') {
    return list.map(x => `<button data-${key}="${x.id}"><span>${x.name}</span><small>${x.about}</small>${extra(x)}</button>`).join('');
  }

  function startPractice(section) {
    ps.level = section;
    $('boardLevel').textContent = section.name;
    let last = null;
    try { last = localStorage.getItem('practiceBoard'); } catch {}
    $('boardList').innerHTML = choiceButtons(BOARDS, 'exam');
    if (last) $('boardList').querySelector(`[data-exam="${last}"]`)?.focus();
    showScreen('board');
  }

  function chooseBoard(e) {
    const b = e.target.closest('[data-exam]');
    if (!b) return;
    ps.board = BOARDS.find(x => x.id === b.dataset.exam);
    try { localStorage.setItem('practiceBoard', ps.board.id); } catch {}
    $('partLevel').textContent = `${ps.level.name} · ${ps.board.name}`;
    showParts();
  }

  // Part buttons show your records, so you can see what to beat.
  function showParts() {
    const records = loadRecords();
    $('partList').innerHTML = choiceButtons(PARTS, 'part', p => {
      const r = records[recordKey(p.id)];
      return `<small>${r ? `Records: ${clock(r.time)} longest · ${r.done} questions most` : 'No records yet'}</small>`;
    });
    showScreen('part');
  }

  function choosePart(e) {
    const b = e.target.closest('[data-part]');
    if (!b) return;
    ps.part = PARTS.find(x => x.id === b.dataset.part);
    beginPractice();
  }

  function beginPractice() {
    ps.done = 0; ps.correct = 0;
    ps.startedAt = Date.now();
    clearInterval(ps.timerId);
    ps.timerId = setInterval(showStats, 500);
    $('practiceTitle').textContent = `${ps.level.name} · ${ps.board.name} · ${ps.part.name}`;
    showScreen('practice');
    nextPracticeQuestion();
  }

  function nextPracticeQuestion() {
    const makers = BANK[levelId()][ps.part.id];
    let next;
    do { next = pick(makers)(ps.board); }            // avoid the same question twice in a row
    while (ps.current && next.text === ps.current.text && makers.length > 1);
    ps.current = next;
    ps.answered = false;
    $('pQuestion').innerHTML = next.text;            // our own text, so HTML is safe here
    $('pAnswer').value = '';
    $('pAnswer').disabled = false;
    $('pFeedback').hidden = true;
    $('pCheck').hidden = false;
    $('pSkip').hidden = false;
    $('pAnswer').focus();
    showStats();
  }

  // Check (or "Show me how" when skipped): show right/wrong and the worked solution.
  function checkPractice(e, skipped = false) {
    e?.preventDefault();
    if (ps.answered) return nextPracticeQuestion();  // Enter again = next question
    const raw = $('pAnswer').value;
    if (!skipped && raw.trim() === '') return;
    const given = parseAnswer(raw);
    if (!skipped && Number.isNaN(given)) {
      $('pVerdict').textContent = 'Type a number, for example 12, −3, 0.375 or 3/4.';
      $('pVerdict').className = 'msg err';
      $('pFeedback').hidden = false;
      $('pSteps').innerHTML = ''; $('pRight').textContent = '';
      return;
    }
    const right = !skipped && isCorrect(given, ps.current.answer);
    ps.done++;
    if (right) ps.correct++;
    ps.answered = true;
    $('pAnswer').disabled = true;
    $('pCheck').hidden = true;
    $('pSkip').hidden = true;
    $('pVerdict').textContent = right ? '✓ Correct!' : skipped ? 'Here’s how to do it' : '✗ Not quite';
    $('pVerdict').className = 'msg ' + (right ? 'good' : skipped ? '' : 'err');
    $('pRight').textContent = right ? '' : `The answer is ${fmt(ps.current.answer).replace('-', '−')}`;
    $('pSteps').innerHTML = ps.current.steps.map(s => `<li>${s}</li>`).join('');
    $('pFeedback').hidden = false;
    $('pNext').focus();
    showStats();
  }

  function showStats() {
    const secs = Math.floor((Date.now() - ps.startedAt) / 1000);
    $('pTime').textContent = `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`;
    $('pDone').textContent = ps.done;
    $('pCorrect').textContent = ps.correct;
  }

  function finishPractice() {
    clearInterval(ps.timerId);
    showStats();
    const pct = ps.done ? Math.round(100 * ps.correct / ps.done) : 0;
    $('sumTitle').textContent = $('practiceTitle').textContent;
    $('sumTime').textContent = $('pTime').textContent;
    $('sumDone').textContent = ps.done;
    $('sumCorrect').textContent = `${ps.correct} (${pct}%)`;

    // Compare with your records and save any new ones.
    const secs = Math.floor((Date.now() - ps.startedAt) / 1000);
    const all = loadRecords(), key = recordKey(ps.part.id);
    const old = all[key] || { time: 0, done: 0 };
    const newTime = secs > old.time, newDone = ps.done > old.done;
    all[key] = { time: Math.max(secs, old.time), done: Math.max(ps.done, old.done) };
    saveRecords(all);
    $('recTime').textContent = clock(all[key].time) + (newTime ? ' · New record!' : '');
    $('recDone').textContent = all[key].done + (newDone ? ' · New record!' : '');
    $('recTime').classList.toggle('new', newTime);
    $('recDone').classList.toggle('new', newDone);
    showScreen('practiceEnd');
  }

  function leave(to) {
    clearInterval(ps.timerId);
    if (to === 'levels') goQuizLevels(); else showScreen(to);
  }

  /* ---------- 8. WIRE IT UP ---------- */
  $('boardList').addEventListener('click', chooseBoard);
  $('partList').addEventListener('click', choosePart);
  $('boardBack').addEventListener('click', () => leave('levels'));
  $('partBack').addEventListener('click', () => showScreen('board'));
  $('pForm').addEventListener('submit', checkPractice);
  $('pSkip').addEventListener('click', e => checkPractice(e, true));
  $('pNext').addEventListener('click', nextPracticeQuestion);
  $('pFinish').addEventListener('click', finishPractice);
  $('sumAgain').addEventListener('click', beginPractice);
  $('sumTopic').addEventListener('click', showParts);
  $('sumLevels').addEventListener('click', () => leave('levels'));

  window.startPractice = startPractice;
  // For testing in the browser console.
  window.practiceTest = { BANK, BOARDS, isCorrect, parseAnswer };
}
