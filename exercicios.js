// Seis exercícios curtos. Cada um recebe (caixa, fim, rec): desenha em caixa e chama fim(pontos, texto).
const EXERC = (() => {
  const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), pick = a => a[ri(0, a.length - 1)];
  const shuf = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = ri(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  let T = [], ativo = 0;
  const depois = (f, ms) => { const k = ativo; T.push(setTimeout(() => k === ativo && f(), ms)); };
  const parar = () => { ativo++; T.forEach(clearTimeout); T = []; };
  const relogio = (el, seg, fim) => { const t0 = Date.now(); const tic = () => { const r = Math.max(0, seg - (Date.now() - t0) / 1000); el.textContent = Math.ceil(r) + ' s'; r > 0 ? depois(tic, 200) : fim(); }; tic(); };
  const placar = (a, b) => `<div class="pl"><span id="pa">${a}</span><span id="pb">${b}</span></div>`;

  function luzes(c, fim) {
    let seq = [], i = 0, vidas = 2, on = false, n = 3;
    c.innerHTML = placar('3 luzes', '2 tentativas') + '<p class="dica" id="dica" aria-live="polite"></p><div class="luz">' + Array.from({ length: 9 }, (_, k) => `<button data-k="${k}" aria-label="Quadrado ${k + 1}"></button>`).join('') + '</div>';
    const B = [...c.querySelectorAll('.luz button')], D = c.querySelector('#dica');
    const acende = (k, ms = 420) => { B[k].classList.add('on'); depois(() => B[k].classList.remove('on'), ms); };
    const nova = () => { on = false; i = 0; seq = []; while (seq.length < n) { const k = ri(0, 8); if (k !== seq[seq.length - 1]) seq.push(k); } c.querySelector('#pa').textContent = n + ' luzes'; c.querySelector('#pb').textContent = vidas + (vidas > 1 ? ' tentativas' : ' tentativa'); D.textContent = 'Observe a ordem.'; seq.forEach((k, j) => depois(() => acende(k), 700 + j * 700)); depois(() => { on = true; D.textContent = 'Agora repita, na mesma ordem.'; }, 700 + n * 700); };
    B.forEach((b, k) => b.onclick = () => { if (!on) return; acende(k, 180); if (k === seq[i]) { if (++i === n) { on = false; n++; D.textContent = 'Certo!'; depois(nova, 700); } } else { on = false; vidas--; D.textContent = 'Não era essa.'; depois(vidas ? nova : () => fim(n - 1 < 3 ? 0 : n - 1, n - 1 < 3 ? 'Ainda não completou 3 luzes.' : `Repetiu ${n - 1} luzes seguidas.`), 900); } });
    nova();
  }
  function nback(c, fim) {
    const N = 20, L = 'BCFHJLPRST'.split(''), s = []; let i = 0, ok = 0, err = 0, resp = false;
    for (let k = 0; k < N + 2; k++) { if (k > 1 && Math.random() < .35) s.push(s[k - 2]); else s.push(pick(L.filter(x => x !== s[k - 2]))); }
    c.innerHTML = placar('1 de ' + (N + 2), '0 certas') + '<p class="dica" id="dica" aria-live="polite">Memorize as duas primeiras letras.</p><div class="letra" id="let"></div><div class="dois"><button class="bt" id="sim">Igual</button><button class="bt" id="nao">Diferente</button></div>';
    const E = c.querySelector('#let'), D = c.querySelector('#dica'), S = c.querySelector('#sim'), NO = c.querySelector('#nao');
    const mostra = () => { if (i >= s.length) return fim(Math.round(ok / N * 100), `${ok} certas em ${N}.`); E.textContent = s[i]; c.querySelector('#pa').textContent = `${i + 1} de ${s.length}`; resp = false; S.disabled = NO.disabled = i < 2; if (i < 2) depois(() => { E.textContent = ''; i++; depois(mostra, 250); }, 1500); else if (i === 2) D.textContent = 'Esta letra é igual à de duas posições atrás?'; };
    const r = v => { if (resp || i < 2) return; resp = true; const a = (s[i] === s[i - 2]) === v; a ? ok++ : err++; D.textContent = a ? 'Certo.' : `Errado: duas atrás estava ${s[i - 2]}.`; c.querySelector('#pb').textContent = ok + ' certas'; E.textContent = ''; i++; depois(mostra, a ? 350 : 1100); };
    S.onclick = () => r(true); NO.onclick = () => r(false); mostra();
  }
  function codigo(c, fim) {
    const S = shuf([1, 2, 3, 4, 5, 6]).slice(0, 4), H = []; let g = [];
    c.innerHTML = placar('8 tentativas', 'Números de 1 a 6, sem repetir') + '<div class="hist" id="h"></div><div class="palp" id="g"></div><div class="tec">' + [1, 2, 3, 4, 5, 6].map(n => `<button class="bt" data-n="${n}">${n}</button>`).join('') + '</div><div class="dois"><button class="bt" id="ap">Apagar</button><button class="bt forte" id="ok">Testar</button></div>';
    const d = () => { c.querySelector('#g').innerHTML = [0, 1, 2, 3].map(i => `<b>${g[i] || ''}</b>`).join(''); c.querySelector('#h').innerHTML = H.map(([p, a, b]) => `<div><strong>${p.join(' ')}</strong><span>${a} no lugar certo, ${b} fora do lugar</span></div>`).join('') || '<p class="dica">Escolha 4 números diferentes e toque em Testar. As pistas aparecem aqui.</p>'; c.querySelectorAll('[data-n]').forEach(b => b.disabled = g.includes(+b.dataset.n) || g.length > 3); c.querySelector('#ok').disabled = g.length < 4; c.querySelector('#pa').textContent = (8 - H.length) + (H.length === 7 ? ' tentativa' : ' tentativas'); };
    c.querySelectorAll('[data-n]').forEach(b => b.onclick = () => { g.push(+b.dataset.n); d(); });
    c.querySelector('#ap').onclick = () => { g.pop(); d(); };
    c.querySelector('#ok').onclick = () => { const a = g.filter((x, i) => x === S[i]).length, b = g.filter(x => S.includes(x)).length - a; H.push([g, a, b]); g = []; d(); if (a === 4) fim(9 - H.length, `Descobriu o código ${S.join(' ')} em ${H.length} ${H.length > 1 ? 'tentativas' : 'tentativa'}.`); else if (H.length === 8) fim(0, `O código era ${S.join(' ')}.`); };
    d();
  }
  // Sudoku 4x4 com solução única
  function geraSud() {
    const ok = (g, p, v) => { const r = p >> 2, k = p & 3; for (let i = 0; i < 16; i++) if (g[i] === v && i !== p && ((i >> 2) === r || (i & 3) === k || ((i >> 3) === (p >> 3) && ((i & 3) >> 1) === (k >> 1)))) return false; return true; };
    const conta = g => { const p = g.indexOf(0); if (p < 0) return 1; let n = 0; for (let v = 1; v < 5 && n < 2; v++) if (ok(g, p, v)) { g[p] = v; n += conta(g); g[p] = 0; } return n; };
    const enche = g => { const p = g.indexOf(0); if (p < 0) return true; for (const v of shuf([1, 2, 3, 4])) if (ok(g, p, v)) { g[p] = v; if (enche(g)) return true; g[p] = 0; } return false; };
    const sol = Array(16).fill(0); enche(sol); const g = sol.slice(); let n = 16;
    for (const p of shuf([...sol.keys()])) { if (n <= 6) break; const v = g[p]; g[p] = 0; if (conta(g) !== 1) g[p] = v; else n--; }
    return { g, sol, conta };
  }
  function sudoku(c, fim) {
    const { g, sol } = geraSud(), v = g.slice(), t0 = Date.now(); let s = g.indexOf(0), dicas = 0;
    c.innerHTML = placar('Sudoku 4 × 4', '0 dicas') + '<p class="dica" id="dica" aria-live="polite">Cada linha, coluna e bloco leva 1, 2, 3 e 4 sem repetir.</p><div class="sud"></div><div class="tec q">' + [1, 2, 3, 4].map(n => `<button class="bt" data-n="${n}">${n}</button>`).join('') + '</div><div class="dois"><button class="bt" id="ap">Apagar</button><button class="bt" id="dk">Dica</button></div>';
    const d = () => { c.querySelector('.sud').innerHTML = v.map((x, i) => `<button data-i="${i}" class="${g[i] ? 'fx' : ''} ${i === s ? 'sel' : ''}" ${g[i] ? 'disabled' : ''} aria-label="Linha ${(i >> 2) + 1}, coluna ${(i & 3) + 1}${x ? ': ' + x : ', vazio'}">${x || ''}</button>`).join(''); c.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { s = +b.dataset.i; d(); }); };
    const poe = n => { if (g[s]) return; v[s] = n; d(); if (!v.includes(0)) { if (v.every((x, i) => x === sol[i])) { const t = Math.round((Date.now() - t0) / 1000); fim(Math.max(1, 100 - Math.floor(t / 3) - dicas * 15), `Resolvido em ${t} s, com ${dicas} ${dicas === 1 ? 'dica' : 'dicas'}.`); } else c.querySelector('#dica').textContent = 'Há algum número repetido. Reveja as linhas, colunas e blocos.'; } };
    c.querySelectorAll('[data-n]').forEach(b => b.onclick = () => poe(+b.dataset.n)); c.querySelector('#ap').onclick = () => poe(0);
    c.querySelector('#dk').onclick = () => { const e = v.map((x, i) => x !== sol[i] ? i : -1).filter(i => i >= 0); if (!e.length) return; if (!e.includes(s)) s = e[0]; dicas++; c.querySelector('#pb').textContent = dicas + (dicas > 1 ? ' dicas' : ' dica'); poe(sol[s]); };
    d();
  }
  function contas(c, fim) {
    let ok = 0, tot = 0, lock = false;
    c.innerHTML = placar('60 s', '0 certas') + '<div class="letra conta" id="q"></div><div class="ops q2" id="o"></div>';
    const nova = () => { lock = false; const n = 1 + Math.min(3, ok >> 2), op = pick(n < 2 ? '+-' : n < 3 ? '+-×' : '+-×÷'); let a, b, r; if (op === '+') { a = ri(3, 12 * n); b = ri(3, 12 * n); r = a + b; } else if (op === '-') { b = ri(2, 10 * n); r = ri(1, 10 * n); a = b + r; } else if (op === '×') { a = ri(2, 6 + n * 2); b = ri(2, 9); r = a * b; } else { b = ri(2, 9); r = ri(2, 12); a = b * r; }
      c.querySelector('#q').textContent = `${a} ${op === '-' ? '−' : op} ${b}`; const o = new Set([r]); while (o.size < 4) { const x = r + pick([-10, -3, -2, -1, 1, 2, 3, 10]); if (x > 0) o.add(x); }
      c.querySelector('#o').innerHTML = shuf([...o]).map(x => `<button class="bt">${x}</button>`).join(''); c.querySelectorAll('#o button').forEach(x => x.onclick = () => { if (lock) return; lock = true; tot++; const k = +x.textContent === r; if (k) ok++; x.classList.add(k ? 'ce' : 'er'); c.querySelector('#pb').textContent = ok + ' certas'; depois(nova, k ? 130 : 700); }); };
    nova(); relogio(c.querySelector('#pa'), 60, () => fim(ok, `${ok} certas em ${tot} ${tot === 1 ? 'resposta' : 'respostas'}.`));
  }
  function regra(c, fim) {
    let ok = 0, tot = 0, r = 0, n = 0, lock = false;
    c.innerHTML = placar('45 s', '0 certas') + '<p class="regra" id="r" aria-live="polite"></p><div class="letra" id="q"></div><div class="dois"><button class="bt" id="a"></button><button class="bt" id="b"></button></div>';
    const A = c.querySelector('#a'), B = c.querySelector('#b');
    const nova = () => { lock = false; if (Math.random() < .4) r ^= 1; do n = ri(1, 9); while (n === 5); const R = c.querySelector('#r'); R.textContent = r ? 'Maior ou menor que 5?' : 'Par ou ímpar?'; R.className = 'regra' + (r ? ' alt' : ''); A.textContent = r ? 'Menor' : 'Ímpar'; B.textContent = r ? 'Maior' : 'Par'; c.querySelector('#q').textContent = n; };
    const t = (v, el) => { if (lock) return; lock = true; tot++; const k = (r ? n > 5 : n % 2 === 0) === v; if (k) ok++; el.classList.add(k ? 'ce' : 'er'); c.querySelector('#pb').textContent = ok + ' certas'; depois(() => { el.classList.remove('ce', 'er'); nova(); }, k ? 130 : 700); };
    A.onclick = () => t(false, A); B.onclick = () => t(true, B);
    nova(); relogio(c.querySelector('#pa'), 45, () => fim(ok, `${ok} certas em ${tot} ${tot === 1 ? 'resposta' : 'respostas'}.`));
  }
  const L = [
    ['luzes', 'Memória', 'Sequência de luzes', 'Repita a ordem das luzes. A cada acerto entra mais uma.', luzes, p => p + ' luzes'],
    ['nback', 'Memória', 'Duas atrás', 'Diga se a letra é igual à que apareceu duas posições antes.', nback, p => p + '% certas'],
    ['codigo', 'Lógica', 'Código secreto', 'Descubra 4 números em 8 tentativas, usando as pistas.', codigo, p => p ? `em ${9 - p} ${p === 8 ? 'tentativa' : 'tentativas'}` : 'ainda não descobriu'],
    ['sudoku', 'Lógica', 'Mini sudoku', 'Complete a grade 4 × 4 sem repetir números.', sudoku, p => p + ' pontos'],
    ['contas', 'Raciocínio', 'Contas rápidas', 'Quantas contas acerta em 60 segundos? Ficam mais difíceis.', contas, p => p + ' certas'],
    ['regra', 'Raciocínio', 'Troca de regra', 'A pergunta muda sem avisar. Responda depressa, em 45 segundos.', regra, p => p + ' certas']
  ];
  return { L, parar, geraSud };
})();
if (typeof module !== 'undefined') module.exports = EXERC;
