// eventos: um palco visto da primeira fileira. O telão passa os vídeos, os refletores varrem, a galera pula.
import { mov, ZAP, EVENTOS } from './dados.js?v=14';
const $ = s => document.querySelector(s);
const cena = $('.cena-show'), palco = cena.querySelector('.palco'), breu = cena.querySelector('.breu'), filme = cena.querySelector('.led video'), letreiro = cena.querySelector('.letreiro');
const halo = cena.querySelector('.halo'), hc = halo.getContext('2d'), luz = cena.querySelector('.feixes'), lc = luz.getContext('2d'), gal = cena.querySelector('.galera'), gc = gal.getContext('2d');
const agenda = $('.agenda'), sobre = $('.sobre');
let desdeSempre = 0;
const PULSO = 95 / 60 * Math.PI;          // a galera marca 95 batidas por minuto
// refletores: posição na foto do palco (%), para onde apontam e quanto varrem
const FOCOS = [[19.9, 20.5, .5, .3], [25.3, 18.5, .28, .34], [32.1, 20.5, .16, .3], [38, 18.5, .1, .36], [62, 18.5, -.1, .36], [67.8, 20.5, -.16, .3], [74.7, 18.5, -.28, .34], [80, 20.5, -.5, .3]];
let atual = 0, visivel = false, aceso = -1, troca = -1e9, pulo = 0, papel = [], mx = 0, my = 0, sx = 0, sy = 0, antes = 0, escolheu = false, conta = 0, media = 16, leve = false;
const povo = new Image(); povo.src = 'img/plateia.webp?v=14'; povo.onload = () => galera(0);

agenda.innerHTML = EVENTOS.map((e, i) => `<button type="button" aria-pressed="${!i}"><small>${e.quando}</small><b>${e.nome}</b><i><u></u></i></button>`).join('');
const botoes = [...agenda.children], barras = botoes.map(b => b.querySelector('u'));
function mostra(i, agora = performance.now()) {
  atual = i; const e = EVENTOS[i]; troca = agora;
  botoes.forEach((b, k) => b.setAttribute('aria-pressed', k === i)); barras.forEach(b => b.style.transform = 'scaleX(0)');
  sobre.innerHTML = `<p>${e.texto}</p><a class="pilula" href="https://wa.me/${ZAP}?text=${encodeURIComponent(e.zap)}" target="_blank" rel="noopener">${e.botao}</a>`;
  letreiro.innerHTML = e.letreiro.map(l => `<span>${l}</span>`).join('');
  letreiro.style.setProperty('--t', e.tam); letreiro.classList.remove('vai'); void letreiro.offsetWidth; if (!mov.calmo) letreiro.classList.add('vai');
  filme.poster = `v/led_${e.id}.jpg?v=14`; filme.src = `v/led_${e.id}.mp4?v=14`;
  if (visivel && !mov.calmo) filme.play().catch(() => {});
}
botoes.forEach((b, i) => b.onclick = () => { escolheu = true; mostra(i); festa(.7); });
filme.addEventListener('ended', () => escolheu ? (filme.currentTime = 0, filme.play().catch(() => {})) : mostra((atual + 1) % EVENTOS.length));

// tocar no palco: a galera pula e cai papel picado
function festa(f = 1) {
  if (mov.calmo) return; pulo = f;
  const n = innerWidth < 800 ? 46 : 90;
  for (let i = 0; i < n * f; i++) papel.push({ x: Math.random(), y: -.05 - Math.random() * .25, vx: (Math.random() - .5) * .05, vy: .16 + Math.random() * .2, g: Math.random() * 6, vg: 3 + Math.random() * 6, t: .5 + Math.random() * .8, c: ['#ff4300', '#ecd8c9', '#c98a6b', '#fff'][i % 4] });
  papel = papel.slice(-220);
}
cena.addEventListener('click', () => festa());
cena.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { const r = cena.getBoundingClientRect(); mx = (e.clientX - r.left) / r.width - .5; my = (e.clientY - r.top) / r.height - .5; } });
cena.addEventListener('pointerleave', () => mx = my = 0);

function ajusta(c, esc) { const L = Math.round(c.clientWidth * esc), A = Math.round(c.clientHeight * esc); if (c.width !== L || c.height !== A) { c.width = L; c.height = A; } }
function galera(t) {
  if (!povo.naturalWidth) return; ajusta(gal, leve ? 1 : Math.min(devicePixelRatio || 1, 1.5));
  const W = gal.width, H = gal.height, n = 128, sw = povo.naturalWidth / n, w = W / n, folga = H * .1, amp = (mov.calmo ? 0 : .016 + pulo * .06) * H;
  gc.clearRect(0, 0, W, H);
  for (let i = 0; i < n; i++) {
    const x = i / n, f = Math.abs(Math.sin(t * PULSO + Math.sin(x * 9) * .5 + x * 1.4)), y = folga - f * amp * (.65 + .35 * Math.sin(x * 21 + 1));
    gc.drawImage(povo, i * sw, 0, sw, povo.naturalHeight, i * w, y, w + 1, H);
  }
}
function feixes(t, desde) {
  ajusta(luz, .3);
  const W = luz.width, H = luz.height, batida = Math.pow(Math.abs(Math.cos(t * PULSO)), 6), [r, g, b] = EVENTOS[atual].cor;
  lc.clearRect(0, 0, W, H); lc.globalCompositeOperation = 'lighter';
  FOCOS.forEach(([px, py, mira, varre], i) => {
    const liga = Math.min(1, Math.max(0, (desde - .25 - i * .1) * 5)); if (!liga) return;
    const x = px / 100 * W, y = py / 100 * H, a = mira + Math.sin(t * .62 + i * 1.7) * varre, q = H * (.95 + .1 * Math.sin(i)), cx = Math.sin(a), cy = Math.cos(a), l0 = W * .005, l1 = W * .062;
    const forca = liga * (.062 + .03 * batida + .09 * pulo), br = i % 3 === 1;
    const cor = br ? '255,236,214' : `${r},${g},${b}`, gr = lc.createLinearGradient(x, y, x + cx * q, y + cy * q);
    gr.addColorStop(0, `rgba(${cor},${forca * 1.7})`); gr.addColorStop(.35, `rgba(${cor},${forca * .7})`); gr.addColorStop(1, `rgba(${cor},0)`);
    lc.fillStyle = gr;
    for (const k of [1, .82, .64, .46, .28]) { lc.beginPath(); lc.moveTo(x - cy * l0, y + cx * l0); lc.lineTo(x + cy * l0, y - cx * l0); lc.lineTo(x + cx * q + cy * l1 * k, y + cy * q - cx * l1 * k); lc.lineTo(x + cx * q - cy * l1 * k, y + cy * q + cx * l1 * k); lc.fill(); }
    const R = W * (.022 + .012 * batida + .02 * pulo), e = lc.createRadialGradient(x, y, 0, x, y, R);
    e.addColorStop(0, `rgba(255,246,232,${.95 * liga})`); e.addColorStop(.18, `rgba(${cor},${.55 * liga})`); e.addColorStop(1, `rgba(${cor},0)`);
    lc.fillStyle = e; lc.fillRect(x - R, y - R, R * 2, R * 2);
  });
  // o telão é mais forte que a fumaça: ali o feixe quase some
  lc.globalCompositeOperation = 'destination-out'; lc.fillStyle = 'rgba(0,0,0,.72)'; lc.fillRect(W * .275, H * .351, W * .45, H * .466);
}
function confete(dt) {
  if (!papel.length) return; const W = gal.width, H = gal.height; papel = papel.filter(p => p.y < 1.1);
  for (const p of papel) {
    p.y += p.vy * dt; p.x += (p.vx + Math.sin(p.g) * .02) * dt; p.g += p.vg * dt;
    lcp.save(); lcp.translate(p.x * chuva.width, p.y * chuva.height); lcp.rotate(p.g * .5); lcp.scale(1, Math.cos(p.g)); lcp.fillStyle = p.c; const s = 5 * p.t * chuva.escala; lcp.fillRect(-s, -s * .6, s * 2, s * 1.2); lcp.restore();
  }
}
const chuva = cena.querySelector('.chuva'), lcp = chuva.getContext('2d');

function passo(agora) {
  if (!visivel) return;
  const dt = Math.min(.05, (agora - antes) / 1000 || 0), t = agora / 1000; antes = agora;
  if (dt) { media += (dt * 1000 - media) * .03; if (desdeSempre++ > 90 && media > 30) leve = true; }   // aparelho mais fraco: a galera anda em metade dos quadros
  const r = cena.getBoundingClientRect(), h = innerHeight;
  if (mov.calmo) { breu.style.opacity = 0; luz.style.opacity = 0; galera(0); return; }
  luz.style.opacity = 1;
  if (aceso < 0 && r.top < h * .55) { aceso = agora; mostra(atual, agora + 700); }
  const desde = aceso < 0 ? 0 : (agora - aceso) / 1000, vira = (agora - troca) / 1000;
  pulo = Math.max(0, pulo - dt * .55);
  // apagão: acende aos trancos quando o palco aparece e pisca na troca de evento
  let esc = aceso < 0 ? .93 : desde < .5 ? (Math.sin(desde * 40) > .2 ? .6 : .93) : Math.max(0, .6 - (desde - .5) * .9);
  if (vira > 0 && vira < .55 && desde > 1.6) esc = Math.max(esc, .7 * (1 - vira / .55));
  breu.style.opacity = esc.toFixed(3);
  cena.classList.toggle('ligado', desde > .8);
  const p = Math.min(1, Math.max(0, (h - r.top) / (h + r.height)));   // a câmera chega perto enquanto a pessoa rola
  sx += (mx - sx) * Math.min(1, dt * 5); sy += (my - sy) * Math.min(1, dt * 5);
  palco.style.transform = `translate3d(${-sx * 26}px,${-sy * 12 + (p - .5) * -24}px,0) scale(${(1 + p * .07).toFixed(4)})`;
  gal.style.transform = `translate3d(${sx * 54}px,${sy * 18 + (.5 - p) * r.height * .16}px,0) scale(${(1 + p * .1).toFixed(4)})`;
  feixes(t, desde); if (!leve || conta % 2) galera(t);
  if (papel.length || chuva.sujo) { chuva.escala = Math.min(devicePixelRatio || 1, 1.5); ajusta(chuva, chuva.escala); lcp.clearRect(0, 0, chuva.width, chuva.height); confete(dt); chuva.sujo = papel.length; }
  if (conta++ % 4 === 0 && filme.readyState >= 2) { hc.drawImage(filme, 0, 0, 24, 14); }
  halo.style.opacity = desde > .8 ? .5 + pulo * .3 : 0;
  if (filme.duration) barras[atual].style.transform = `scaleX(${filme.currentTime / filme.duration})`;
  requestAnimationFrame(passo);
}
new IntersectionObserver(es => {
  const v = es[es.length - 1].isIntersecting; if (v === visivel) return; visivel = v;
  if (v) { antes = 0; if (!mov.calmo) filme.play().catch(() => {}); requestAnimationFrame(passo); } else filme.pause();
}, { rootMargin: '15% 0px' }).observe(cena);
const reage = () => { if (visivel) { mov.calmo ? filme.pause() : filme.play().catch(() => {}); requestAnimationFrame(passo); } };
addEventListener('movimento', reage); addEventListener('resize', () => mov.calmo && galera(0));
mostra(0, -1e9);
