// Gerador de perguntas. Tudo sai de uma semente: a mesma semente dá sempre o mesmo teste.
const QI = (() => {
  function rng(seed) {
    let s = seed >>> 0;
    const f = () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const R = { f, int: (a, b) => a + Math.floor(f() * (b - a + 1)), pick: a => a[Math.floor(f() * a.length)],
      shuf: a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(f() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; } };
    return R;
  }
  const svg = (w, h, b, c = '') => `<svg viewBox="0 0 ${w} ${h}" class="${c}" aria-hidden="true">${b}</svg>`;
  // ans e wrong são {k: chave única, h: html}
  function mk(R, q, ans, wrong) {
    const opts = R.shuf([ans, ...wrong]);
    return { ...q, opts: opts.map(o => o.h), keys: opts.map(o => o.k), ans: opts.indexOf(ans) };
  }

  /* ---------- Padrões visuais ---------- */
  const FILL = ['none', 'url(#risca)', 'var(--fig)'];
  const poly = (n, r, a0, r2) => { const p = []; const m = r2 ? n * 2 : n; for (let i = 0; i < m; i++) { const a = a0 + i * 2 * Math.PI / m, q = r2 && i % 2 ? r2 : r; p.push((q * Math.cos(a)).toFixed(1) + ',' + (q * Math.sin(a)).toFixed(1)); } return p.join(' '); };
  const SH = {
    circulo: r => `<circle r="${r}"/>`,
    quadrado: r => `<rect x="${-r * .88}" y="${-r * .88}" width="${r * 1.76}" height="${r * 1.76}"/>`,
    triangulo: r => `<polygon points="${poly(3, r * 1.15, -Math.PI / 2)}"/>`,
    estrela: r => `<polygon points="${poly(5, r * 1.15, -Math.PI / 2, r * .5)}"/>`,
    cruz: r => { const a = r, b = r * .36; return `<polygon points="${[[-b, -a], [b, -a], [b, -b], [a, -b], [a, b], [b, b], [b, a], [-b, a], [-b, b], [-a, b], [-a, -b], [-b, -b]].map(p => p.join()).join(' ')}"/>`; },
    losango: r => `<polygon points="0,${-r * 1.15} ${r * .7},0 0,${r * 1.15} ${-r * .7},0"/>`,
    seta: r => `<polygon points="0,${-r * 1.2} ${r},0 ${r * .42},0 ${r * .42},${r * 1.1} ${-r * .42},${r * 1.1} ${-r * .42},0 ${-r},0"/>`
  };
  const POS = { 1: [[40, 40, 23]], 2: [[22, 40, 14], [58, 40, 14]], 3: [[40, 21, 13], [21, 57, 13], [59, 57, 13]] };
  const cell = d => svg(80, 80, `<g stroke="var(--fig)" stroke-width="2.6" stroke-linejoin="round" fill="${FILL[d.fill]}">` +
    POS[d.n].map(([x, y, r]) => `<g transform="translate(${x} ${y}) rotate(${d.rot || 0})">${SH[d.shape](r)}</g>`).join('') + '</g>');
  const ck = d => [d.shape, d.n, d.fill, ((d.rot || 0) % 360 + 360) % 360].join('|');
  const grid = cells => `<div class="mat">${cells.map(c => `<div>${c}</div>`).join('')}<div class="q">?</div></div>`;
  const RULE = { col: (r, c) => c, row: (r, c) => r, lat1: (r, c) => (r + c) % 3, lat2: (r, c) => (c - r + 3) % 3 };
  const ANAME = { shape: 'Forma', n: 'Quantidade', fill: 'Preenchimento' };
  const RTXT = { col: 'é igual em toda a coluna', row: 'é igual em toda a linha', lat1: 'os três tipos aparecem uma vez em cada linha e em cada coluna', lat2: 'os três tipos aparecem uma vez em cada linha e em cada coluna' };
  const SEG = [[14, 14, 66, 14], [66, 14, 66, 66], [14, 66, 66, 66], [14, 14, 14, 66], [14, 14, 66, 66], [66, 14, 14, 66], [40, 14, 40, 66], [14, 40, 66, 40]];
  const segs = m => svg(80, 80, `<g stroke="var(--fig)" stroke-width="5" stroke-linecap="round">${SEG.map((s, i) => m >> i & 1 ? `<line x1="${s[0]}" y1="${s[1]}" x2="${s[2]}" y2="${s[3]}"/>` : '').join('')}</g>`);
  const bits = m => { let n = 0; while (m) { n += m & 1; m >>= 1; } return n; };

  function matriz(R, lv) {
    const base = { area: 'M', lv, t: 'Qual figura completa a grade?', type: 'fig' };
    const kind = R.pick(lv === 1 ? ['shape', 'n', 'fill', 'seta'] : lv === 2 ? ['duas', 'duas', 'seta2'] : ['tres', 'xor']);
    if (kind === 'xor') {
      const row = () => { for (;;) { const a = R.int(1, 255), b = R.int(1, 255), c = a ^ b; if (bits(a) >= 2 && bits(a) <= 4 && bits(b) >= 2 && bits(b) <= 4 && bits(a & b) >= 1 && bits(c) >= 2 && bits(c) <= 5) return [a, b, c]; } };
      const rows = [row(), row(), row()], [a, b, c] = rows[2];
      const w = new Set([a | b, a & b, a]);
      for (const i of R.shuf([0, 1, 2, 3, 4, 5, 6, 7])) if (w.size < 7) w.add(c ^ (1 << i));
      w.delete(c); w.delete(0);
      const arr = [...w].slice(0, 5);
      return mk(R, { ...base, kind, stem: grid(rows.flat().slice(0, 8).map(segs)), ex: 'Em cada linha, sobreponha a 1ª e a 2ª figura. Os traços que aparecem nas duas se anulam; os que aparecem só em uma ficam. O resultado é a 3ª figura.' }, { k: 's' + c, h: segs(c) }, arr.map(m => ({ k: 's' + m, h: segs(m) })));
    }
    if (kind === 'seta' || kind === 'seta2') {
      const a = R.pick([45, 90, -45, -90]), b = R.pick([45, 90, -45, -90]), s0 = R.int(0, 7) * 45, two = kind === 'seta2';
      const fv = R.shuf([0, 1, 2]), fr = R.pick(['lat1', 'lat2']), f0 = R.int(0, 2);
      const at = (r, c) => ({ shape: 'seta', n: 1, rot: s0 + r * a + c * b, fill: two ? fv[RULE[fr](r, c)] : f0 });
      const cs = []; for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) cs.push(at(r, c));
      const A = cs[8], pool = [];
      for (let i = 0; i < 8; i++) for (const f of two ? fv : [f0]) { const d = { ...A, rot: i * 45, fill: f }; if (ck(d) !== ck(A)) pool.push(d); }
      const near = R.shuf(pool.filter(d => d.fill === A.fill)).slice(0, two ? 2 : 5), sameRot = two ? R.shuf(pool.filter(d => (d.rot - A.rot) % 360 === 0)).slice(0, 2) : [];
      const w = [...near, ...sameRot]; for (const d of R.shuf(pool)) if (w.length < 5 && !w.includes(d)) w.push(d);
      const g = x => `${Math.abs(x)}° ${x > 0 ? 'para a direita' : 'para a esquerda'}`;
      return mk(R, { ...base, kind, stem: grid(cs.slice(0, 8).map(cell)), ex: `A cada passo na linha, a seta gira ${g(b)}.` + (two ? ` Preenchimento: ${RTXT.lat1}.` : '') }, { k: ck(A), h: cell(A) }, w.map(d => ({ k: ck(d), h: cell(d) })));
    }
    const V = { shape: R.shuf(['circulo', 'quadrado', 'triangulo', 'estrela', 'cruz', 'losango']).slice(0, 3), n: R.shuf([1, 2, 3]), fill: R.shuf([0, 1, 2]) };
    const attrs = R.shuf(['shape', 'n', 'fill']), use = {};
    if (lv === 1) use[kind] = kind === 'n' ? 'col' : R.pick(['lat1', 'lat2']);
    if (lv === 1 && kind === 'n') V.n = R.pick([[1, 2, 3], [3, 2, 1]]);
    if (lv === 2) { use[attrs[0]] = R.pick(['lat1', 'lat2']); use[attrs[1]] = R.pick(['col', 'row', use[attrs[0]] === 'lat1' ? 'lat2' : 'lat1']); }
    if (lv === 3) { use[attrs[0]] = 'lat1'; use[attrs[1]] = 'lat2'; use[attrs[2]] = R.pick(['col', 'row']); }
    const at = (r, c) => { const d = {}; for (const a of attrs) d[a] = use[a] ? V[a][RULE[use[a]](r, c)] : V[a][0]; return d; };
    const cs = []; for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) cs.push(at(r, c));
    const A = cs[8], pool = [], lim = a => use[a] ? V[a] : V[a].slice(0, 2);
    for (const s of lim('shape')) for (const n of lim('n')) for (const f of lim('fill')) { const d = { shape: s, n, fill: f }; if (ck(d) !== ck(A)) pool.push(d); }
    const dif = d => attrs.filter(a => d[a] !== A[a]).length;
    const w = R.shuf(pool.filter(d => dif(d) === 1)).slice(0, 2); for (const d of R.shuf(pool)) if (w.length < 5 && !w.includes(d)) w.push(d);
    return mk(R, { ...base, kind: kind + Object.keys(use).sort().join(''), stem: grid(cs.slice(0, 8).map(cell)), ex: ['shape', 'n', 'fill'].filter(a => use[a]).map(a => `${ANAME[a]}: ${RTXT[use[a]]}.`).join(' ') }, { k: ck(A), h: cell(A) }, w.map(d => ({ k: ck(d), h: cell(d) })));
  }

  /* ---------- Sequências de números ---------- */
  // Próximo termo segundo várias regras simples: nenhuma alternativa errada pode ser defendida por uma delas.
  function preds(s) {
    const n = s.length, P = new Set(), d = s.slice(1).map((x, i) => x - s[i]), all = (a, f) => a.every(f), L = s[n - 1];
    const cons = a => a.length > 1 && all(a, x => x === a[0]), rat = a => a.length > 1 && all(a, x => x !== 0) && all(a.slice(1), (x, i) => Math.abs(x / a[i] - a[1] / a[0]) < 1e-9);
    if (cons(d)) P.add(L + d[0]);
    if (rat(s)) P.add(L * s[1] / s[0]);
    const d2 = d.slice(1).map((x, i) => x - d[i]);
    if (cons(d2)) P.add(L + d[d.length - 1] + d2[0]);
    if (rat(d)) P.add(L + d[d.length - 1] * d[1] / d[0]);
    if (all(s.slice(2), (x, i) => x === s[i] + s[i + 1])) P.add(L + s[n - 2]);
    if (all(d.slice(2), (x, i) => x === d[i])) P.add(L + d[d.length - 2]);
    const sub = s.filter((_, i) => i % 2 === n % 2);
    if (sub.length > 2) { const e = sub.slice(1).map((x, i) => x - sub[i]); if (cons(e)) P.add(sub[sub.length - 1] + e[0]); if (rat(sub)) P.add(sub[sub.length - 1] * sub[1] / sub[0]); }
    if (s[1] !== s[0]) { const k = (s[2] - s[1]) / (s[1] - s[0]), c = s[1] - k * s[0]; if (all(s.slice(1), (x, i) => Math.abs(x - (k * s[i] + c)) < 1e-9)) P.add(k * L + c); }
    const r = s.slice(1).map((x, i) => x / s[i]); const r2 = r.slice(1).map((x, i) => x - r[i]); if (cons(r2) ) P.add(L * (r[r.length - 1] + r2[0]));
    return P;
  }
  const sg = x => x < 0 ? '−' + Math.abs(x) : '' + x, pm = x => (x < 0 ? '− ' : '+ ') + Math.abs(x);
  function numeros(R, lv) {
    const K = {
      soma: () => { const d = R.pick([3, 4, 6, 7, 8, 9, 11, 12]) * R.pick([1, 1, -1]), a = d < 0 ? R.int(70, 99) : R.int(2, 20); return [6, i => a + i * d, `Cada número é o anterior ${pm(d)}.`]; },
      vezes: () => { const k = R.pick([2, 3]), a = k === 2 ? R.pick([3, 5, 7]) : R.pick([2, 4]); return [5, i => a * k ** i, `Cada número é o anterior × ${k}.`]; },
      dif: () => { const a = R.int(1, 9), d = R.int(1, 5), e = R.int(2, 4); return [6, i => a + i * d + e * i * (i - 1) / 2, `A diferença entre os números aumenta ${e} a cada passo: ${[0, 1, 2, 3, 4, 5].map(i => '+' + (d + e * i)).join(', ')}.`]; },
      alt: () => { const a = R.int(8, 20), x = R.int(6, 12), y = R.int(2, 5); return [7, i => a + Math.ceil(i / 2) * x - Math.floor(i / 2) * y, `Alterna + ${x} e − ${y}.`]; },
      fib: () => { const s = [R.int(1, 5), R.int(3, 8)]; while (s.length < 8) s.push(s[s.length - 1] + s[s.length - 2]); return [7, i => s[i], 'Cada número é a soma dos dois anteriores.']; },
      afim: () => { const k = 2, c = R.pick([1, 3, -1, 5]), s = [R.int(3, 7)]; while (s.length < 7) s.push(s[s.length - 1] * k + c); return [6, i => s[i], `Cada número é o anterior × ${k} ${pm(c)}.`]; },
      duas: () => { const a = R.int(2, 9), d = R.int(3, 6), b = R.int(40, 60), e = R.int(2, 7); return [8, i => i % 2 ? b - e * (i - 1) / 2 : a + d * i / 2, `São duas sequências intercaladas: uma com + ${d} e outra com − ${e}.`]; },
      quad: () => { const k = R.pick([-1, 1, 2, 3]), o = R.int(1, 3); return [6, i => (i + o) ** 2 + k, `São os quadrados perfeitos (${o}², ${o + 1}², ${o + 2}²…) ${pm(k)}.`]; },
      fat: () => { const a = R.pick([1, 2, 3]), F = [1, 2, 6, 24, 120, 720]; return [5, i => a * F[i], 'Multiplica-se por 2, depois por 3, por 4, por 5 e por 6.']; },
      dobro: () => { const a = R.int(2, 9), d = R.pick([2, 3]), s = [a]; let e = d; while (s.length < 7) { s.push(s[s.length - 1] + e); e *= 2; } return [6, i => s[i], `A diferença dobra a cada passo: ${[0, 1, 2, 3, 4, 5].map(i => '+' + d * 2 ** i).join(', ')}.`]; },
      op2: () => { const c = R.int(2, 6), s = [R.int(2, 5)]; while (s.length < 8) s.push(s.length % 2 ? s[s.length - 1] * 2 : s[s.length - 1] + c); return [7, i => s[i], `Alterna × 2 e + ${c}.`]; },
      cubo: () => { const k = R.pick([1, -1, 2]); return [5, i => (i + 1) ** 3 + k, `São os cubos (1³, 2³, 3³…) ${pm(k)}.`]; }
    };
    const kind = R.pick([['soma', 'vezes', 'soma'], ['dif', 'alt', 'fib', 'afim'], ['duas', 'quad', 'fat', 'dobro', 'op2', 'cubo']][lv - 1]);
    const [n, f, ex] = K[kind](), s = Array.from({ length: n }, (_, i) => f(i)), A = f(n), bad = preds(s); bad.add(A);
    const u = Math.max(1, Math.abs(s[n - 1] - s[n - 2])), w = [];
    const cand = [A + 1, A - 1, A + 2, A - 2, A + 10, A - 10, s[n - 1] + Math.round(u / 2), A + 3, A - 3, A + 4, A - 5, A + 6];
    for (const x of R.shuf(cand)) if (w.length < 5 && !bad.has(x) && !w.includes(x) && !s.includes(x) && (x > 0 || A < 12)) w.push(x);
    return mk(R, { area: 'N', lv, kind, type: 'num', t: 'Qual número vem a seguir?', seq: s, stem: `<div class="seq">${s.map(x => `<b>${sg(x)}</b>`).join('')}<b class="q">?</b></div>`, ex: `${ex} O próximo é ${sg(A)}.` }, { k: A, h: sg(A) }, w.map(x => ({ k: x, h: sg(x) })));
  }

  /* ---------- Lógica ---------- */
  const NOMES = ['Ana', 'Bruno', 'Carla', 'Diego', 'Elisa', 'Fábio', 'Gabi', 'Hugo', 'Iara', 'João', 'Lara', 'Marcos', 'Nina', 'Otávio', 'Paula', 'Rafael'];
  const perms = a => a.length < 2 ? [a] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map(p => [x, ...p]));
  const lst = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' e ' + a[a.length - 1];
  const ORD = ['primeiro', 'segundo', 'terceiro', 'quarto', 'quinto'];
  const par = (...p) => `<div class="txt">${p.map(x => `<p>${x}</p>`).join('')}</div>`;
  const SOLV = {}; // verificação por força bruta, usada também nos testes
  const INV = ['glimos', 'tarvos', 'nupos', 'brocos', 'felpos', 'drimos', 'zulcos', 'pratelos', 'morvos'];
  const ST = { T: (a, b) => `Todos os ${a} são ${b}.`, N: (a, b) => `Nenhum ${a.slice(0, -1)} é ${b.slice(0, -1)}.`, A: (a, b) => `Alguns ${a} são ${b}.`, S: (a, b) => `Alguns ${a} não são ${b}.` };
  // Modelos: cada um dos 7 tipos de indivíduo (bits A,B,C) existe ou não; os três grupos nunca são vazios.
  const MODS = []; for (let m = 1; m < 128; m++) { const e = []; for (let i = 1; i < 8; i++) if (m >> (i - 1) & 1) e.push(i); if ([1, 2, 4].every(b => e.some(x => x & b))) MODS.push(e); }
  const val = ([q, x, y], e) => q === 'T' ? e.every(i => !(i & x) || i & y) : q === 'N' ? e.every(i => !(i & x) || !(i & y)) : q === 'A' ? e.some(i => i & x && i & y) : e.some(i => i & x && !(i & y));
  const segue = (pr, c) => MODS.filter(e => pr.every(p => val(p, e))).every(e => val(c, e));
  const SIL = [
    [1, ['T', 1, 2], ['T', 2, 4], ['T', 1, 4], 'Todos os A estão dentro de B, e B está inteiro dentro de C. Logo, todos os A estão em C.'],
    [2, ['T', 1, 2], ['N', 2, 4], ['N', 1, 4], 'Todos os A estão dentro de B, e B não tem nada em comum com C. Logo, A e C não se misturam.'],
    [2, ['A', 1, 2], ['T', 2, 4], ['A', 1, 4], 'Os A que são B também são C, porque B está inteiro dentro de C. Dos outros A nada se sabe.'],
    [3, ['A', 1, 2], ['N', 2, 4], ['S', 1, 4], 'Os A que são B não podem ser C. Logo, há pelo menos alguns A fora de C. Dos outros A nada se sabe.'],
    [3, ['T', 2, 1], ['T', 2, 4], ['A', 1, 4], 'Os B são ao mesmo tempo A e C. Logo, alguns A são C, mas nada garante que sejam todos.'],
    [3, ['T', 4, 2], ['S', 1, 2], ['S', 1, 4], 'Há alguns A fora de B. Como C está inteiro dentro de B, esses A também estão fora de C.']
  ];
  const COND = [
    ['chove', 'a rua fica molhada', 'A rua está molhada', 'A rua não está molhada', 'Choveu', 'Não choveu'],
    ['o alarme toca', 'o cachorro late', 'O cachorro latiu', 'O cachorro não latiu', 'O alarme tocou', 'O alarme não tocou'],
    ['a luz acaba', 'o elevador para', 'O elevador parou', 'O elevador não parou', 'A luz acabou', 'A luz não acabou'],
    ['o time ganha', 'a praça enche', 'A praça encheu', 'A praça não encheu', 'O time ganhou', 'O time não ganhou'],
    ['o forno liga', 'a cozinha esquenta', 'A cozinha esquentou', 'A cozinha não esquentou', 'O forno ligou', 'O forno não ligou']
  ];
  function ordem(R, lv) {
    const N = lv === 3 ? 5 : 4, ns = R.shuf(NOMES).slice(0, N), all = perms(ns.map((_, i) => i)), p = R.shuf(ns.map((_, i) => i)), at = (o, x) => o.indexOf(x);
    const C = [];
    for (let i = 0; i < N; i++) {
      for (let j = 0; j < N; j++) if (i !== j) {
        if (at(p, i) < at(p, j)) C.push([o => at(o, i) < at(o, j), `${ns[i]} chegou antes de ${ns[j]}.`]);
        if (at(p, i) + 1 === at(p, j)) C.push([o => at(o, i) + 1 === at(o, j), `${ns[j]} chegou logo depois de ${ns[i]}.`]);
        if (lv > 1 && i < j && Math.abs(at(p, i) - at(p, j)) === 2) C.push([o => Math.abs(at(o, i) - at(o, j)) === 2, `Entre ${ns[i]} e ${ns[j]} chegou exatamente uma pessoa.`]);
      }
      if (lv > 1) { const k = R.int(0, N - 1); if (at(p, i) !== k) C.push([o => at(o, i) !== k, `${ns[i]} não chegou em ${ORD[k]} lugar.`]); }
    }
    let use = [], S = all;
    for (const c of R.shuf(C)) { const T = S.filter(c[0]); if (T.length < S.length) { use.push(c); S = T; } if (S.length === 1) break; }
    for (const c of use.slice()) { const r = use.filter(x => x !== c); if (all.filter(o => r.every(x => x[0](o))).length === 1) use = r; }
    const k = R.int(0, N - 1), a = ns[p[k]];
    return mk(R, { area: 'L', lv, kind: 'ordem', type: 'txt', t: `Quem chegou em ${ORD[k]} lugar?`, n: all.filter(o => use.every(x => x[0](o))).length, stem: par(`${N} pessoas fizeram uma corrida, sem empates: ${lst(ns)}.`, ...R.shuf(use).map(c => c[1])), ex: `A única ordem que cumpre todas as pistas é: ${p.map(i => ns[i]).join(', ')}.` }, { k: a, h: a }, ns.filter(x => x !== a).map(x => ({ k: x, h: x })));
  }
  function verdade(R, lv) {
    for (;;) {
      const ns = R.shuf(NOMES).slice(0, 3), say = [0, 1, 2].map(i => {
        const [j, k] = R.shuf([0, 1, 2].filter(x => x !== i)), t = R.pick(['L', 'L', 'V', 'C1', 'C2', 'S']);
        return t === 'L' ? [v => !v[j], `“${ns[j]} mente.”`] : t === 'V' ? [v => v[j], `“${ns[j]} diz a verdade.”`]
          : t === 'S' ? [v => v[j] === v[k], `“${ns[j]} e ${ns[k]} são do mesmo tipo: os dois mentem ou os dois dizem a verdade.”`]
          : [v => v.filter(x => !x).length === +t[1], t === 'C1' ? '“Exatamente uma pessoa de nós três mente.”' : '“Exatamente duas pessoas de nós três mentem.”'];
      });
      const vs = []; for (let m = 0; m < 8; m++) vs.push([0, 1, 2].map(i => !!(m >> i & 1)));
      const ok = vs.filter(v => say.every((s, i) => s[0](v) === v[i]));
      if (ok.length !== 1 || ok[0].every(x => x)) continue;
      const lab = v => { const a = ns.filter((_, i) => v[i]); return a.length === 3 ? 'Os três' : a.length === 0 ? 'Ninguém' : a.length === 1 ? 'Só ' + a[0] : lst(a); };
      const A = ok[0], yes = ns.filter((_, i) => A[i]), no = ns.filter((_, i) => !A[i]);
      const o = v => ({ k: lab(v), h: lab(v) });
      return mk(R, { area: 'L', lv, kind: 'verdade', type: 'txt', t: 'Quem diz a verdade?', n: ok.length, stem: par('Cada pessoa ou diz sempre a verdade ou mente sempre.', ...say.map((s, i) => `<b>${ns[i]}:</b> ${s[1]}`)), ex: `A única combinação sem contradição: ${yes.length ? lst(yes) + (yes.length > 1 ? ' dizem' : ' diz') + ' a verdade e ' : ''}${lst(no)} ${no.length > 1 ? 'mentem' : 'mente'}. Em qualquer outra hipótese, alguém que diz a verdade estaria mentindo, ou o contrário.` }, o(A), R.shuf(vs.filter(v => v !== A)).slice(0, 4).map(o));
    }
  }
  function logica(R, lv) {
    const kind = R.pick([['ordem', 'sil'], ['ordem', 'sil', 'cond'], ['ordem', 'sil', 'verdade', 'verdade']][lv - 1]);
    if (kind === 'ordem') return ordem(R, lv);
    if (kind === 'verdade') return verdade(R, lv);
    if (kind === 'cond') {
      const c = R.pick(COND), inv = R.f() < .5, ns = 'Não dá para saber', A = inv ? c[5] : ns;
      const all = [c[4], c[5], ns].map(x => ({ k: x, h: x + '.' })), a = all.find(x => x.k === A);
      return mk(R, { area: 'L', lv, kind, type: 'txt', t: 'O que se pode concluir com certeza?', stem: par(`Sempre que ${c[0]}, ${c[1]}.`, `${inv ? c[3] : c[2]}.`), ex: inv ? `Se a causa tivesse acontecido, o efeito teria de aparecer. Como não apareceu, a causa não aconteceu.` : `A regra diz o que acontece quando a causa existe, mas o efeito pode ter outra origem. Por isso não dá para saber.` }, a, all.filter(x => x !== a));
    }
    const s = R.pick(SIL.filter(x => x[0] === lv)), g = R.shuf(INV).slice(0, 3), nm = { 1: g[0], 2: g[1], 4: g[2] }, tx = ([q, x, y]) => ST[q](nm[x], nm[y]);
    const pr = [s[1], s[2]], cand = [];
    for (const q of 'TNAS') for (const [x, y] of [[1, 4], [4, 1]]) { const c = [q, x, y]; if (!segue(pr, c)) cand.push(c); }
    const o = c => ({ k: tx(c), h: tx(c), c });
    const q = mk(R, { area: 'L', lv, kind, type: 'txt', t: 'Qual conclusão é obrigatoriamente verdadeira?', sil: segue(pr, s[3]), stem: par(...R.shuf(pr).map(tx)), ex: s[4].replace(/\bA\b/g, nm[1]).replace(/\bB\b/g, nm[2]).replace(/\bC\b/g, nm[4]) }, o(s[3]), R.shuf(cand).slice(0, 3).map(o));
    return q;
  }

  /* ---------- Analogias: [a, b, c, resposta, erradas, explicação] ---------- */
  const ANA = [[
    ['Peixe', 'água', 'Pássaro', 'ar', ['ninho', 'pena', 'canto'], 'O primeiro se desloca no segundo.'],
    ['Dia', 'noite', 'Claro', 'escuro', ['luz', 'branco', 'sol'], 'São opostos.'],
    ['Mão', 'luva', 'Pé', 'meia', ['dedo', 'perna', 'sola'], 'A segunda peça veste a primeira parte do corpo.'],
    ['Médico', 'hospital', 'Professor', 'escola', ['aluno', 'livro', 'lousa'], 'Profissão e local de trabalho.'],
    ['Gato', 'miar', 'Cachorro', 'latir', ['morder', 'correr', 'osso'], 'Animal e o som que faz.'],
    ['Faca', 'cortar', 'Caneta', 'escrever', ['tinta', 'papel', 'caderno'], 'Objeto e a sua função.'],
    ['Abelha', 'colmeia', 'Formiga', 'formigueiro', ['folha', 'rainha', 'terra'], 'Inseto e a casa da colônia.'],
    ['Quente', 'frio', 'Alto', 'baixo', ['grande', 'topo', 'largo'], 'São opostos.'],
    ['Uva', 'vinho', 'Leite', 'queijo', ['vaca', 'copo', 'branco'], 'Do primeiro se faz o segundo.'],
    ['Dedo', 'mão', 'Pétala', 'flor', ['perfume', 'jardim', 'abelha'], 'Parte e todo.'],
    ['Carro', 'estrada', 'Trem', 'trilho', ['vagão', 'estação', 'apito'], 'Veículo e por onde ele anda.'],
    ['Relógio', 'tempo', 'Termômetro', 'temperatura', ['febre', 'mercúrio', 'verão'], 'Instrumento e o que ele mede.']
  ], [
    ['Autor', 'romance', 'Compositor', 'sinfonia', ['orquestra', 'violino', 'plateia'], 'Quem cria e a obra criada.'],
    ['Ilha', 'arquipélago', 'Estrela', 'constelação', ['planeta', 'noite', 'telescópio'], 'Unidade e conjunto.'],
    ['Fome', 'comida', 'Sede', 'água', ['garganta', 'deserto', 'copo'], 'Necessidade e o que a satisfaz.'],
    ['Lagarta', 'borboleta', 'Girino', 'sapo', ['lagoa', 'ovo', 'peixe'], 'Forma jovem e forma adulta.'],
    ['Semente', 'árvore', 'Rascunho', 'texto final', ['borracha', 'lápis', 'leitor'], 'Ponto de partida e resultado do desenvolvimento.'],
    ['Lobo', 'alcateia', 'Peixe', 'cardume', ['aquário', 'escama', 'rede'], 'Animal e o nome do seu grupo.'],
    ['Juiz', 'sentença', 'Médico', 'diagnóstico', ['estetoscópio', 'paciente', 'clínica'], 'Profissional e a conclusão que ele emite.'],
    ['Morno', 'fervente', 'Triste', 'desesperado', ['alegre', 'choroso', 'calmo'], 'O segundo é o grau extremo do primeiro.'],
    ['Cego', 'visão', 'Surdo', 'audição', ['ouvido', 'silêncio', 'voz'], 'Condição e o sentido que falta.'],
    ['Maestro', 'orquestra', 'Capitão', 'tripulação', ['navio', 'porto', 'âncora'], 'Quem comanda e o grupo de pessoas comandado.'],
    ['Litro', 'volume', 'Quilo', 'massa', ['balança', 'grama', 'pesado'], 'Unidade e a grandeza que ela mede.'],
    ['Chave', 'fechadura', 'Senha', 'conta', ['segredo', 'número', 'memória'], 'O primeiro dá acesso ao segundo.']
  ], [
    ['Anestesia', 'dor', 'Amnésia', 'memória', ['esquecimento', 'sono', 'cérebro'], 'O primeiro elimina o segundo.'],
    ['Prólogo', 'livro', 'Abertura', 'ópera', ['cortina', 'cantor', 'ingresso'], 'Parte inicial e a obra.'],
    ['Avarento', 'generosidade', 'Covarde', 'coragem', ['medo', 'fuga', 'perigo'], 'A pessoa e a qualidade que lhe falta.'],
    ['Efêmero', 'duração', 'Minúsculo', 'tamanho', ['microscópio', 'enorme', 'átomo'], 'O adjetivo indica muito pouco da grandeza.'],
    ['Cartógrafo', 'mapa', 'Lexicógrafo', 'dicionário', ['palavra', 'idioma', 'biblioteca'], 'Profissional e a obra que ele produz.'],
    ['Oásis', 'deserto', 'Ilha', 'oceano', ['praia', 'coqueiro', 'barco'], 'Ponto isolado cercado pelo ambiente oposto.'],
    ['Hipótese', 'comprovar', 'Réu', 'julgar', ['prender', 'advogado', 'crime'], 'O primeiro é submetido à ação do segundo para se chegar a uma conclusão.'],
    ['Antídoto', 'veneno', 'Vacina', 'doença', ['seringa', 'enfermeiro', 'braço'], 'O primeiro protege contra o segundo.'],
    ['Cacofonia', 'som', 'Fedor', 'cheiro', ['nariz', 'perfume', 'lixo'], 'O primeiro é uma forma desagradável do segundo.'],
    ['Loquaz', 'falar', 'Glutão', 'comer', ['gordura', 'fome', 'cozinhar'], 'A pessoa e a ação que ela faz em excesso.'],
    ['Hemisfério', 'esfera', 'Semestre', 'ano', ['mês', 'trimestre', 'calendário'], 'O primeiro é metade do segundo.'],
    ['Arqueólogo', 'passado', 'Astrônomo', 'espaço', ['telescópio', 'foguete', 'observatório'], 'Profissional e o campo que ele investiga.']
  ]];
  function analogia(R, lv) {
    const i = R.int(0, ANA[lv - 1].length - 1), [a, b, c, d, w, ex] = ANA[lv - 1][i];
    return mk(R, { area: 'A', lv, kind: 'a' + i, type: 'txt', t: 'Qual palavra completa a analogia?', stem: `<div class="ana"><p><b>${a}</b> está para <b>${b}</b></p><p>assim como</p><p><b>${c}</b> está para <b class="q">?</b></p></div>`, ex: ex + ` Resposta: ${d}.` }, { k: d, h: d }, w.map(x => ({ k: x, h: x })));
  }

  /* ---------- Rotação ---------- */
  const nrm = c => { const m = c[0].map((_, i) => Math.min(...c.map(p => p[i]))); return c.map(p => p.map((v, i) => v - m[i])).sort((a, b) => { for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return a[i] - b[i]; return 0; }); };
  const key = c => nrm(c).map(p => p.join()).join(';');
  const rot2 = c => nrm(c.map(([x, y]) => [-y, x])), rots2 = c => [c, rot2(c), rot2(rot2(c)), rot2(rot2(rot2(c)))].map(nrm);
  function cresce(R, n, dim) { const c = [Array(dim).fill(0)], has = new Set([c[0].join()]); while (c.length < n) { const p = R.pick(c).slice(); p[R.int(0, dim - 1)] += R.pick([1, -1]); if (!has.has(p.join())) { has.add(p.join()); c.push(p); } } return c; }
  const con = c => { const s = new Set(c.map(p => p.join())), q = [c[0]], v = new Set([c[0].join()]); while (q.length) { const p = q.pop(); for (let i = 0; i < p.length; i++) for (const d of [1, -1]) { const n = p.slice(); n[i] += d; const k = n.join(); if (s.has(k) && !v.has(k)) { v.add(k); q.push(n); } } } return v.size === c.length; };
  const draw2 = c => { c = nrm(c); const w = Math.max(...c.map(p => p[0])) + 1, h = Math.max(...c.map(p => p[1])) + 1, u = 18, ox = (90 - w * u) / 2, oy = (90 - h * u) / 2; return svg(90, 90, c.map(([x, y]) => `<rect x="${ox + x * u}" y="${oy + y * u}" width="${u}" height="${u}" fill="var(--fig)" stroke="var(--paper)" stroke-width="1.6"/>`).join('')); };
  function varia(R, c, dim, bad) { for (let t = 0; t < 60; t++) { const d = c.filter((_, i) => i !== t % c.length), p = R.pick(d).slice(); p[R.int(0, dim - 1)] += R.pick([1, -1]); if (d.some(q => q.join() === p.join())) continue; const e = [...d, p]; if (con(e) && !bad(e)) return e; } return null; }
  const M24 = (() => { const o = []; for (const p of perms([0, 1, 2])) for (let s = 0; s < 8; s++) { const g = [0, 1, 2].map(i => s >> i & 1 ? -1 : 1); const inv = (p[0] > p[1]) + (p[0] > p[2]) + (p[1] > p[2]); if ((inv % 2 ? -1 : 1) * g[0] * g[1] * g[2] === 1) o.push(c => nrm(c.map(v => p.map((j, i) => v[j] * g[i])))); } return o; })();
  const canon3 = c => M24.map(f => key(f(c))).sort()[0];
  const canon2 = c => rots2(c).map(key).sort()[0];
  const C3 = Math.sqrt(3) / 2, pr3 = (x, y, z) => [(x - y) * C3, (x + y) / 2 - z];
  // Imagem isométrica em triângulos: que face se vê em cada ponto e quantos triângulos cada cubo mostra.
  function imagem(c) {
    const o = c.map((p, i) => [p[0] + p[1] + p[2], p, i]).sort((a, b) => a[0] - b[0]), m = new Map();
    for (const [, p, i] of o) { const [cx, cy] = pr3(p[0] + 1, p[1] + 1, p[2] + 1); for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; m.set(Math.round((cx + .577 * Math.cos(a)) * 50) + ',' + Math.round((cy - .577 * Math.sin(a)) * 50), [k === 1 || k === 2 ? 0 : k === 3 || k === 4 ? 1 : 2, i]); } }
    const vis = c.map(() => 0); for (const [, i] of m.values()) vis[i]++;
    return { vis, sig: [...m].map(([k, v]) => k + ':' + v[0]).sort().join(' ') };
  }
  function clara(c) { // todos os cubos bem visíveis e nenhum outro sólido ligado com a mesma imagem
    const im = imagem(c); if (im.vis.some(v => v < 3)) return false;
    const n = c.length, T = 5 ** (n - 1);
    for (let t = 0; t < T; t++) { let r = t, same = true; const e = c.map((p, i) => { if (!i) return p; const d = r % 5 - 2; r = Math.floor(r / 5); if (d) same = false; return p.map(v => v + d); }); if (!same && con(e) && imagem(e).sig === im.sig) return false; }
    return true;
  }
  function draw3(c) {
    const F = [], P = (...a) => pr3(...a); let X = [], Y = [];
    for (const [x, y, z] of c.slice().sort((a, b) => a[0] + a[1] + a[2] - b[0] - b[1] - b[2])) for (const [q, cl] of [[[[x, y, z + 1], [x + 1, y, z + 1], [x + 1, y + 1, z + 1], [x, y + 1, z + 1]], 1], [[[x, y + 1, z], [x + 1, y + 1, z], [x + 1, y + 1, z + 1], [x, y + 1, z + 1]], 2], [[[x + 1, y, z], [x + 1, y + 1, z], [x + 1, y + 1, z + 1], [x + 1, y, z + 1]], 3]]) { const p = q.map(v => P(...v)); p.forEach(([a, b]) => { X.push(a); Y.push(b); }); F.push([p, cl]); }
    const x0 = Math.min(...X), x1 = Math.max(...X), y0 = Math.min(...Y), y1 = Math.max(...Y), u = Math.min(20, 84 / Math.max(x1 - x0, y1 - y0)), ox = 45 - u * (x0 + x1) / 2, oy = 45 - u * (y0 + y1) / 2;
    return svg(90, 90, F.map(([p, cl]) => `<polygon class="f${cl}" points="${p.map(([a, b]) => (ox + a * u).toFixed(1) + ',' + (oy + b * u).toFixed(1)).join(' ')}"/>`).join(''), 'iso');
  }
  function rotacao(R, lv) {
    for (;;) {
      if (lv < 3) {
        const c = nrm(cresce(R, lv + 4, 2)), mi = nrm(c.map(([x, y]) => [-x, y])), K = canon2(c);
        if (Math.max(...c.flat()) > 3 || canon2(mi) === K || new Set(rots2(c).map(key)).size < 4) continue;
        const A = R.pick(rots2(c).slice(1)), w = R.shuf(rots2(mi)).slice(0, lv === 1 ? 1 : 3), ks = new Set([K, canon2(mi)]), need = lv === 1 ? 3 : 5;
        for (let t = 0; t < 40 && w.length < need; t++) { const e = varia(R, c, 2, z => ks.has(canon2(z)) || Math.max(...nrm(z).flat()) > 4); if (e) { ks.add(canon2(e)); w.push(R.pick(rots2(e))); } }
        if (w.length < need) continue;
        const o = x => ({ k: key(x), h: draw2(x), cn: canon2(x) });
        return mk(R, { area: 'R', lv, kind: '2d' + lv, type: 'fig', t: 'Qual opção é a mesma figura, apenas girada?', stem: `<div class="solo">${draw2(c)}</div>`, ex: 'Gire a figura mentalmente em quartos de volta. As outras opções são a imagem no espelho ou têm um quadradinho fora do lugar.', cn: K, cns: w.map(canon2) }, o(A), w.map(o));
      }
      const c = nrm(cresce(R, 5, 3)), mi = nrm(c.map(([x, y, z]) => [-x, y, z])), K = canon3(c);
      if ([0, 1, 2].some(i => Math.max(...c.map(p => p[i])) < 1) || Math.max(...c.flat()) > 2 || canon3(mi) === K || !clara(c)) continue;
      const view = (s, not = []) => R.shuf(M24).map(f => f(s)).find(v => !not.includes(key(v)) && clara(v));
      const A = view(c, [key(c)]), m1 = view(mi), m2 = m1 && view(mi, [key(m1)]); if (!A || !m2) continue;
      const e = varia(R, c, 3, z => [K, canon3(mi)].includes(canon3(z))), E = e && view(e); if (!E) continue;
      const o = x => ({ k: key(x), h: draw3(x) });
      return mk(R, { area: 'R', lv, kind: '3d', type: 'fig', big: 1, t: 'Qual opção é o mesmo sólido, visto de outro lado?', stem: `<div class="solo">${draw3(c)}</div><p class="obs">São 5 cubos em cada sólido. Não há cubos escondidos.</p>`, ex: 'Siga o caminho dos cubos de uma ponta à outra e compare para que lado ele vira. As outras opções são a versão no espelho ou têm um cubo fora do lugar.', cn: K, cns: [m1, m2, E].map(canon3) }, o(A), [m1, m2, E].map(o));
    }
  }

  /* ---------- Memória ---------- */
  function memoria(R, lv) {
    const kind = R.pick(['grade', 'inv']);
    if (kind === 'grade') {
      const n = lv === 3 ? 5 : 4, k = [4, 6, 8][lv - 1], u = 80 / n, all = Array.from({ length: n * n }, (_, i) => i), on = R.shuf(all).slice(0, k);
      const ky = a => a.slice().sort((x, y) => x - y).join(), dr = a => svg(84, 84, all.map(i => `<rect x="${2 + i % n * u}" y="${2 + Math.floor(i / n) * u}" width="${u}" height="${u}" fill="${a.includes(i) ? 'var(--fig)' : 'none'}" stroke="var(--fig)" stroke-width="1.2"/>`).join(''));
      const w = [], ks = new Set([ky(on)]);
      while (w.length < 3) { const b = R.pick([on, ...w]).slice(); b[R.int(0, k - 1)] = R.pick(all.filter(i => !b.includes(i))); if (!ks.has(ky(b))) { ks.add(ky(b)); w.push(b); } }
      const o = a => ({ k: ky(a), h: dr(a) });
      return mk(R, { area: 'E', lv, kind, type: 'fig', big: 1, t: 'Qual era a grade?', pre: 'Memorize os quadrados pintados.', show: `<div class="solo">${dr(on)}</div>`, sec: [5, 6, 8][lv - 1], stem: '', ex: 'As opções erradas têm um ou mais quadrados fora do lugar. Ajuda agrupar os quadrados em formas.' }, o(on), w.map(o));
    }
    const n = [4, 6, 7][lv - 1], d = R.shuf([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, n), A = d.slice().reverse().join(' '), ks = new Set([A, d.join(' ')]), w = [d.join(' ')];
    while (w.length < 3) { const b = A.split(' '), i = R.int(0, n - 2); [b[i], b[i + 1]] = [b[i + 1], b[i]]; const s = b.join(' '); if (!ks.has(s)) { ks.add(s); w.push(s); } }
    return mk(R, { area: 'E', lv, kind, type: 'txt', t: 'Qual é a sequência de trás para a frente?', pre: 'Memorize os números. Depois vai precisar deles na ordem inversa.', show: `<div class="seq">${d.map(x => `<b>${x}</b>`).join('')}</div>`, sec: [5, 7, 8][lv - 1], stem: '', ex: `A sequência era ${d.join(' ')}. Ao contrário: ${A}.` }, { k: A, h: A }, w.map(x => ({ k: x, h: x })));
  }

  const GEN = { M: matriz, N: numeros, L: logica, A: analogia, R: rotacao, E: memoria };
  const AREAS = { M: 'Padrões visuais', N: 'Números', L: 'Lógica', A: 'Analogias', R: 'Rotação', E: 'Memória' };
  const PLANO = ['MNARLMNEM', 'MNLARMEANLM', 'MNRLEMNARL'];
  function teste(seed) {
    const R = rng(seed), used = new Set(), out = [];
    PLANO.forEach((s, i) => [...s].forEach(a => { let q, t = 0; do q = GEN[a](R, i + 1); while (used.has(a + (i + 1) + q.kind) && ++t < 12); used.add(a + (i + 1) + q.kind); out.push(q); }));
    return out;
  }
  // Estimativa (modelo de 3 parâmetros, com desconto do acerto ao acaso). Dificuldades presumidas, não medidas.
  function estima(qs, hits) {
    let s = 0, m = 0, v = 0;
    for (let t = -4; t <= 4; t += .05) { let p = Math.exp(-t * t / 2); qs.forEach((q, i) => { const c = 1 / q.opts.length, g = c + (1 - c) / (1 + Math.exp(-1.3 * (t - [-1.3, 0, 1.3][q.lv - 1]))); p *= hits[i] ? g : 1 - g; }); s += p; m += p * t; v += p * t * t; }
    m /= s; const sd = Math.sqrt(v / s - m * m);
    return { iq: Math.round(100 + 15 * m), lo: Math.round(100 + 15 * (m - 1.645 * sd)), hi: Math.round(100 + 15 * (m + 1.645 * sd)) };
  }
  return { rng, GEN, AREAS, teste, estima, preds, segue, ANA };
})();
if (typeof module !== 'undefined') module.exports = QI;
