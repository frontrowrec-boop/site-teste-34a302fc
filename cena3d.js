// As duas cenas 3D do site: o microfone da abertura e a estante de lançamentos.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { LANCAMENTOS, mov } from './dados.js?v=14';

const PI = Math.PI, V = (x, y) => new THREE.Vector2(x, y);
const lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const suave = t => 1 - Math.pow(1 - lim(t), 4);
const mouse = { x: 0, y: 0 };
addEventListener('pointermove', e => { mouse.x = e.clientX / innerWidth * 2 - 1; mouse.y = e.clientY / innerHeight * 2 - 1; }, { passive: true });

function novoRender(canvas) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  r.setPixelRatio(Math.min(devicePixelRatio, innerWidth < 800 ? 1.75 : 2));
  r.toneMapping = THREE.ACESFilmicToneMapping;
  return r;
}

// estúdio de luz: painéis claros refletindo no metal
function luzes(render) {
  const s = new THREE.Scene();
  s.background = new THREE.Color(0x070504);
  const painel = (cor, f, w, h, x, y, z) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(cor).multiplyScalar(f), side: 2 }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m);
  };
  painel(0xfff1e2, 9, 2.2, 7, -6, 1.5, 3);
  painel(0xffe9d6, 3.5, 5, 2, 0, 7, 2);
  painel(0xff8a52, 6, 1.4, 6, 6, 0, -2.5);
  painel(0xffd9c0, 5, .6, 6, 5, 1, 4);
  painel(0x6b3a25, 2, 9, 3, 0, -6, 0);
  const p = new THREE.PMREMGenerator(render), t = p.fromScene(s, .025).texture;
  p.dispose();
  return t;
}

// só desenha enquanto a cena está na tela
function laco(alvo, passo) {
  let vivo = false;
  const rodar = t => { if (!vivo) return; passo(t); requestAnimationFrame(rodar); };
  new IntersectionObserver(([e]) => { const v = e.isIntersecting; if (v && !vivo) { vivo = true; requestAnimationFrame(rodar); } vivo = v; }).observe(alvo);
}

// ================= microfone =================
function microfone() {
  const g = new THREE.Group();
  const preto = new THREE.MeshPhysicalMaterial({ color: 0x15110f, metalness: .55, roughness: .38, clearcoat: .7, clearcoatRoughness: .25 });
  const fosco = new THREE.MeshStandardMaterial({ color: 0x0d0b0a, metalness: .3, roughness: .6 });
  const metal = new THREE.MeshStandardMaterial({ color: 0xd8c8b8, metalness: 1, roughness: .2 });
  const arame = new THREE.MeshStandardMaterial({ color: 0xbfae9e, metalness: 1, roughness: .3 });
  const laranja = new THREE.MeshStandardMaterial({ color: 0xff4300, metalness: .35, roughness: .32 });
  const elastico = new THREE.MeshStandardMaterial({ color: 0x8a4a2e, roughness: .85 });
  const ouro = new THREE.MeshStandardMaterial({ color: 0xd98a4a, metalness: 1, roughness: .28 });
  const add = (geo, m, x = 0, y = 0, z = 0, pai = g) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); pai.add(o); return o; };
  const anel = (r, t, m, y) => { const o = add(new THREE.TorusGeometry(r, t, 20, 96), m, 0, y); o.rotation.x = PI / 2; return o; };

  // corpo torneado
  add(new THREE.LatheGeometry([V(0, -2.3), V(.3, -2.3), V(.33, -2.26), V(.33, -2.06), V(.52, -1.96), V(.58, -1.9), V(.62, -1.8), V(.655, .1), V(.645, .15), V(0, .15)], 96), preto);
  anel(.632, .016, metal, -1.72); anel(.655, .02, laranja, -.02); anel(.665, .045, metal, .2);
  for (let i = 0; i < 5; i++) anel(.322, .012, metal, -2.1 - i * .035);

  // gaiola: arames cruzados de verdade
  const tubos = [], R = .66, y0 = .22, y1 = 1.02;
  for (let i = 0; i < 40; i++) for (const giro of [.62, -.62]) {
    const pts = [];
    for (let k = 0; k <= 16; k++) {
      const u = k / 16; let r = R, y;
      if (u < .55) y = y0 + (y1 - y0) * u / .55; else { const t = (u - .55) / .45 * PI / 2; r = R * Math.cos(t) + .02; y = y1 + .52 * Math.sin(t); }
      const a = i / 40 * PI * 2 + giro * u;
      pts.push(new THREE.Vector3(r * Math.cos(a), y, r * Math.sin(a)));
    }
    tubos.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 26, .0085, 4));
  }
  add(mergeGeometries(tubos), arame);
  anel(R + .008, .03, metal, y1);
  const arco = add(new THREE.TorusGeometry(1, .035, 14, 64, PI), metal, 0, y1); arco.scale.set(R + .012, .54, 1);
  // cápsula
  const caps = add(new THREE.CylinderGeometry(.36, .36, .16, 48), ouro, 0, .82); caps.rotation.x = PI / 2;
  for (const z of [-.09, .09]) { const c = add(new THREE.TorusGeometry(.34, .035, 12, 48), metal, 0, .82, z); c.rotation.z = 0; }
  add(new THREE.CylinderGeometry(.07, .1, .4, 24), fosco, 0, .34);

  // logo oficial colado no corpo
  new THREE.TextureLoader().load('img/frr.png', t => {
    t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    const prop = t.image.height / t.image.width, arcoL = 1.15, alt = arcoL * .655 * prop;
    const m = new THREE.MeshStandardMaterial({ map: t, transparent: true, metalness: .2, roughness: .4, polygonOffset: true, polygonOffsetFactor: -2 });
    for (const lado of [0, PI]) { const l = add(new THREE.CylinderGeometry(.657, .645, alt, 40, 1, true, -arcoL / 2, arcoL), m, 0, -.62); l.rotation.y = lado; }
  });
  add(new THREE.SphereGeometry(.03, 16, 16), new THREE.MeshBasicMaterial({ color: 0xff5a1f }), 0, -1.12, .645);

  // suspensão elástica
  const RA = 1.12;
  for (const y of [-.35, -1.5]) { anel(RA, .045, preto, y); anel(RA, .012, metal, y + .05); }
  for (let i = 0; i < 4; i++) {
    const a = i / 4 * PI * 2 + PI / 4;
    add(new THREE.CylinderGeometry(.035, .035, 1.15, 16), metal, RA * Math.cos(a), -.925, RA * Math.sin(a));
  }
  for (const y of [-.35, -1.5]) {
    const pts = [];
    for (let i = 0; i <= 16; i++) { const a = i / 16 * PI * 2, r = i % 2 ? .67 : RA; pts.push(new THREE.Vector3(r * Math.cos(a), y + (i % 2 ? (y > -1 ? -.12 : .12) : 0), r * Math.sin(a))); }
    const c = new THREE.CurvePath(); for (let i = 0; i < 16; i++) c.add(new THREE.LineCurve3(pts[i], pts[i + 1]));
    add(new THREE.TubeGeometry(c, 160, .026, 6), elastico);
  }
  // haste
  g.scale.setScalar(1.14);
  const garra = add(new THREE.BoxGeometry(.24, 1.3, .16), preto, 0, -.93, -RA - .07);
  const no = add(new THREE.CylinderGeometry(.16, .16, .42, 32), laranja, 0, -1.5, -RA - .2); no.rotation.z = PI / 2;
  add(new THREE.CylinderGeometry(.065, .065, 5, 24), metal, 0, -4, -RA - .2);
  garra.castShadow = false;
  return g;
}

function abertura() {
  const palco = document.querySelector('#topo'), canvas = document.querySelector('#palco3d');
  const render = novoRender(canvas), cena = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, .1, 60);
  cena.environment = luzes(render);
  const contra = new THREE.DirectionalLight(0xff6a30, 2.2); contra.position.set(4, 2, -4); cena.add(contra);
  const frente = new THREE.DirectionalLight(0xfff0e0, 1.1); frente.position.set(-3, 3, 5); cena.add(frente);

  const mundo = new THREE.Group(); cena.add(mundo);
  const mic = microfone(); mundo.add(mic);
  const orbita = new THREE.Group(); orbita.rotation.set(.2, 0, -.07); mundo.add(orbita);

  // um único vídeo com nove cenas; cada cartão mostra a sua
  const v = document.createElement('video');
  Object.assign(v, { muted: true, loop: true, playsInline: true, src: 'v/atlas.mp4', preload: 'auto' });
  v.setAttribute('playsinline', ''); v.className = 'fora'; document.body.append(v);
  const parado = new THREE.TextureLoader().load('v/atlas.jpg');
  const filme = new THREE.VideoTexture(v); filme.minFilter = THREE.LinearFilter; filme.generateMipmaps = false;
  const N = 9, RO = 4.25, L = 2.42, A = 1.78, abre = L / RO;
  const geo = new THREE.CylinderGeometry(RO, RO, A, 28, 1, true, -abre / 2, abre);
  const mapa = { value: parado }, cartoes = [];
  [0, 3, 1, 7, 2, 5, 8, 6, 4].forEach((cel, i) => {
    const m = new THREE.ShaderMaterial({
      side: 2, alphaToCoverage: true,
      uniforms: { mapa, cel: { value: V(cel % 3, 2 - Math.floor(cel / 3)) } },
      vertexShader: 'varying vec2 u;varying float z;void main(){u=uv;vec4 w=modelMatrix*vec4(position,1.);z=w.z;gl_Position=projectionMatrix*viewMatrix*w;}',
      fragmentShader: `uniform sampler2D mapa;uniform vec2 cel;varying vec2 u;varying float z;
        void main(){vec2 p=u;if(!gl_FrontFacing)p.x=1.-p.x;
        vec2 q=abs(p-.5)*vec2(${L.toFixed(2)},${A.toFixed(2)})-vec2(${(L / 2 - .16).toFixed(3)},${(A / 2 - .16).toFixed(3)});
        float d=length(max(q,0.))+min(max(q.x,q.y),0.)-.16,a=clamp(.5-d/fwidth(d),0.,1.);if(a<.02)discard;
        vec3 c=texture2D(mapa,(cel+mix(vec2(.008),vec2(.992),p))/3.).rgb;
        c*=mix(.34,1.,smoothstep(-4.4,2.2,z));gl_FragColor=vec4(c,a);}`,
    });
    const c = new THREE.Mesh(geo, m), eixo = new THREE.Group();
    eixo.rotation.y = i / N * PI * 2; eixo.add(c); orbita.add(eixo); cartoes.push(c);
  });
  // rastro de luz baixo, em tom de barro, acompanhando a órbita
  const tempo = { value: 0 }, forca = { value: 0 };
  [[RO * 1.07, 1.5, 0, 1], [RO * .8, .9, .5, -1]].forEach(([r, h, fase, sentido]) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 160, 1, true), new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: 2, blending: THREE.AdditiveBlending,
      uniforms: { t: tempo, f: forca, fase: { value: fase }, s: { value: sentido } },
      vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `uniform float t,f,fase,s;varying vec2 u;float h(float n){return fract(sin(n*91.7)*4375.5);}
        void main(){float a=fract(u.x*s+t*.05+fase),r=pow(a,3.2)*smoothstep(1.,.985,a);
        float k=u.y*46.,l=mix(h(floor(k)),h(floor(k)+1.),smoothstep(0.,1.,fract(k)));
        float b=smoothstep(0.,.45,u.y)*smoothstep(1.,.55,u.y);
        float i=r*b*pow(l,2.4)*f;gl_FragColor=vec4(mix(vec3(.62,.3,.18),vec3(1.,.55,.36),r),i*.75);}`,
    }));
    orbita.add(m);
  });

  let larg = 0, alt = 0, base = 1, ex = 1;
  function medir() {
    const r = palco.getBoundingClientRect(); larg = r.width; alt = r.height;
    render.setSize(larg, alt, false); cam.aspect = larg / alt; cam.updateProjectionMatrix();
    const estreito = lim((1.35 - cam.aspect) / .9);
    base = THREE.MathUtils.lerp(1, .84, estreito); ex = THREE.MathUtils.lerp(1, .7, estreito);
  }
  medir(); addEventListener('resize', medir);

  let ang = 0, vel = 0, pega = null;
  canvas.addEventListener('pointerdown', e => { pega = e.clientX; canvas.classList.add('pega'); });
  addEventListener('pointermove', e => { if (pega === null) return; vel = (e.clientX - pega) * .0042; pega = e.clientX; ang += vel; }, { passive: true });
  const solta = () => { pega = null; canvas.classList.remove('pega'); };
  addEventListener('pointerup', solta); addEventListener('pointercancel', solta);

  let t0 = 0, antes = 0, mx = 0, my = 0;
  document.body.classList.add('com3d');
  addEventListener('movimento', () => { t0 = 0; });
  laco(palco, agora => {
    if (!t0) t0 = agora;
    const dt = Math.min(.05, (agora - antes) / 1000); antes = agora;
    const t = mov.calmo ? 9 : (agora - t0) / 1000, p = lim(scrollY / alt);
    if (mov.calmo) v.pause(); else if (v.paused) v.play().catch(() => {});
    if (v.readyState >= 2 && !v.paused) mapa.value = filme;
    if (pega === null) { ang += vel + (mov.calmo ? 0 : dt * .16); vel *= .94; }
    mx += (mouse.x - mx) * .05; my += (mouse.y - my) * .05;

    const e1 = suave(t / 1.7), e2 = suave((t - .55) / 2);
    cam.position.set(mx * .5, .55 - my * .25 + p * 1.6, 15.2); cam.lookAt(0, -.1 - p * .6, 0);
    mundo.scale.setScalar(base);
    mic.position.y = -.8 - (1 - e1) * 6 + (mov.calmo ? 0 : Math.sin(t * .9) * .06) + p * .8;
    mic.rotation.set(.05 + my * .08, ang * .9 + (1 - e1) * -5 + mx * .5, .07 - mx * .04);
    orbita.position.y = larg < 800 ? -1.15 : -1.62;
    orbita.rotation.x = .2 + p * .75 + my * .05;
    orbita.scale.setScalar(ex * (1 + p * .55) * (.35 + .65 * e2));
    orbita.rotation.y = 0;
    cartoes.forEach((c, i) => {
      c.parent.rotation.y = i / N * PI * 2 + ang + (1 - e2) * 3.2;
      c.scale.setScalar(Math.max(.001, suave((t - .55 - i * .07) / 1.3)));
      c.position.y = mov.calmo ? 0 : Math.sin(t * .8 + i * 1.7) * .09;
    });
    tempo.value = t + ang * 2; forca.value = e2 * (1 - p);
    render.render(cena, cam);
  });
}

// ================= estante de lançamentos =================
function estante() {
  const sec = document.querySelector('#lancamentos'), canvas = document.querySelector('#disco3d'), fixo = canvas.parentElement;
  const render = novoRender(canvas), cena = new THREE.Scene(), cam = new THREE.PerspectiveCamera(28, 1, .1, 60);
  render.toneMapping = THREE.NoToneMapping;
  cena.environment = luzes(render); cena.environmentIntensity = .55;
  const luz = new THREE.DirectionalLight(0xffffff, 1.3); luz.position.set(-2, 3, 6); cena.add(luz, new THREE.AmbientLight(0xffffff, 2.2));
  const tl = new THREE.TextureLoader(), todos = new THREE.Group(); cena.add(todos);
  const lado = new THREE.MeshStandardMaterial({ color: 0x191310, roughness: .7 });
  const gCapa = new THREE.BoxGeometry(3, 3, .05), gDisco = new THREE.CylinderGeometry(1.42, 1.42, .035, 128, 1), gFace = new THREE.CircleGeometry(1.41, 128), gSelo = new THREE.CircleGeometry(.5, 64), gFuro = new THREE.CircleGeometry(.04, 24);
  const borda = new THREE.MeshStandardMaterial({ color: 0x060505, roughness: .3 });
  const sulco = new THREE.ShaderMaterial({
    vertexShader: 'varying vec2 p;varying vec3 n;void main(){p=position.xy;n=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec2 p;varying vec3 n;float h(float x){return fract(sin(x*127.1)*43758.5);}
      void main(){float r=length(p),a=atan(p.y,p.x)+n.x*1.6;
      float g=.5+.5*sin(r*420.),f=h(floor(r*70.));
      float b=pow(abs(cos(a-.9)),26.)+.6*pow(abs(cos(a+.55)),60.);
      float sep=smoothstep(.012,.0,abs(r-.82))+smoothstep(.012,.0,abs(r-1.08))+smoothstep(.02,.0,abs(r-1.32));
      vec3 c=vec3(.022,.018,.017)+vec3(.5,.42,.37)*b*(.35+.45*g*f+.2*f)*smoothstep(.5,.62,r)*(1.-sep*.7);
      c+=vec3(.02)*sep;gl_FragColor=vec4(c,1.);}`,
  });
  const itens = LANCAMENTOS.map(l => {
    const t = tl.load(l.capa); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    const g = new THREE.Group();
    const frente = new THREE.MeshStandardMaterial({ map: t, roughness: .5, metalness: 0, envMapIntensity: .12 });
    g.add(new THREE.Mesh(gCapa, [lado, lado, lado, lado, frente, lado]));
    const d = new THREE.Group(); d.position.z = -.055;
    const corpo = new THREE.Mesh(gDisco, borda); corpo.rotation.x = PI / 2; d.add(corpo);
    const face = new THREE.Mesh(gFace, sulco); face.position.z = .019; d.add(face);
    const selo = new THREE.Mesh(gSelo, new THREE.MeshStandardMaterial({ map: t, roughness: .6 })); selo.position.z = .021; d.add(selo);
    const furo = new THREE.Mesh(gFuro, new THREE.MeshBasicMaterial({ color: 0 })); furo.position.z = .023; d.add(furo);
    g.add(d); todos.add(g);
    return { g, d, selo };
  });

  let larg, alt, estreito = false;
  function medir() {
    larg = fixo.clientWidth; alt = fixo.clientHeight; estreito = larg < 800;
    render.setSize(larg, alt, false); cam.aspect = larg / alt; cam.updateProjectionMatrix();
  }
  medir(); addEventListener('resize', medir);

  // tocar numa capa leva até ela
  const raio = new THREE.Raycaster();
  let px = 0;
  canvas.addEventListener('pointerdown', e => px = e.clientX);
  canvas.addEventListener('click', e => {
    const dx = e.clientX - px;
    if (Math.abs(dx) > 40) return window.irDisco(window.discoAtual() + (dx < 0 ? 1 : -1));
    const r = canvas.getBoundingClientRect();
    raio.setFromCamera(V((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), cam);
    const o = raio.intersectObjects(todos.children, true)[0];
    if (o) { const i = itens.findIndex(x => { let q = o.object; while (q && q !== x.g) q = q.parent; return q; }); if (i >= 0) i === window.discoAtual() ? window.tocaTrecho() : window.irDisco(i); }
  });

  let cur = 0, mx = 0, my = 0, entra = 0, antes = 0;
  laco(fixo, agora => {
    const dt = Math.min(.05, (agora - antes) / 1000); antes = agora;
    const r = sec.getBoundingClientRect(), curso = r.height - innerHeight;
    const alvo = lim(-r.top / curso) * (itens.length - 1);
    // gruda na capa mais próxima para ela descansar no centro
    const n = Math.round(alvo), q = alvo - n, preso = n + Math.sign(q) * Math.pow(Math.abs(q) * 2, 2.6) / 2;
    cur += (preso - cur) * (mov.calmo ? 1 : 1 - Math.exp(-dt * 7));
    entra += ((r.top < innerHeight * .55 ? 1 : 0) - entra) * (1 - Math.exp(-dt * 3));
    mx += (mouse.x - mx) * .06; my += (mouse.y - my) * .06;
    cam.position.set(0, .2, estreito ? 20 : 11.6); cam.lookAt(0, 0, 0);
    todos.position.set(estreito ? -.35 : 1.75, estreito ? .75 : .05, 0);
    const passo = estreito ? .62 : 1;
    itens.forEach(({ g, d, selo }, i) => {
      const k = i - cur, m = Math.abs(k), s = Math.sign(k), perto = Math.min(m, 1);
      g.visible = m < 4.5;
      g.position.set(s * (perto * 3.5 + Math.max(m - 1, 0) * 1.25) * passo, (1 - entra) * (-5 - i * .4) + (mov.calmo ? 0 : Math.sin(agora * .001 + i) * .05), -perto * 2.6 - Math.max(m - 1, 0) * .9);
      // à esquerda fica só a vizinha, para não passar por trás do texto
      g.scale.setScalar(s < 0 && !estreito ? Math.max(.001, lim(2.3 - m * 1.3)) : 1);
      // a capa dá uma volta inteira quando vira a atual
      g.rotation.set(-my * .1 * (1 - perto) + .02, -s * perto * 1.12 + (1 - perto) * (-.22 + mx * .3) + (1 - entra) * 3, (1 - perto) * -.035);
      const fora = lim(1 - m * 2.2);
      d.position.x = 1.28 * fora * fora * (3 - 2 * fora);
      d.rotation.z = 0; selo.rotation.z -= dt * (window.tocando ? 3.5 : 1.2 + 2.2 * fora);
    });
    window.mudaDisco?.(Math.round(cur), cur);
    render.render(cena, cam);
  });
}

try { abertura(); } catch (e) { console.warn('abertura 3D indisponível', e); document.body.classList.remove('com3d'); }
try { estante(); } catch (e) { console.warn('estante 3D indisponível', e); document.body.classList.add('sem-estante'); }
