import { mov, ZAP, LANCAMENTOS, ARTISTAS, VIDEOS, TIPOS, HISTORIA, EQUIPE } from './dados.js?v=19';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
// quem desligou animações no aparelho vê a versão parada, com um botão para ligar
const liga = $('#liga'), rotulo = () => {
  liga.textContent = mov.calmo ? 'Ligar animações' : 'Desligar animações';
  liga.classList.toggle('discreto', !mov.calmo);
  mov.calmo ? $('header').after(liga) : $('footer').append(liga);
};
if (matchMedia('(prefers-reduced-motion: reduce)').matches) { liga.hidden = false; rotulo(); }
liga.onclick = () => {
  mov.calmo = !mov.calmo;
  document.documentElement.classList.toggle('calmo', mov.calmo);
  try { localStorage.frrMovimento = mov.calmo ? '' : '1'; } catch {}
  rotulo(); dispatchEvent(new Event('movimento'));
};
const lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
$$('[data-zap]').forEach(a => { a.href = `https://wa.me/${ZAP}?text=${encodeURIComponent(a.dataset.zap)}`; a.target = '_blank'; a.rel = 'noopener'; });

// ---------- títulos: as letras tombam para dentro ----------
$$('.tit').forEach(t => {
  t.setAttribute('aria-label', [...t.children].map(l => l.textContent).join(' '));
  let n = 0;
  [...t.children].forEach(l => {
    l.setAttribute('aria-hidden', 'true');
    l.innerHTML = l.textContent.split(' ').map(p => `<span class="pal">${[...p].map(c => `<i style="--n:${n++}">${c}</i>`).join('')}</span>`).join(' ');
  });
});

// "A PRÓXIMA" nunca se separa: o Nill anda do A até o M
{ const [a, b] = $$('#fim .tit .pal'), j = document.createElement('span'); j.className = 'pal'; a.before(j); j.append(a, ' ', b); }

// ---------- onda de imagens ----------
const onda = $('#onda');
['f/torres.jpg', 'c/catedral.jpg', 'f/lipeh.jpg', 'c/cacos.jpg', 'f/mosca.jpg', 'c/gng.jpg', null, 'f/prince.jpg', 'c/processo.jpg', 'f/enio.jpg', 'c/tralha.jpg', 'f/lazzaro.jpg', 'c/culpa.jpg'].forEach(s => {
  const d = document.createElement('div');
  d.innerHTML = s ? `<img src="${s}" alt="" loading="lazy">` : '<img class="mono" src="img/frr.png" alt="">';
  if (!s) d.className = 'meio';
  onda.append(d);
});
const gotas = [...onda.children];

// ---------- artistas ----------
// [centro, topo, base] do corpo dentro de cada metade do vídeo (512x1120)
const GIRA = { enio: [.4766, 64, 1088], mosca: [.5059, 64, 1080], torres: [.4922, 136, 1076], prince: [.4941, 114, 1072], lipeh: [.4668, 56, 1064], lazzaro: [.5117, 134, 1076], nill: [.4951, 109, 1054], gi: [.4727, 62, 1087], ponce: [.5146, 29, 1051], enzo: [.4795, 61, 1085] };
const cartas = $('#cartas');
ARTISTAS.forEach(([id, nome, papel, r]) => {
  const d = document.createElement('div');
  d.className = 'carta'; d.dataset.id = id; d.style.setProperty('--r', r + 'deg');
  const cls = id === 'mosca' ? 'nome-c minus' : 'nome-c';
  const rotulo = nome.replace('0', '<span class="zero">0</span>'); // na Anton o zero parece a letra O
  const verso = GIRA[id] ? `<img class="boneco" src="d/${id}_sel.webp?v=19" alt="" loading="lazy">`
    : `<video class="cheio" src="m/${id}.mp4" poster="m/${id}.jpg" muted loop playsinline preload="none"></video>`;
  d.innerHTML = `<button type="button" aria-label="Virar o cartão de ${nome}">
    <span class="face frente"><img src="f/${id}.jpg" alt="${nome}" loading="lazy">
      <span class="${cls}">${rotulo}</span><span class="papel">${papel}</span><span class="vira">↻</span></span>
    <span class="face verso">${verso}<span class="${cls}">${rotulo}</span></span></button>`;
  d.firstChild.onclick = () => virar(d);
  cartas.append(d);
});

// um só canvas para o boneco em movimento: metade esquerda do vídeo é a cor, a direita é o recorte
const tela = document.createElement('canvas'); tela.className = 'boneco gira'; tela.width = 512; tela.height = 1120;
const gl = tela.getContext('webgl', { premultipliedAlpha: true });
let filme = null, aberta = null, espera = 0, visto = -1;
if (gl) {
  const sh = (t, src) => { const s = gl.createShader(t); gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 p;varying vec2 u;void main(){u=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}'));
  gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, 'precision mediump float;uniform sampler2D t;varying vec2 u;void main(){vec3 c=texture2D(t,vec2(u.x*.5,u.y)).rgb;float a=texture2D(t,vec2(u.x*.5+.5,u.y)).r;a=smoothstep(.06,.94,a);gl_FragColor=vec4(c*a,a);}'));
  gl.linkProgram(pr); gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
}
function fechar() {
  if (!aberta) return;
  clearTimeout(espera);
  aberta.classList.remove('virada', 'tem-gira'); aberta = null;
  filme?.pause(); filme = null; tela.remove();
}
function virar(d) {
  if (d === aberta) return fechar();
  fechar(); aberta = d; d.classList.add('virada');
  if (gl && GIRA[d.dataset.id]) espera = setTimeout(animar, mov.calmo ? 0 : 750, d); // primeiro o giro, depois o vídeo: sem travadinha
}
function animar(d) {
  const id = d.dataset.id;
  filme = document.createElement('video');
  filme.muted = filme.loop = filme.playsInline = true; filme.src = `d/${id}_gira.mp4?v=19`;
  // alinha o boneco em movimento com o parado (mesmos pés, mesma altura)
  const [cx, topo, base] = GIRA[id], [chao, corpo] = d.closest('.cracha') ? [15, 60] : [8, 76], alt = corpo * 1120 / (base - topo);
  tela.style.height = alt + '%';
  tela.style.bottom = `${chao - alt * (1120 - base) / 1120}%`;
  tela.style.transform = `translateX(${-cx * 100}%)`;
  d.querySelector('.verso').append(tela); visto = -1;
  const alto = Math.min(1120, Math.round(tela.clientHeight * Math.min(devicePixelRatio || 1, 3)));
  if (alto && tela.height !== alto) { tela.height = alto; tela.width = Math.round(alto * 512 / 1120); }
  gl.clear(gl.COLOR_BUFFER_BIT);
  filme.play().catch(() => {});
}
function desenhar() {
  if (!filme || filme.readyState < 2 || filme.currentTime === visto) return; // só quando o vídeo trouxe um quadro novo
  visto = filme.currentTime;
  gl.viewport(0, 0, tela.width, tela.height);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, filme);
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  aberta.classList.add('tem-gira');
}

// ---------- lançamentos: a cena 3D avisa qual capa está no centro ----------
const sec = $('#lancamentos'), qual = $('.qual'), fundo = $('.nome-fundo'), miudas = $('.miudas');
sec.style.setProperty('--n', LANCAMENTOS.length);
miudas.innerHTML = LANCAMENTOS.map((l, i) => `<button type="button" aria-label="${l.nome}" data-vai="${i}"></button>`).join('');
let disco = -1;
// trecho de 24 segundos, só de música que já está nas plataformas
const som = new Audio(), botaoTrecho = $('#trecho'), anel = $('#trecho .anda');
som.preload = 'none';
const rotuloTrecho = () => {
  const l = LANCAMENTOS[disco] || {};
  botaoTrecho.classList.toggle('toca', !!window.tocando);
  botaoTrecho.querySelector('span').textContent = window.tocando ? 'Pausar' : l.faixa ? l.faixa : 'Ouvir trecho';
  botaoTrecho.setAttribute('aria-label', `${window.tocando ? 'Pausar' : 'Ouvir'} um trecho de ${l.faixa || l.nome}`);
};
const paraTrecho = () => { som.pause(); window.tocando = false; anel.style.strokeDashoffset = 1; };
window.tocaTrecho = () => {
  const l = LANCAMENTOS[disco]; if (!l?.trecho) return;
  if (window.tocando) { paraTrecho(); return rotuloTrecho(); }
  const url = `a/${l.trecho}.mp3`;
  if (!som.src.endsWith(url)) som.src = url;
  som.currentTime = 0; window.tocando = true; rotuloTrecho();
  som.play().catch(e => { if (e.name !== 'AbortError') { paraTrecho(); rotuloTrecho(); } });
};
botaoTrecho.onclick = () => window.tocaTrecho();
som.ontimeupdate = () => { if (window.tocando && som.duration) anel.style.strokeDashoffset = 1 - som.currentTime / som.duration; };
som.onended = () => { paraTrecho(); rotuloTrecho(); };
new IntersectionObserver(es => { if (!es[0].isIntersecting && window.tocando) { paraTrecho(); rotuloTrecho(); } }).observe(sec);
document.addEventListener('visibilitychange', () => { if (document.hidden && window.tocando) { paraTrecho(); rotuloTrecho(); } });
window.discoAtual = () => disco;
window.irDisco = i => {
  i = lim(i, 0, LANCAMENTOS.length - 1);
  const topo = sec.getBoundingClientRect().top + scrollY, curso = sec.offsetHeight - innerHeight;
  scrollTo({ top: topo + curso * i / (LANCAMENTOS.length - 1), behavior: mov.calmo ? 'auto' : 'smooth' });
};
window.mudaDisco = (i, exato) => {
  fundo.style.translate = `${(i - exato) * 40}vw 0`;
  if (i === disco) return;
  disco = i;
  const l = LANCAMENTOS[i];
  qual.querySelector('h3').textContent = l.nome;
  qual.querySelector('p').textContent = `${l.artista} · ${l.tipo}`;
  qual.querySelector('a').href = l.link;
  fundo.textContent = l.artista;
  paraTrecho(); botaoTrecho.hidden = !l.trecho; rotuloTrecho();
  sec.style.setProperty('--cor', l.cor);
  [...miudas.children].forEach((b, k) => b.classList.toggle('on', k === i));
  if (!mov.calmo) qual.animate([{ opacity: 0, transform: 'translateY(26px)' }, { opacity: 1, transform: 'none' }], { duration: 480, easing: 'cubic-bezier(.2,.8,.2,1)' });
};
window.mudaDisco(0, 0);
$$('[data-anda]').forEach(b => b.onclick = () => window.irDisco(disco + +b.dataset.anda));
miudas.onclick = e => { if (e.target.dataset.vai) window.irDisco(+e.target.dataset.vai); };

// ---------- menu do celular ----------
const menu = $('#menu');
$('#abre-menu').onclick = () => menu.showModal();
menu.onclick = e => { if (e.target === menu || e.target.closest('.fecha')) return menu.close(); const a = e.target.closest('.links a'); if (a) { e.preventDefault(); menu.close(); $(a.getAttribute('href')).scrollIntoView(); } };
addEventListener('resize', () => { if (menu.open && innerWidth > 1120) menu.close(); });

// ---------- quem somos: as datas passam para o lado ----------
const linha = $('#linha'), conto = $('.conto'), datas = $('.datas'), monte = $('.fotos'), setas = $$('[data-ano]');
$('.data').innerHTML = [...HISTORIA[0].data].map(c => c === '.' ? '<i class="ponto">.</i>' : `<i class="rola"><b>${[...'0123456789'].map(n => `<u>${n}</u>`).join('')}</b></i>`).join('');
const rolos = $$('.data .rola b');
// cada data vira um mural; as proporções vêm dos dados, então nenhuma foto aparece cortada
const soma = l => l.reduce((t, p) => t + p[1], 0), razao = m => 1 / m.reduce((t, l) => t + 1 / soma(l), 0);
const larga = l => l.length === 2 && l[0][1] > 1 && l[1][1] < 1;
const peca = ([arq, ar], k) => `<div class="peca" style="--ar:${ar};--n:${k}">${arq.endsWith('.mp4')
  ? `<video src="${arq}" poster="${arq.replace('.mp4', '.jpg')}" muted loop playsinline preload="none"></video>` : `<img src="${arq}" alt="" loading="lazy" draggable="false">`}</div>`;
monte.innerHTML = HISTORIA.map(h => {
  if (h.capa) return `<div class="mural disco"><div class="bloco"><div class="vinil"><i style="background-image:url(${h.capa})"></i></div><div class="peca" style="--ar:1;--n:0"><img src="${h.capa}" alt="" loading="lazy" draggable="false"></div></div></div>`;
  const cel = h.mural.map(l => l.length > 2 ? l.slice(0, 2) : larga(l) ? l.slice(0, 1) : l); let k = 0; // no celular, três vídeos em pé viram dois, maiores
  return `<div class="mural"><div class="bloco" style="--R:${razao(h.mural).toFixed(4)};--Rc:${razao(cel).toFixed(4)}">${h.mural.map(l => `<div class="fila${larga(l) ? ' larga' : ''}">${l.map(p => peca(p, k++)).join('')}</div>`).join('')}</div></div>`;
}).join('');
const luz = $('#linha .luz');
luz.innerHTML = HISTORIA.map(h => `<i style="background-image:url(h/b_${h.fundo}.jpg)"></i>`).join('');
datas.innerHTML = HISTORIA.map((h, i) => `<button type="button" data-i="${i}" aria-label="${h.data}, ${h.nome}">${h.data}</button>`).join('');
const murais = [...monte.children]; let parada = -1, linhaVista = false;
const tocaMural = () => murais.forEach((m, k) => m.querySelectorAll('video').forEach(v => k === parada && linhaVista && !mov.calmo && v.offsetParent ? v.play().catch(() => {}) : v.pause()));
new IntersectionObserver(es => { linhaVista = es[0].isIntersecting; tocaMural(); }, { rootMargin: '20% 0px' }).observe(linha);
addEventListener('movimento', tocaMural); addEventListener('resize', tocaMural);
function vaiData(i, sentido = 0) {
  i = lim(i, 0, HISTORIA.length - 1);
  linha.style.setProperty('--x', '0px');
  if (i === parada) return;
  parada = i;
  const h = HISTORIA[i];
  [...h.data.replaceAll('.', '')].forEach((n, k) => rolos[k].style.transform = `translateY(${-n * 10}%)`);
  conto.children[0].textContent = h.nome; conto.children[1].textContent = h.texto; conto.children[2].textContent = h.credito || '';
  murais.forEach((m, k) => m.className = m.className.replace(/ (foi|agora|vem)$/, '') + (k < i ? ' foi' : k === i ? ' agora' : ' vem'));
  [...luz.children].forEach((l, k) => l.classList.toggle('on', k === i));
  // a próxima e a anterior já ficam carregadas
  [i - 1, i + 1].forEach(k => murais[k]?.querySelectorAll('img').forEach(f => f.loading = 'eager'));
  tocaMural();
  [...datas.children].forEach((b, k) => { b.classList.toggle('on', k === i); k === i ? b.setAttribute('aria-current', 'date') : b.removeAttribute('aria-current'); });
  const b = datas.children[i]; datas.scrollTo({ left: b.offsetLeft - (datas.clientWidth - b.offsetWidth) / 2, behavior: mov.calmo || !sentido ? 'auto' : 'smooth' });
  setas[0].disabled = !i; setas[1].disabled = i === HISTORIA.length - 1;
  if (sentido && !mov.calmo) conto.animate([{ opacity: 0, transform: `translateX(${sentido * 50}px)` }, { opacity: 1, transform: 'none' }], { duration: 450, easing: 'cubic-bezier(.2,.8,.2,1)' });
}
vaiData(0);
setas.forEach(b => b.onclick = () => vaiData(parada + +b.dataset.ano, +b.dataset.ano));
datas.onclick = e => { const b = e.target.closest('[data-i]'); if (b) vaiData(+b.dataset.i, Math.sign(b.dataset.i - parada) || 1); };
linha.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); vaiData(parada + d, d); } });
{ // arrastar para o lado, com o dedo ou com o mouse
  const area = linha.querySelector('.miolo'); let x0 = null, dx = 0;
  area.addEventListener('pointerdown', e => { if (e.button) return; x0 = e.clientX; dx = 0; linha.classList.add('puxa'); area.setPointerCapture(e.pointerId); });
  area.addEventListener('pointermove', e => { if (x0 !== null) { dx = e.clientX - x0; linha.style.setProperty('--x', `${dx * .6}px`); } });
  const solta = e => {
    if (x0 === null) return;
    x0 = null; linha.classList.remove('puxa');
    const d = e.type === 'pointerup' && Math.abs(dx) > 45 ? -Math.sign(dx) : 0;
    d ? vaiData(parada + d, d) : linha.style.setProperty('--x', '0px');
  };
  area.addEventListener('pointerup', solta); area.addEventListener('pointercancel', solta);
}

// ---------- equipe: credenciais que balançam e viram ----------
const turma = $('.turma');
EQUIPE.forEach(([id, nome, faz, insta, foto, tam], i) => {
  const d = document.createElement('div'), n = nome.replace('0', '<span class="zero">0</span>'), cls = nome === 'm0sca' ? 'minus' : '';
  d.className = 'gancho'; d.style.setProperty('--desce', [0, 34, 10, 40, 18][i] + 'px');
  d.innerHTML = `<div class="cred" data-balanca><img class="cordao" src="img/cordao_${i % 2 ? 'b' : 'a'}.webp" alt="" draggable="false" loading="lazy">
    <div class="cracha" data-id="${id}">
      <button type="button" aria-label="Virar a credencial de ${nome}, ${faz}">
        <span class="face frente"><span class="arte"><i class="foco"></i><i class="metal"></i>
            <img class="gente" src="${foto}" alt="" loading="lazy" draggable="false"><i class="sombra"></i>
            <img class="marca-c" src="img/logo.svg" alt=""><em class="tarja">Acesso total</em>
            <span class="quem"><b class="${cls}" style="--n:${tam}">${n}</b><span>${faz}</span></span></span></span>
        <span class="face verso"><span class="arte"><i class="foco"></i><i class="metal"></i><i class="chao"></i><b class="${cls}" style="--n:${tam}">${n}</b></span><img class="boneco" src="d/${id}_sel.webp?v=19" alt="" loading="lazy" draggable="false"></span>
      </button>
      <a class="insta" href="https://www.instagram.com/${insta}/" target="_blank" rel="noopener" aria-label="Instagram de ${nome}">@${insta} <span aria-hidden="true">↗</span></a>
    </div></div>`;
  const c = d.querySelector('.cracha'); let x0 = 0;
  c.addEventListener('pointerdown', e => x0 = e.clientX);
  c.firstElementChild.onclick = e => { if (!e.detail || Math.abs(e.clientX - x0) < 8) virar(c); };
  turma.append(d);
});

// celular: passar as credenciais com o dedo, pelas setas ou pelos pontos; o cordão balança junto
const tGanchos = [...turma.children], tSetas = $$('.corre button'), tPontos = $('.pontos');
tPontos.innerHTML = tGanchos.map(() => '<i></i>').join('');
let turmaX = 0, turmaVel = 0, tQuem = -1;
const vaiPara = i => { const g = tGanchos[lim(i, 0, tGanchos.length - 1)]; turma.scrollTo({ left: g.offsetLeft - (turma.clientWidth - g.offsetWidth) / 2, behavior: mov.calmo ? 'auto' : 'smooth' }); };
const marcaTurma = () => {
  turmaVel += turma.scrollLeft - turmaX; turmaX = turma.scrollLeft;
  const m = turmaX + turma.clientWidth / 2, i = tGanchos.reduce((a, g, k) => Math.abs(g.offsetLeft + g.offsetWidth / 2 - m) < Math.abs(tGanchos[a].offsetLeft + tGanchos[a].offsetWidth / 2 - m) ? k : a, 0);
  if (i === tQuem) return; tQuem = i;
  [...tPontos.children].forEach((p, k) => p.classList.toggle('on', k === i)); tSetas[0].disabled = !i; tSetas[1].disabled = i === tGanchos.length - 1;
};
turma.addEventListener('scroll', marcaTurma, { passive: true }); marcaTurma();
tSetas.forEach((b, i) => b.onclick = () => vaiPara(tQuem + (i ? 1 : -1)));

// ---------- vídeos da casa ----------
const rolo = $('.rolo');
VIDEOS.forEach(([id, nome, tipo, deitado]) => rolo.insertAdjacentHTML('beforeend',
  `<button type="button" class="cena ${deitado ? 'deitada' : ''}" data-abre="${id}" data-tipo="${tipo}" aria-label="Assistir: ${nome}">
    <video src="v/${id}_p.mp4" poster="v/${id}.jpg" muted loop playsinline preload="none"></video><span class="play"></span>
    <span class="leg"><b>${nome}</b>${tipo}</span></button>`));
let puxa = null, andou = 0;
rolo.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') { puxa = [e.clientX, rolo.scrollLeft]; } andou = 0; });
addEventListener('pointermove', e => { if (!puxa) return; andou = Math.abs(e.clientX - puxa[0]); rolo.scrollLeft = puxa[1] - (e.clientX - puxa[0]); });
addEventListener('pointerup', () => puxa = null);
rolo.addEventListener('dragstart', e => e.preventDefault());

// filtros, setas, trilho e o passeio lento quando ninguém está mexendo
const filtros = $('.filtros'), trilho = $('.trilho i'), cenas = [...rolo.children], fita = $('#fita');
let parado = 0, sentido = 1, resto = 0;
filtros.innerHTML = TIPOS.map(([t, n], i) => `<button type="button" data-filtra="${t}" aria-pressed="${!i}">${n} <sup>${t ? VIDEOS.filter(v => v[2] === t).length : VIDEOS.length}</sup></button>`).join('');
const marca = () => {
  const todo = rolo.scrollWidth, ve = rolo.clientWidth;
  trilho.style.width = Math.min(1, ve / todo) * 100 + '%'; trilho.style.left = rolo.scrollLeft / todo * 100 + '%';
  $('.passa').classList.toggle('some', todo <= ve + 4);
};
filtros.onclick = e => {
  const b = e.target.closest('[data-filtra]'); if (!b) return;
  [...filtros.children].forEach(x => x.setAttribute('aria-pressed', x === b));
  let n = 0;
  cenas.forEach(c => {
    c.hidden = !!b.dataset.filtra && c.dataset.tipo !== b.dataset.filtra;
    if (c.hidden || mov.calmo) return;
    c.animate([{ opacity: 0, transform: 'translateX(90px) rotateY(-32deg)' }, { opacity: 1, transform: 'none' }], { duration: 620, delay: n++ * 55, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' });
  });
  rolo.scrollLeft = 0; marca();
};
rolo.addEventListener('scroll', marca, { passive: true }); addEventListener('resize', marca); marca();
$$('[data-rola]').forEach(b => b.onclick = () => { parado = 1e9; rolo.scrollBy({ left: b.dataset.rola * rolo.clientWidth * .7, behavior: mov.calmo ? 'auto' : 'smooth' }); });
['pointerenter', 'pointerdown', 'focusin', 'wheel', 'touchstart'].forEach(t => rolo.addEventListener(t, () => parado = 1e9, { passive: true }));
rolo.addEventListener('pointerleave', () => parado = performance.now() + 1500);
const passeia = (agora, dt) => {
  if (mov.calmo || agora < parado || !matchMedia('(hover:hover)').matches) return;
  const r = fita.getBoundingClientRect(); if (r.top > innerHeight || r.bottom < 0) return;
  resto += 26 * dt * sentido; const px = Math.trunc(resto); if (!px) return;
  resto -= px; const antes = rolo.scrollLeft; rolo.scrollLeft += px;
  if (rolo.scrollLeft === antes) sentido *= -1;
};

const cinema = $('#cinema'), tv = cinema.querySelector('video');
$$('[data-abre]').forEach(b => b.addEventListener('click', () => {
  if (andou > 8) return;
  tv.src = `v/${b.dataset.abre}.mp4`; cinema.showModal(); tv.play().catch(() => {});
}));
cinema.addEventListener('close', () => { tv.pause(); tv.removeAttribute('src'); tv.load(); });
cinema.addEventListener('click', e => { if (e.target !== tv) cinema.close(); });

// ---------- vídeos só tocam quando aparecem ----------
const toca = new IntersectionObserver(es => es.forEach(e => {
  e.isIntersecting && !mov.calmo ? e.target.play().catch(() => {}) : e.target.pause();
}), { rootMargin: '80px' });
const olha = () => $$('video[preload="none"]:not(.fora)').forEach(v => { toca.unobserve(v); toca.observe(v); });
olha(); addEventListener('movimento', olha);
const entra = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); entra.unobserve(e.target); } }), { threshold: .25 });
$$('.carta,.tit,.pacote,.tocar').forEach(c => entra.observe(c));
new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { cenas.forEach((c, i) => { c.style.transitionDelay = Math.min(i, 6) * 70 + 'ms'; c.classList.add('in'); }); o.disconnect(); } }, { threshold: .08 }).observe(rolo);

// ---------- cartões que inclinam com o mouse ----------
$$('[data-inclina]').forEach(c => {
  c.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    const r = c.getBoundingClientRect();
    c.style.setProperty('--ry', ((e.clientX - r.left) / r.width - .5) * 14 + 'deg');
    c.style.setProperty('--rx', (.5 - (e.clientY - r.top) / r.height) * 10 + 'deg');
  });
  c.addEventListener('pointerleave', () => { c.style.removeProperty('--rx'); c.style.removeProperty('--ry'); });
});

// ---------- credenciais penduradas: balançam de verdade ----------
const cred = $$('[data-balanca]').map((el, i) => {
  const o = { el, i, leve: el.closest('.gancho') ? .3 : 1, a: el.closest('.gancho') ? 3 : i % 2 ? -7 : 7, v: 0, g: 0, gv: 0, b: 0, bv: 0 };
  let x = null;
  el.addEventListener('pointerdown', e => x = e.clientX);
  el.addEventListener('pointermove', e => {
    if (x !== null && e.pointerType === 'mouse') { o.v += (e.clientX - x) * -.35; x = e.clientX; }
    else if (e.pointerType === 'mouse') { o.v += e.movementX * -.05; o.gv += e.movementX * .5; }
  });
  addEventListener('pointerup', () => x = null); addEventListener('pointercancel', () => x = null);
  return o;
});

// ---------- frase que acende ----------
const frase = $('[data-acende]');
frase.innerHTML = frase.textContent.trim().split(' ').map(p => `<span>${p}</span>`).join(' ');
const palavras = [...frase.children];

// ---------- dentro da casa: o filme passa dentro das letras ----------
// tudo desenhado num canvas só: no iPhone, vídeo debaixo de efeito de mistura congela no primeiro quadro
const jan = $('#janela'), jc = jan.getContext('2d'), furo = document.createElement('canvas'), fc = furo.getContext('2d');
const casaFilme = document.createElement('video'), casaFoto = new Image();
casaFilme.muted = casaFilme.loop = casaFilme.playsInline = true; casaFilme.preload = 'none';
casaFilme.setAttribute('muted', ''); casaFilme.setAttribute('playsinline', ''); casaFilme.className = 'fora';
let emPe = null, casaToca = false, casaTravou = false;
const casaTrocou = () => {
  const v = innerHeight > innerWidth; if (v === emPe) return;
  emPe = v; casaFoto.src = `v/casa${v ? '_v' : ''}.jpg?v=6`; casaFilme.src = `v/casa${v ? '_v' : ''}.mp4?v=8`;
  if (casaToca) tocaCasa();
};
const tocaCasa = () => { casaToca = true; casaFilme.play().then(() => casaTravou = false, () => { if (!casaToca) return; casaTravou = true; if (casaFilme.preload !== 'auto') { casaFilme.preload = 'auto'; if (!casaFilme.readyState) casaFilme.load(); } }); };
document.body.append(casaFilme); casaTrocou(); addEventListener('resize', casaTrocou);
new IntersectionObserver(es => { es[0].isIntersecting && !mov.calmo ? tocaCasa() : (casaToca = false, casaFilme.pause()); }, { rootMargin: '60% 0px' }).observe($('#casa'));
addEventListener('movimento', () => mov.calmo ? casaFilme.pause() : tocaCasa());
document.fonts.load('80px Anton', 'DENTRO DA CASA');
function janela(p) {
  const L = innerWidth, A = jan.clientHeight, d = Math.min(devicePixelRatio || 1, L < 800 ? 1.5 : 1.25), W = Math.round(L * d), H = Math.round(A * d);
  if (jan.width !== W || jan.height !== H) { jan.width = furo.width = W; jan.height = furo.height = H; }
  // economia de bateria pode proibir o vídeo de tocar sozinho: aí ele anda junto com o dedo
  if (casaTravou && casaFilme.duration && !casaFilme.seeking) { const t = p * (casaFilme.duration - .1); if (Math.abs(t - casaFilme.currentTime) > .04) casaFilme.currentTime = t; }
  const f = casaFilme.readyState >= 2 ? casaFilme : casaFoto, fw = f.videoWidth || f.naturalWidth, fh = f.videoHeight || f.naturalHeight;
  jc.globalAlpha = 1; jc.globalCompositeOperation = 'source-over';
  const e = fw ? Math.max(W / fw, H / fh) : 1, poe = () => jc.drawImage(f, (W - fw * e) / 2, (H - fh * e) / 2, fw * e, fh * e);
  if (fw) poe();
  else { jc.fillStyle = '#a8674a'; jc.fillRect(0, 0, W, H); }
  const c = 1 - lim((p - .28) / .3);   // luz para as letras lerem bem até em cena escura
  if (c > 0) { jc.globalCompositeOperation = 'screen'; jc.globalAlpha = c; if (fw) poe(); jc.globalAlpha = c * .3; jc.fillStyle = '#b0705a'; jc.fillRect(0, 0, W, H); }
  const m = 1 - lim((p - .32) / .28);
  if (m > 0) {
    const z = lim((p - .08) / .5), t = (L < 800 ? L * .31 : Math.min(L * .23, A * .45)) * d * (1 + z * z * 1.6);
    fc.globalCompositeOperation = 'source-over'; fc.fillStyle = '#000'; fc.fillRect(0, 0, W, H);
    fc.globalCompositeOperation = 'destination-out'; fc.font = `${t}px Anton, Impact, sans-serif`; fc.textAlign = 'center'; fc.textBaseline = 'alphabetic';
    fc.fillText('DENTRO', W / 2, H / 2 - t * .04); fc.fillText('DA CASA', W / 2, H / 2 + t * .9);
    jc.globalCompositeOperation = 'source-over'; jc.globalAlpha = m; jc.drawImage(furo, 0, 0);
  }
}
// se o aparelho segurou algum vídeo, o primeiro toque na tela libera
const solta = () => {
  if (mov.calmo) return;
  if (casaToca && casaFilme.paused) tocaCasa();
  $$('video[preload="none"]').forEach(v => { const r = v.getBoundingClientRect(); if (v.paused && v !== casaFilme && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth) v.play().catch(() => {}); });
};
['touchend', 'click'].forEach(t => addEventListener(t, solta, { passive: true }));

// ---------- rolagem ----------
const barra = $('header'), serv = $('#servicos'), paineis = $$('.painel'), conta = [...$('.conta').children];
let marcaX = 0;
const medeMarca = () => { const m = $('.marca img').getBoundingClientRect(); marcaX = (m.left + m.right) / 2; }; medeMarca(); addEventListener('resize', medeMarca);
conta.forEach((b, i) => b.onclick = () => {   // tocar no nome leva direto ao serviço
  const topo = serv.getBoundingClientRect().top + scrollY, curso = serv.offsetHeight - innerHeight;
  scrollTo({ top: topo + curso * (i ? i + .4 : .15) / paineis.length, behavior: mov.calmo ? 'auto' : 'smooth' });
});
const casa = $('#casa'), fala = $('.fala');
let ultimo = 0, rolAntes = scrollY;
function quadro(agora) {
  const h = innerHeight, dt = Math.min(.04, (agora - ultimo) / 1000), rol = scrollY - rolAntes;
  ultimo = agora; rolAntes = scrollY; passeia(agora, dt);
  barra.classList.toggle('solido', scrollY > h * .6);
  let claro = false;   // sobre painel claro o logo fica preto

  let r = frase.getBoundingClientRect();
  if (r.top < h * 1.2 && r.bottom > -h) {
    const k = (h * .85 - r.top) / (r.height + h * .3);
    palavras.forEach((p, i) => p.classList.toggle('on', i / palavras.length < k));
    const amp = Math.min(70, innerWidth * .06);
    gotas.forEach((g, i) => { const f = i * .62 + r.top * .004 + (mov.calmo ? 0 : agora * .0006); g.style.transform = `translateY(${Math.sin(f) * amp}px) rotate(${Math.cos(f) * 7}deg)`; });
  }

  // serviços: cada painel entra por cima do anterior, da direita para a esquerda
  r = serv.getBoundingClientRect();
  if (r.top < h && r.bottom > 0) {
    const p = lim(-r.top / (r.height - h)) * paineis.length;
    let atual = 0;
    paineis.forEach((el, i) => {
      const cru = i ? lim((p - i + .42) / .62) : 1, e = cru * cru * (3 - 2 * cru), dentro = p - i;
      el.style.clipPath = e >= 1 ? 'none' : `inset(0 0 0 ${(1 - e) * 100}%)`;
      el.style.visibility = e <= 0 ? 'hidden' : 'visible';
      el.style.setProperty('--e', 1 - e); el.style.setProperty('--d', dentro.toFixed(3));
      if (e > .5) atual = i;
      if (r.top < 40 && r.bottom > 40 && (1 - e) * innerWidth < marcaX) claro = i !== 2;
    });
    conta.forEach((c, i) => { c.classList.toggle('on', i === atual); c.setAttribute('aria-pressed', i === atual); });
    serv.dataset.p = atual;
  }

  barra.classList.toggle('sobre-claro', claro);

  // casa: o título é a janela, depois o vídeo toma a tela
  r = casa.getBoundingClientRect();
  if (r.top < h && r.bottom > 0) {
    const p = lim(-r.top / (r.height - h));
    janela(p);
    fala.style.opacity = lim((p - .6) / .15);
    fala.style.transform = `translateY(${(1 - lim((p - .6) / .2)) * 40}px)`;
  }

  const vt = lim(turmaVel, -50, 50); turmaVel = 0;
  if (!mov.calmo) for (const o of cred) {
    r = o.el.parentNode.getBoundingClientRect(); if (r.top > h || r.bottom < 0 || r.right < 0 || r.left > innerWidth) continue;
    o.v += (-o.a * 26 - o.v * 1.5) * dt + lim(rol, -60, 60) * o.leve * .05 + vt * .16;
    o.gv += (-o.g * 18 - o.gv * 1.7) * dt;
    o.bv += (-o.b * 60 - o.bv * 3.2 - o.v * 1.1) * dt; o.b = lim(o.b + o.bv * dt, -9, 9);   // o cartão atrasa um pouco em relação ao cordão
    o.a = lim(o.a + o.v * dt, -24 * o.leve, 24 * o.leve); o.g = lim(o.g + o.gv * dt, -32, 32);
    o.el.style.setProperty('--a', o.a.toFixed(2) + 'deg'); o.el.style.setProperty('--b', o.b.toFixed(2) + 'deg'); o.el.style.setProperty('--g', o.g.toFixed(2) + 'deg');
    o.el.style.setProperty('--p', lim((o.g + o.a * 2.2 + o.b * 1.6) / 22, -1, 1).toFixed(3));   // de -1 a 1: move o brilho e as camadas da credencial
  }
  desenhar();
  requestAnimationFrame(quadro);
}
requestAnimationFrame(quadro);

// ---------- a equipe nas letras do fim ----------
// x, y: ponto da imagem que encosta na letra (0 a 1). k: altura em relação à letra.
{
  const fim = $('#fim'), tit = $('#fim .tit'), galera = $('.nasletras'), botao = $('#fim .pilula');
  const CAP = .865; // altura da maiúscula da Anton em relação ao corpo
  const GENTE = [
    { id: 'zocks', w: 274, h: 640, k: 1.1, x: .5, y: .6 },
    { id: 'nill', w: 254, h: 640, k: 1.15, x: .459, y: .982 },
    { id: 'ponce', w: 195, h: 640, k: 1.2, x: .965, y: .985, chao: 1 },
    { id: 'higi', w: 210, h: 640, k: 1.2, x: .02, y: .985, chao: 1 },
    { id: 'mosca', w: 222, h: 640, k: 1.2, x: .05, y: .41, chao: 1 }
  ];
  // a cena: um vídeo só, em cima as cores e embaixo o recorte. Cada peça: x, y, largura e altura no vídeo, ponto que encosta na letra, pontos por "em"
  const CENA = { arq: 'd/equipe_letras.mp4?v=19', w: 1504, h: 838, p: {nill: [0, 0, 1200, 392, 41, 374, 293.33], zocks: [0, 392, 270, 446, 135, 262, 340], ponce: [270, 392, 340, 446, 318, 420, 340], higi: [610, 392, 365, 446, 48, 420, 340], mosca: [975, 392, 529, 446, 16, 184, 340]} };/*CENA*/
  for (const p of GENTE) {
    p.el = document.createElement('div'); p.el.className = 'bonequinho' + (p.chao ? ' chao' : '');
    p.el.innerHTML = `<img src="d/fim/${p.id}.webp" alt="" width="${p.w}" height="${p.h}">`;
    galera.append(p.el);
  }
  const palco = document.createElement('canvas'); palco.className = 'andando'; galera.append(palco);
  const g = CENA.w ? palco.getContext('webgl', { premultipliedAlpha: true, preserveDrawingBuffer: true }) : null;
  let filme = null, vez = 0, onde = {}, area = null, tocou = false, temQuadro = false;
  // posição dentro da seção, sem contar as animações das letras
  const lugar = e => { let x = 0, y = 0, n = e; while (n && n !== fim) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; } return { x, y, w: e.offsetWidth, h: e.offsetHeight }; };
  const poe = () => {
    const L = $$('#fim .tit i').map(lugar), em = parseFloat(getComputedStyle(tit).fontSize), b = lugar(botao);
    if (L.length < 18) return;
    const base = l => l.y + l.h / 2 + em * CAP / 2, topo = l => base(l) - em * CAP;
    const P = {
      zocks: [L[2].x, topo(L[1])],
      nill: [L[6].x + em * .3725, topo(L[6])],   // um pé em cada perna do M, com o vão no meio
      ponce: [L[13].x + em * .02, base(L[13])],
      higi: [L[17].x + L[17].w - em * .07, base(L[17])],
      mosca: [b.x + b.w - b.h * .3, b.y]
    };
    for (const p of GENTE) {
      const h = em * p.k, w = h * p.w / p.h, [x, y] = P[p.id];
      p.el.style.cssText = `width:${w}px;height:${h}px;transform:translate(${x - w * p.x}px,${y - h * p.y}px)`;
    }
    if (!g) return;
    onde = { ...P, nill: [L[0].x, topo(L[0])], em };   // no vídeo, o Nill é medido a partir do começo do A
    const y0 = Math.max(0, topo(L[0]) - em * 1.6), y1 = Math.min(fim.offsetHeight, b.y + em * 1.1), dpr = Math.min(devicePixelRatio || 1, 2.5);
    area = { y: y0, w: fim.offsetWidth, h: y1 - y0 };
    const cw = Math.round(area.w * dpr), ch = Math.round(area.h * dpr);
    palco.style.cssText = `top:${y0}px;width:${area.w}px;height:${area.h}px`;
    if (palco.width !== cw || palco.height !== ch) { palco.width = cw; palco.height = ch; }
    desenha();
  };
  let pr, uOnde, uPeca;
  if (g) {
    const sh = (t, src) => { const s = g.createShader(t); g.shaderSource(s, src); g.compileShader(s); return s; };
    pr = g.createProgram();
    g.attachShader(pr, sh(g.VERTEX_SHADER, 'attribute vec2 p;uniform vec4 onde,peca;varying vec2 u;void main(){u=peca.xy+p*peca.zw;vec2 q=onde.xy+p*onde.zw;gl_Position=vec4(q.x*2.-1.,1.-q.y*2.,0.,1.);}'));
    g.attachShader(pr, sh(g.FRAGMENT_SHADER, 'precision highp float;uniform sampler2D t;varying vec2 u;void main(){vec3 c=texture2D(t,vec2(u.x,u.y*.5)).rgb;float a=smoothstep(.08,.92,texture2D(t,vec2(u.x,u.y*.5+.5)).r);gl_FragColor=vec4(c*a,a);}'));
    g.linkProgram(pr); g.useProgram(pr); uOnde = g.getUniformLocation(pr, 'onde'); uPeca = g.getUniformLocation(pr, 'peca');
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), g.STATIC_DRAW);
    g.enableVertexAttribArray(0); g.vertexAttribPointer(g.getAttribLocation(pr, 'p'), 2, g.FLOAT, false, 0, 0);
    g.bindTexture(g.TEXTURE_2D, g.createTexture());
    for (const [k, v] of [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, g.LINEAR]]) g.texParameteri(g.TEXTURE_2D, k, v);
    g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA);
  }
  const sobe = f => { g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, f); temQuadro = true; desenha(); };
  function desenha() {
    if (!g || !area) return;
    g.viewport(0, 0, palco.width, palco.height); g.clear(g.COLOR_BUFFER_BIT);
    if (!temQuadro) return;
    for (const id in CENA.p) {
      const [x, y, w, h, ax, ay, em] = CENA.p[id], e = onde.em / em, [px, py] = onde[id];
      g.uniform4f(uPeca, (x + .5) / CENA.w, (y + .5) / CENA.h, (w - 1) / CENA.w, (h - 1) / CENA.h);
      g.uniform4f(uOnde, (px - ax * e) / area.w, (py - area.y - ay * e) / area.h, w * e / area.w, h * e / area.h);
      g.drawArrays(g.TRIANGLE_STRIP, 0, 4);
    }
  }
  const espera = ms => new Promise(r => setTimeout(r, ms)), quadro = () => new Promise(requestAnimationFrame);
  const para = () => { vez++; filme?.pause(); temQuadro = false; };
  const foto = () => { para(); galera.className = 'nasletras'; };   // sem movimento: todo mundo já na pose
  const acabou = () => galera.classList.add('parou');
  // baixa tudo antes de a pessoa chegar, para a cena começar na hora
  let pronto = null;
  const carrega = () => pronto ||= (async () => {
    const pega = u => fetch(u).then(r => r.ok ? r : Promise.reject());
    const [bytes, mapa] = await Promise.all([pega(CENA.arq).then(r => r.arrayBuffer()).catch(() => null), pega(CENA.arq.replace('.mp4', '.json')).then(r => r.json()).catch(() => null)]);
    filme = document.createElement('video'); filme.muted = filme.playsInline = true; filme.preload = 'auto'; filme.className = 'fora';
    filme.setAttribute('muted', ''); filme.setAttribute('playsinline', '');
    filme.onerror = () => { if (filme.src.startsWith('blob:')) filme.src = CENA.arq; };
    filme.src = bytes ? URL.createObjectURL(new Blob([bytes], { type: 'video/mp4' })) : CENA.arq;
    document.body.append(filme);
    if (!bytes) pronto = null;
    return { bytes, mapa };
  })();
  // 1º jeito: o vídeo toca normalmente
  const peloVideo = async n => {
    try {
      filme.currentTime = 0;
      await Promise.race([filme.play(), espera(1500).then(() => Promise.reject())]);
      for (let i = 0; filme.currentTime < .02; i++) { if (i > 24) throw 0; await espera(50); }
    } catch { if (n === vez) filme.pause(); return false; }
    (async () => {
      let visto = -1;
      while (n === vez) {
        if (filme.currentTime !== visto) { visto = filme.currentTime; sobe(filme); }
        if (filme.ended) return acabou();
        if (filme.paused) { const de = filme.currentTime; return await porQuadros(n, de) || await pelaAgulha(n, de) || (n === vez && foto()); }
        await quadro();
      }
    })();
    return true;
  };
  // 2º jeito: o celular proibiu o vídeo de tocar sozinho (bateria fraca, por exemplo). O site abre os quadros por conta própria
  const porQuadros = async (n, de = 0) => {
    const { bytes, mapa } = await carrega();
    if (!bytes || !mapa || !window.VideoDecoder) return false;
    const fila = [], N = mapa.t.length, fim = (N - 1) / mapa.fps; let dec = null, erro = false, i = 0, pos = mapa.pos, vazou = false, t = de, antes = 0, mostrou = false;
    try {
      const desc = Uint8Array.from(atob(mapa.desc), c => c.charCodeAt(0));
      dec = new VideoDecoder({ output: f => fila.push(f), error: () => { erro = true; } });
      dec.configure({ codec: mapa.codec, codedWidth: mapa.w, codedHeight: mapa.h, description: desc });
      const limite = performance.now() + 2500;
      while (n === vez) {
        const agora = performance.now();
        if (erro || (!mostrou && agora > limite)) throw 0;
        while (i < N && dec.decodeQueueSize < 4 && fila.length < 5) {
          dec.decode(new EncodedVideoChunk({ type: mapa.k.includes(i) ? 'key' : 'delta', timestamp: Math.round(i * 1e6 / mapa.fps), data: new Uint8Array(bytes, pos, mapa.t[i]) }));
          pos += mapa.t[i++];
        }
        if (i === N && !vazou) { vazou = true; dec.flush().catch(() => {}); }
        if (mostrou && fila.length) t += Math.min((agora - antes) / 1000, .1);
        antes = agora;
        let f = null;
        while (fila.length && fila[0].timestamp / 1e6 <= t + .004) { f?.close(); f = fila.shift(); }
        if (f) {
          const s = f.timestamp / 1e6;
          if (s >= de - .04) { try { sobe(f); } finally { f.close(); } mostrou = true; } else f.close();
          if (s >= fim - .01) { acabou(); return true; }
        }
        await quadro();
      }
      return true;
    } catch { return false; } finally { fila.forEach(f => f.close()); try { dec?.close(); } catch {} }
  };
  // 3º jeito: puxa o vídeo quadro a quadro, sem dar play
  const pelaAgulha = async (n, de = 0) => {
    filme.load();
    for (let i = 0; filme.readyState < 2; i++) { if (i > 50 || n !== vez) return n !== vez; await espera(50); }
    let t = de, antes = performance.now(), parado = 0;
    while (n === vez) {
      const agora = performance.now(), dt = Math.min((agora - antes) / 1000, .1); antes = agora;
      if (filme.seeking) { t += dt; if ((parado += dt) > 2) return false; }
      else { parado = 0; sobe(filme); if (filme.currentTime >= filme.duration - .06) { acabou(); return true; } t += dt; filme.currentTime = Math.min(t, filme.duration - .03); }
      await quadro();
    }
    return true;
  };
  const cena = async toque => {
    if (!g || (mov.calmo && !toque)) return foto();
    para(); const n = vez; tocou = true; desenha(); galera.className = 'nasletras anda';
    if (!filme) await carrega();
    if (n !== vez) return;
    for (const jeito of [peloVideo, porQuadros, pelaAgulha]) { if (await jeito(n).catch(() => false) || n !== vez) return; }
    foto();
  };
  if (g) {
    if (!mov.calmo) galera.classList.add('anda');
    new IntersectionObserver(([e]) => { if (e.isIntersecting && !mov.calmo) carrega(); }, { rootMargin: '250% 0px' }).observe(tit);
    new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) { tocou = false; if (!mov.calmo) { para(); desenha(); galera.className = 'nasletras anda'; } }
      else if (e.intersectionRatio > .5 && !tocou && !mov.calmo) { tocou = true; setTimeout(() => tocou && cena(), 350); }
    }, { threshold: [0, .55] }).observe(tit);
    tit.addEventListener('click', () => cena(true));
    addEventListener('movimento', () => { tocou = false; mov.calmo ? foto() : cena(); });
  }
  poe(); document.fonts?.ready.then(poe); addEventListener('resize', poe); new ResizeObserver(poe).observe(tit);
}
