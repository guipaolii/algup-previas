// HOMENZINHO: boneco de palito articulado, desenhado em canvas. Tudo é função do tempo, então o vídeo sai igual sempre.
// Ângulos em graus: 0 = braço para baixo, 90 = na horizontal para fora, 180 = para cima. D = lado direito da tela, E = esquerdo.
let TINTA = '#1B1431', FUNDO = '#FBF7EE'; const RAD = Math.PI / 180;
const ruido = (a, b = 0, c = 0) => { const s = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return (s - Math.floor(s)) * 2 - 1; };
let FERVE = 0; const ferver = t => { FERVE = Math.floor(t * 7); };          // o traço é redesenhado 7 vezes por segundo
// traço à mão: passa pelos pontos, treme de leve e varia a espessura
function traco(c, pts, larg, sem, cor = TINTA, ate = 1, trem = 1) {
  const L = []; for (let i = 0; i < pts.length - 1; i++) { const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    const n = Math.max(2, Math.ceil(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / 16)); for (let k = 0; k < n; k++) { const u = k / n, u2 = u * u, u3 = u2 * u;
      L.push([0, 1].map(d => .5 * (2 * p1[d] + (p2[d] - p0[d]) * u + (2 * p0[d] - 5 * p1[d] + 4 * p2[d] - p3[d]) * u2 + (3 * p1[d] - p0[d] - 3 * p2[d] + p3[d]) * u3))); } }
  L.push(pts[pts.length - 1]); const n = Math.max(2, Math.ceil(L.length * ate)); c.strokeStyle = cor; c.lineCap = c.lineJoin = 'round';
  const q = L.slice(0, n).map((p, i) => [p[0] + ruido(i * .37 + sem, FERVE) * 1.5 * trem + Math.sin(i * .5 + sem + FERVE * 2.1) * 1.3 * trem, p[1] + ruido(i * .53 + sem, FERVE, 3) * 1.5 * trem]);
  for (let i = 0; i < q.length - 1; i++) { c.lineWidth = larg * (.9 + .18 * Math.sin(i * .45 + sem * 1.7 + FERVE)); c.beginPath(); c.moveTo(...q[i]); c.lineTo(...q[i + 1]); c.stroke(); } }
function circ(c, x, y, r, larg, sem, fundo, sx = 1, sy = 1) { const P = []; for (let i = 0; i <= 26; i++) { const a = i / 26 * 2 * Math.PI - 1.4, k = r + Math.sin(a * 3 + sem + FERVE * 1.9) * 1.3; P.push([x + Math.cos(a) * k * sx, y + Math.sin(a) * k * sy]); }
  c.beginPath(); P.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.closePath(); if (fundo) { c.fillStyle = fundo; c.fill(); } if (larg) { c.strokeStyle = TINTA; c.lineWidth = larg; c.lineJoin = 'round'; c.stroke(); } }
// [rigidez, amortecimento]: antebraço mais solto que o braço = o gesto "chicoteia" e assenta
const MOLA = { x: [7, 1], inc: [11, .55], cab: [12, .45], bd: [15, .6], cd: [17, .42], be: [15, .6], ce: [17, .42], esc: [16, .5], acena: [14, 1], corre: [12, 1], rx: [14, .8] };
const BASE = { x: 540, inc: 0, cab: 0, bd: 16, cd: 6, be: 16, ce: 6, esc: 1, acena: 0, corre: 0, rx: 0 };
class Boneco {
  // o: { chao, h (altura px), gravata, oculos, cabelo:'topete'|'longo', roupa, sem } · chaves: [{ t, cara, pulo, segura, ...juntas }]
  constructor(o, chaves, dur) { Object.assign(this, { chao: 1290, h: 520, cabelo: 'topete', sem: 1 }, o); this.k = [...chaves].sort((a, b) => a.t - b.t);
    const HZ = 240, est = { ...BASE }, vel = {}, alvo = { ...BASE }; Object.assign(est, this.k[0]); this.q = []; let i = 0; for (const m in MOLA) vel[m] = 0; let fase = 0;
    for (let f = 0; f <= dur * HZ + HZ; f++) { const t = f / HZ; while (i < this.k.length && this.k[i].t <= t) { for (const m in MOLA) if (m in this.k[i]) alvo[m] = this.k[i][m]; i++; }
      for (const m in MOLA) { const [w, z] = MOLA[m]; vel[m] += (w * w * (alvo[m] - est[m]) - 2 * z * w * vel[m]) / HZ; est[m] += vel[m] / HZ; }
      fase += Math.abs(vel.x) / HZ / 62 * Math.PI + est.corre * 15 / HZ; if (f % 4 === 0) this.q.push({ ...est, vx: vel.x, vi: vel.inc, fase }); } }
  em(t) { return this.q[Math.max(0, Math.min(this.q.length - 1, Math.round(t * 60)))]; }
  ult(t, campo) { let r; for (const k of this.k) if (k.t <= t && campo in k) r = [k[campo], k.t]; return r || [undefined, 0]; }
  pulo(t) { let y = 0, am = 0; for (const k of this.k) if (k.pulo) { const d = .2 + k.pulo / 420, u = (t - k.t) / d; if (u > -.35 && u < 0) am = -Math.sin((u + .35) / .35 * Math.PI) * .1; // agacha antes
      if (u >= 0 && u <= 1) { y = 4 * k.pulo * u * (1 - u); am = .07 * (1 - Math.abs(2 * u - 1)); } if (u > 1 && u < 1.7) am = -Math.sin((u - 1) / .7 * Math.PI) * .09 * (1 - (u - 1)); } return [y, am]; }
  desenha(c, t) {
    const e = this.em(t), u = this.h / 520, [py, am] = this.pulo(t), S = this.sem, gr = 9.5 * u, resp = Math.sin(t * 2.6 + S) * 2.2 * u; if (e.esc < .02) return;
    c.save(); c.translate(e.x, this.chao - py); c.scale(e.esc * (1 - am * .8), e.esc * (1 + am));
    const and = Math.min(1, Math.abs(e.vx) / 260), mv = Math.max(and, e.corre), dir = Math.sign(e.vx) || 1, inc = (e.inc + Math.max(-13, Math.min(13, e.vx * .022)) + e.corre * 11 + Math.sin(t * 1.3 + S) * .7) * RAD;
    const bob = mv * Math.abs(Math.sin(e.fase)) * 13 * u, qx = 0, qy = -212 * u - bob + resp * .3, px = qx + Math.sin(inc) * 178 * u, pyy = qy - Math.cos(inc) * 178 * u + resp;
    const perna = (lado, fs) => { const pa = Math.sin(e.fase + fs), lev = Math.max(0, Math.cos(e.fase + fs)) * mv, repouso = lado * 15 * u, fx = repouso * (1 - mv) + pa * 72 * u * mv * dir * (1 + e.corre * .35), fy = -lev * (34 + e.corre * 62) * u - (py > 0 ? Math.min(12, py * .1) * u * (lado + 1) : 0);
      const mx = (qx + fx) / 2 + dir * (lev * 52 + mv * 7) * u + lado * 2 * u, my = (qy + fy) / 2 - lev * 12 * u; traco(c, [[qx, qy], [mx, my], [fx, fy]], gr, S + 10 + lado); traco(c, [[fx, fy], [fx + (mv > .3 ? dir : lado) * 15 * u, fy + 1]], gr * .95, S + 20 + lado); };
    perna(-1, 0); perna(1, Math.PI);
    if (this.mochila) { c.save(); c.translate((qx + px) / 2, (qy + pyy) / 2 + 8 * u); c.rotate(inc - e.vx * .0002); c.beginPath(); c.roundRect(-56 * u, -72 * u, 112 * u, 140 * u, [46 * u, 46 * u, 22 * u, 22 * u]); c.fillStyle = this.mochila; c.fill(); c.strokeStyle = TINTA; c.lineWidth = 6 * u; c.stroke(); c.beginPath(); c.moveTo(-56 * u, 14 * u); c.lineTo(56 * u, 14 * u); c.stroke(); c.restore(); }
    if (this.roupa) { c.beginPath(); c.moveTo(px - 24 * u, pyy + 22 * u); c.lineTo(px + 24 * u, pyy + 22 * u); c.lineTo(qx + 50 * u, qy + 42 * u); c.lineTo(qx - 50 * u, qy + 42 * u); c.closePath(); c.fillStyle = this.roupa; c.fill(); c.strokeStyle = TINTA; c.lineWidth = 5 * u; c.lineJoin = 'round'; c.stroke(); }
    else traco(c, [[qx, qy], [(qx + px) / 2 - Math.sin(inc) * 10 * u, (qy + pyy) / 2], [px, pyy]], gr * 1.05, S + 1);
    const ox = px - Math.sin(inc) * 26 * u, oy = pyy + 26 * u; this.mao = {};
    const braco = (l, om, co) => { const bal = Math.sin(e.fase + (l > 0 ? 0 : Math.PI)) * mv * (30 + e.corre * 25) * dir * l, a1 = (om + bal + Math.sin(t * 1.9 + l) * 1.6) * RAD, a2 = a1 + (co + e.corre * 70 * (l === dir ? 1 : -1) + (l > 0 ? e.acena * Math.sin(t * 13) * 26 : 0)) * RAD;
      const cx = ox + l * Math.sin(a1) * 84 * u, cy = oy + Math.cos(a1) * 84 * u, mx = cx + l * Math.sin(a2) * 86 * u, my = cy + Math.cos(a2) * 86 * u; traco(c, [[ox, oy], [cx, cy], [mx, my]], gr * .92, S + 30 + l);
      this.mao[l > 0 ? 'd' : 'e'] = [e.x + mx * e.esc, this.chao - py + my * e.esc]; };
    braco(-1, e.be, e.ce);
    if (this.gravata) { const bl = Math.sin(t * 3) * 3 - e.vx * .03 - e.vi * .1, gy = pyy + 22 * u; c.fillStyle = this.gravata; c.strokeStyle = TINTA; c.lineWidth = 4 * u; c.lineJoin = 'round'; c.beginPath(); c.moveTo(px - 11 * u, gy - 6 * u); c.lineTo(px + 11 * u, gy - 6 * u); c.lineTo(px + 6 * u, gy + 13 * u); c.lineTo(px + (17 + bl * .6) * u, gy + 78 * u); c.lineTo(px + bl * u, gy + 100 * u); c.lineTo(px + (-17 + bl * .6) * u, gy + 78 * u); c.lineTo(px - 6 * u, gy + 13 * u); c.closePath(); c.fill(); c.stroke(); }
    braco(1, e.bd, e.cd);
    // cabeça
    const ci = inc * .5 + (e.cab + Math.sin(t * 1.1 + S) * 1.2) * RAD, R = 53 * u; c.translate(px + Math.sin(ci) * R, pyy - Math.cos(ci) * R + 2 * u); c.rotate(ci); this.cabeca(c, t, e, u, R); c.restore(); }
  cabeca(c, t, e, u, R) {
    const S = this.sem, [cara = 'feliz', tc] = this.ult(t, 'cara'), troca = Math.max(0, 1 - (t - tc) / .16), g = 6 * u, solto = Math.max(-1, Math.min(1, -e.vx * .003 - e.vi * .02)) * 14 + Math.sin(t * 2.2) * 2;
    if (this.cabelo === 'longo') { c.fillStyle = TINTA; c.beginPath(); c.moveTo(-R * 1.12, R * .95); c.quadraticCurveTo(-R * 1.4, -R * 1.35, 0, -R * 1.25); c.quadraticCurveTo(R * 1.4, -R * 1.35, R * 1.12 + solto * u, R * .95); c.quadraticCurveTo(0, R * .5, -R * 1.12 + solto * u, R * .95); c.fill(); }
    circ(c, 0, 0, R, 8.5 * u, S, FUNDO);
    if (this.cabelo === 'longo') { c.fillStyle = TINTA; c.beginPath(); c.moveTo(-R * .98, -R * .05); c.quadraticCurveTo(-R * .8, -R * 1.15, 0, -R * 1.08); c.quadraticCurveTo(R * .8, -R * 1.15, R * .98, -R * .05); c.quadraticCurveTo(R * .45, -R * .5, R * .1, -R * .72); c.quadraticCurveTo(-R * .4, -R * .35, -R * .98, -R * .05); c.fill(); }
    else for (const [a, h, k] of [[-.62, 26, -6], [-.3, 36, 2], [.05, 40, 12], [.38, 30, 20]]) traco(c, [[Math.sin(a) * R, -Math.cos(a) * R], [Math.sin(a) * R + (k * .4 + solto * .4) * u, -Math.cos(a) * R - h * .6 * u], [Math.sin(a) * R + (k + solto) * u, -Math.cos(a) * R - h * u]], 7 * u, S + 40 + a * 9);
    const olhar = e.rx * 9 * u, pis = ((t * 1000 + S * 700) % 2900) < 130, ex = 20 * u, ey = -7 * u, fecha = Math.max(.12, 1 - troca); c.save(); c.translate(olhar, 0); c.fillStyle = c.strokeStyle = TINTA; c.lineCap = 'round'; c.lineWidth = g;
    const arco = (x, y, r, a, b) => { c.beginPath(); c.arc(x, y, r, a, b); c.stroke(); }, ln = (...p) => { c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(p[2], p[3]); c.stroke(); };
    for (const l of [-1, 1]) { const x = l * ex;
      if (cara === 'rindo' || cara === 'festa' || (cara === 'pisca' && l > 0)) arco(x, ey + 5 * u, 9 * u, Math.PI * 1.1, Math.PI * 1.9);
      else if (pis && cara !== 'uau') ln(x - 8 * u, ey, x + 8 * u, ey);
      else if (cara === 'uau') { c.beginPath(); c.ellipse(x, ey - 2 * u, 7.5 * u, 11 * u * fecha, 0, 0, 7); c.fill(); }
      else { c.beginPath(); c.ellipse(x, ey, 6.4 * u, 7.6 * u * fecha, 0, 0, 7); c.fill(); }
      if (cara === 'triste') ln(x - l * 10 * u, ey - 22 * u, x + l * 9 * u, ey - 15 * u); if (cara === 'brava') ln(x - l * 9 * u, ey - 12 * u, x + l * 10 * u, ey - 22 * u); if (cara === 'uau') arco(x, ey - 16 * u, 10 * u, Math.PI * 1.2, Math.PI * 1.8); }
    if (this.oculos) { c.lineWidth = 4 * u; for (const l of [-1, 1]) { c.beginPath(); c.arc(l * ex, ey, 16.5 * u, 0, 7); c.stroke(); } ln(-3.5 * u, ey - 2 * u, 3.5 * u, ey - 2 * u); }
    c.lineWidth = g; const by = 22 * u;
    if (cara === 'triste') arco(0, by + 13 * u, 14 * u, Math.PI * 1.18, Math.PI * 1.82); else if (cara === 'brava') ln(-12 * u, by + 5 * u, 12 * u, by + 1 * u);
    else if (cara === 'uau') { c.beginPath(); c.ellipse(0, by + 4 * u, 9 * u, 12 * u * fecha, 0, 0, 7); c.fill(); }
    else if (cara === 'festa') { c.beginPath(); c.arc(0, by - 6 * u, 17 * u, 0, Math.PI); c.closePath(); c.fill(); } else if (cara === 'serio') ln(-10 * u, by + 3 * u, 10 * u, by + 3 * u); else arco(0, by - 9 * u, 17 * u, Math.PI * .16, Math.PI * .84);
    c.restore(); }
}
// ---- objetos desenhados (centro em x,y · e = escala · r = graus)
function obj(c, nome, x, y, e = 1, r = 0) { if (e < .02) return; c.save(); c.translate(x, y); c.rotate(r * RAD); c.scale(e, e); c.strokeStyle = TINTA; c.lineWidth = 6; c.lineJoin = c.lineCap = 'round';
  const cx = (X, Y, W, H, R, f) => { c.beginPath(); c.roundRect(X, Y, W, H, R); if (f) { c.fillStyle = f; c.fill(); } c.stroke(); }, ln = (...p) => { c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.stroke(); };
  if (nome === 'maleta') { cx(-18, -46, 36, 22, 8); cx(-50, -30, 100, 70, 10, '#9A6237'); ln(-50, 0, 50, 0); cx(-9, -8, 18, 16, 4, '#E3B34A'); }
  if (nome === 'balao') { c.beginPath(); c.roundRect(-46, -40, 92, 62, 18); c.fillStyle = '#BFD4EE'; c.fill(); c.stroke(); c.beginPath(); c.moveTo(-22, 21); c.lineTo(-26, 44); c.lineTo(2, 22); c.fill(); ln(-22, 24, -26, 44, 0, 23); for (const k of [-20, 0, 20]) { c.beginPath(); c.arc(k, -9, 5, 0, 7); c.fillStyle = TINTA; c.fill(); } }
  if (nome === 'martelo') { c.rotate(-.6); cx(-6, -10, 12, 66, 5, '#9A6237'); cx(-36, -40, 72, 34, 8, '#C98B52'); ln(-22, -40, -22, -6); ln(22, -40, 22, -6); }
  if (nome === 'prazo') { cx(-44, -38, 88, 82, 12, '#fff'); c.beginPath(); c.roundRect(-44, -38, 88, 26, [12, 12, 0, 0]); c.fillStyle = '#C0402F'; c.fill(); c.stroke(); ln(-22, -50, -22, -30); ln(22, -50, 22, -30); c.fillStyle = TINTA; c.font = '800 38px "Schibsted Grotesk"'; c.textAlign = 'center'; c.fillText('5', 0, 30); }
  if (nome === 'celular') { c.lineWidth = 9; cx(-62, -112, 124, 224, 22, '#fff'); c.fillStyle = '#C9CDD3'; for (let i = 0; i < 6; i++) c.fillRect(-46 + (i % 2) * 48, -62 + (i >> 1) * 50, 44, 44); c.beginPath(); c.arc(-32, -86, 12, 0, 7); c.fill(); c.fillRect(-12, -92, 52, 10); c.lineWidth = 3; ln(46, -62, 2, -18); ln(46, -40, 24, -62); ln(46, -18, 2, -62); c.beginPath(); c.arc(46, -62, 20, Math.PI * .5, Math.PI); c.stroke(); c.beginPath(); c.arc(46, -62, 38, Math.PI * .5, Math.PI); c.stroke(); }
  if (nome === 'prova') { cx(-38, -50, 76, 100, 8, '#fff'); ln(-22, -28, 6, -28); for (const k of [-6, 12, 30]) ln(-22, k, 22, k); c.strokeStyle = '#C0402F'; c.beginPath(); c.arc(22, -30, 11, 0, 7); c.stroke(); }
  if (nome === 'lista') { cx(-40, -46, 80, 98, 8, '#fff'); cx(-16, -58, 32, 20, 6, '#E3B34A'); for (const k of [-16, 8, 32]) { ln(-4, k, 26, k); c.save(); c.strokeStyle = '#2B7A4B'; ln(-28, k - 2, -22, k + 5, -13, k - 9); c.restore(); } }
  if (nome === 'esquadro') { c.beginPath(); c.moveTo(-44, 42); c.lineTo(-44, -48); c.lineTo(48, 42); c.closePath(); c.moveTo(-24, 22); c.lineTo(4, 22); c.lineTo(-24, -6); c.closePath(); c.fillStyle = '#F6C945'; c.fill('evenodd'); c.stroke(); for (const k of [-24, -4, 16]) ln(-44, k, -36, k); }
  if (nome === 'atomo') { for (const a of [0, 60, 120]) { c.save(); c.rotate(a * RAD); c.beginPath(); c.ellipse(0, 0, 52, 19, 0, 0, 7); c.strokeStyle = '#2F6FB5'; c.stroke(); c.restore(); } c.beginPath(); c.arc(0, 0, 10, 0, 7); c.fillStyle = '#E4886C'; c.fill(); c.stroke(); }
  if (nome === 'frasco') { c.beginPath(); c.moveTo(-14, -48); c.lineTo(-14, -14); c.lineTo(-44, 38); c.quadraticCurveTo(-46, 50, -34, 50); c.lineTo(34, 50); c.quadraticCurveTo(46, 50, 44, 38); c.lineTo(14, -14); c.lineTo(14, -48); c.fillStyle = '#fff'; c.fill(); c.save(); c.clip(); c.fillStyle = '#58B98B'; c.fillRect(-50, 12, 100, 50); c.restore(); c.stroke(); ln(-22, -48, 22, -48); for (const [X, Y, R] of [[-10, 30, 5], [12, 24, 4], [2, -2, 4]]) { c.beginPath(); c.arc(X, Y, R, 0, 7); c.lineWidth = 4; c.stroke(); } }
  if (nome === 'alvo') { for (const [R, f] of [[48, '#fff'], [32, '#E4886C'], [14, '#fff']]) { c.beginPath(); c.arc(0, 0, R, 0, 7); c.fillStyle = f; c.fill(); c.stroke(); } ln(0, 0, 44, -44); ln(36, -54, 36, -36, 54, -36); }
  if (nome === 'lampada') { c.beginPath(); c.arc(0, -14, 38, Math.PI * .8, Math.PI * 2.2); c.lineTo(16, 34); c.lineTo(-16, 34); c.closePath(); c.fillStyle = '#F9D65C'; c.fill(); c.stroke(); ln(-14, 46, 14, 46); ln(-7, 57, 7, 57); ln(-10, 32, -10, 2, 0, 12, 10, 2, 10, 32); }
  if (nome === 'lupa') { ln(16, 16, 46, 50); c.lineWidth = 12; ln(24, 26, 46, 50); c.lineWidth = 7; c.beginPath(); c.arc(-8, -8, 32, 0, 7); c.fillStyle = '#D9E8F6cc'; c.fill(); c.stroke(); }
  if (nome === 'dedo') { c.beginPath(); c.moveTo(-15, 8); c.quadraticCurveTo(-16, -14, 0, -15); c.quadraticCurveTo(16, -14, 16, 10); c.lineTo(20, 66); c.quadraticCurveTo(66, 74, 66, 118); c.lineTo(58, 190); c.lineTo(-30, 190); c.quadraticCurveTo(-40, 130, -15, 92); c.closePath(); c.fillStyle = '#E2A77D'; c.fill(); c.lineWidth = 5; c.stroke(); c.lineWidth = 3; c.beginPath(); c.arc(0, -1, 8, Math.PI, 0); c.stroke(); }
  c.restore(); }
// riscos de energia em volta de um ponto (impacto, susto, alegria)
function faiscas(c, x, y, r, t, t0, n = 8, cor = TINTA) { const k = (t - t0) / .38; if (k <= 0 || k >= 1) return; for (let i = 0; i < n; i++) { const a = i / n * 2 * Math.PI + .3, a0 = r * (.75 + .55 * k), a1 = a0 + r * .32 * (1 - k); traco(c, [[x + Math.cos(a) * a0, y + Math.sin(a) * a0], [x + Math.cos(a) * a1, y + Math.sin(a) * a1]], 7 * (1 - k) + 2, i, cor, 1, .4); } }
