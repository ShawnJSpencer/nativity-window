/* The Nativity Window: light behind the glass, and the leaves of scripture. */
(() => {
'use strict';
const $ = id => document.getElementById(id);
const stage = $('stage'), still = $('still'), glass = $('glass'), leaf = $('leaf'), words = $('words'), veil = $('veil');
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const kindNow = () => innerWidth >= innerHeight ? 'land' : 'port';
let kind = '', box = {x: 0, y: 0, w: 1, h: 1};

/* ---------- the picture fills the screen as far as its shape allows ---------- */
function lay() {
  const H = HITS[kind], s = Math.min(innerWidth / H.w, innerHeight / H.h);
  box = {w: H.w * s, h: H.h * s}; box.x = (innerWidth - box.w) / 2; box.y = (innerHeight - box.h) / 2;
  for (const e of [still, glass]) Object.assign(e.style, {left: box.x + 'px', top: box.y + 'px', width: box.w + 'px', height: box.h + 'px'});
  const d = Math.min(devicePixelRatio || 1, H.W / box.w), W = Math.round(box.w * d), h = Math.round(box.h * d);
  if (glass.width !== W || glass.height !== h) { glass.width = W; glass.height = h; }
}

/* ---------- living light ---------- */
const VERT = 'attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
const FRAG = `
precision highp float;
varying vec2 v;
uniform sampler2D uGlass,uLead,uBloom,uGlow;
uniform vec2 uAsp,uChild,uStar,uLamp;      // positions in width units
uniform float uT,uRise,uDim; uniform vec4 uFocus;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){
  vec2 q=v*uAsp; vec3 g=texture2D(uGlass,v).rgb; g=pow(g,vec3(2.2))*1.8;
  vec3 lead=texture2D(uLead,v).rgb, cls=texture2D(uGlow,v).rgb;
  float t=uT;
  // the Child
  vec2 d=q-uChild; float r=length(d), a=atan(d.y,d.x);
  float breathe=1.+.06*sin(t*.52)+.03*sin(t*1.13+1.7);
  float swell=smoothstep(.55,1.,sin(t*.165-1.1));                 // now and then the night deepens and His light grows
  float w=n(vec2(a*2.2+t*.021,r*2.-t*.05))*2.4;
  float rays=.5+.5*sin(a*13.+w+t*.06); rays=mix(rays,.5+.5*sin(a*7.-w*1.3-t*.043),.45);
  float near=exp(-pow(r/.125,2.)), mid=exp(-pow(r/.29,2.)), far=exp(-pow(r/.62,2.));
  float christ=(.30*near+.46*mid*(1.+.10*swell)+.10*far)*breathe*(1.+.0*swell);
  christ+=rays*(.21+.16*swell)*smoothstep(.05,.16,r)*exp(-r*2.6);
  // the star and the way its light comes down
  vec2 s=q-uStar; float rs=length(s); float star=.34*exp(-pow(rs/.16,2.))*(1.+.10*sin(t*.9)+.05*sin(t*2.3+.6));
  // the night outside: thin cloud drifting behind the window
  float cloud=n(q*3.1+vec2(t*.018,t*.007))*.6+n(q*7.3-vec2(t*.026,0.))*.4;
  float amb=(.47+.24*(cloud-.5))*(1.-.30*swell);
  vec2 e=(v-.5)*vec2(1.7,1.7); amb*=1.-.34*smoothstep(.40,1.25,length(e));
  // lantern flame
  float fl=.75+.25*n(vec2(t*3.1,3.))*n(vec2(t*7.7,9.))*2.; vec2 l=q-uLamp; float lamp=.20*fl*exp(-pow(length(l)/.055,2.));
  // first light
  float front=mix(.02,2.2,uRise*uRise); float open=1.-smoothstep(front*.55,front,r);
  float up=smoothstep(.0,.9,uRise);
  float L=mix(.05,1.,up)*amb*mix(.35,1.,open)+christ*mix(.25,1.,open)*mix(.45,1.,up)+(star+lamp)*smoothstep(.15,.8,uRise);
  // water: small lights sliding along the stream
  float wv=n(vec2(q.x*34.-t*1.15,q.y*92.+sin(q.x*21.+t*.7)*1.1)); wv=smoothstep(.62,.95,wv);
  L+=cls.g*(wv*.75-.05)*up;
  // stars and windows
  L*=1.+cls.r*(.28*sin(t*(.8+1.3*h(floor(q*22.)))+40.*h(floor(q*22.)+3.))+.06);
  // the opened symbol keeps its light while the rest rests
  float fo=0.; if(uFocus.w>0.){vec2 f=q-uFocus.xy; fo=exp(-pow(length(f)/max(uFocus.z,.03),2.)*1.1);}
  L*=mix(1.,mix(.40,1.38,fo),uFocus.w); L*=uDim;
  vec3 warm=vec3(1.)+(exp(-pow(r/.42,2.))+.4*exp(-pow(rs/.2,2.)))*vec3(.15,.02,-.12);
  vec3 b=texture2D(uBloom,v).rgb; b=b*b*3.;
  vec3 x=g*L*warm;
  // lead came: round-backed, dull, with a glint that follows the light
  vec2 nn=(lead.rg-.5)*4.; float nz=1./sqrt(dot(nn,nn)+1.);
  float li=clamp((dot(nn,vec2(.55,.7))+.55)*nz,0.,1.), sp=pow(clamp((dot(nn,vec2(.5,.62))+.62)*nz,0.,1.),14.);
  float to=clamp(dot(nn,-d/max(r,.001))*nz,0.,1.);
  vec3 pb=vec3(.0035,.0035,.004)+li*vec3(.0165,.0160,.0155)*(.08+.92*up)+sp*.11*up+b*L*.10+vec3(1.,.80,.48)*to*to*christ*.10;
  x=mix(x,pb,lead.b);
  vec3 gl=b*L*warm; float gm=dot(gl,vec3(.3,.55,.15)); x+=gl*(max(gm-.12,0.)/max(gm,.001))*.32;
  x*=1.17; x=mix(x,.6+.4*tanhish((x-.6)/.4),step(.6,x));
  x=pow(clamp(x,0.,1.),vec3(1./2.2)); x+=(h(gl_FragCoord.xy+fract(t))-.5)/255.;
  gl_FragColor=vec4(x,1.);
}`.replace('void main(){\n', 'vec3 tanhish(vec3 x){vec3 e=exp(2.*clamp(x,-6.,6.));return (e-1.)/(e+1.);}\nvoid main(){\n');
let gl, prog, U = {}, sets = {}, start = 0, last = 0, raf = 0, clock = 0;
const focus = {x: 0, y: 0, r: .1, k: 0, to: 0};
function initGL() {
  gl = glass.getContext('webgl', {alpha: false, antialias: false, depth: false, powerPreference: 'high-performance'});
  if (!gl) return false;
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); return o; };
  prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(prog));
  gl.useProgram(prog); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const p = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(p); gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
  for (const u of ['uGlass', 'uLead', 'uBloom', 'uGlow', 'uAsp', 'uChild', 'uStar', 'uLamp', 'uT', 'uRise', 'uDim', 'uFocus']) U[u] = gl.getUniformLocation(prog, u);
  ['uGlass', 'uLead', 'uBloom', 'uGlow'].forEach((u, i) => gl.uniform1i(U[u], i));
  return true;
}
const load = src => new Promise((ok, no) => { const i = new Image(); i.decoding = 'async'; i.onload = () => ok(i); i.onerror = () => no(Error('missing ' + src)); i.src = src; });
const picture = src => fetch(src).then(r => { if (!r.ok) throw Error(src); return r.blob(); }).then(b => load(URL.createObjectURL(b))).catch(() => load(src));
const stills = {};
function stillFor(k) { return stills[k] || (stills[k] = picture(`art/${k}-still.jpg`)); }
async function texturesFor(k) {
  if (sets[k]) return sets[k];
  const ims = await Promise.all(['glass.jpg', 'lead.webp', 'bloom.webp', 'glow.webp'].map(n => picture(`art/${k}-${n}`)));
  gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  return sets[k] = ims.map(i => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, i);
    for (const [a, b] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, a, b); return t; });
}
let bound = '';
function draw(now) {
  raf = 0; if (!bound || bound !== kind || document.hidden) return;
  const still_ = calm.matches, gap = now - last;
  if (gap < 30 && !still_) { raf = requestAnimationFrame(draw); return; }
  last = now; if (!start) start = now; clock += Math.min(gap, 100) / 1000;
  const rise = still_ ? 1 : Math.min(1, clock / 7.5), ease = rise * rise * (3 - 2 * rise);
  focus.k = still_ ? focus.to : focus.k + (focus.to - focus.k) * Math.min(1, gap / 260); if (Math.abs(focus.k) < .002 && !focus.to) focus.k = 0;
  const H = HITS[kind]; gl.viewport(0, 0, glass.width, glass.height);
  gl.uniform2f(U.uAsp, 1, H.h / H.w); gl.uniform2f(U.uChild, ...H.child); gl.uniform2f(U.uStar, ...H.star); gl.uniform2f(U.uLamp, ...H.lamp);
  gl.uniform1f(U.uT, still_ ? 3 : clock); gl.uniform1f(U.uRise, ease); gl.uniform1f(U.uDim, 1); gl.uniform4f(U.uFocus, focus.x, focus.y, focus.r, focus.k);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  if (!glass.classList.contains('lit')) glass.classList.add('lit');
  if (!still_) raf = requestAnimationFrame(draw);
}
const wake = () => { if (!raf && gl) raf = requestAnimationFrame(draw); };
async function show(k) {
  kind = k; lay(); const H = HITS[k];
  if (bound !== k) glass.classList.remove('lit');
  const plain = () => stillFor(k).then(i => { if (kind === k) { still.src = i.src; still.hidden = false; } }).catch(() => {});
  if (!gl) return plain();
  try {
    const t = await texturesFor(k); if (kind !== k) return;
    t.forEach((x, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, x); }); bound = k; last = performance.now(); wake();
  } catch (e) { console.warn(e); plain(); }
}
glass.addEventListener('webglcontextlost', e => { e.preventDefault(); glass.classList.remove('lit'); bound = ''; sets = {}; });
glass.addEventListener('webglcontextrestored', () => { initGL(); show(kind); });
document.addEventListener('visibilitychange', () => { if (!document.hidden) { last = performance.now(); wake(); } });
calm.addEventListener('change', () => { last = performance.now(); wake(); });
let turning; const turn = () => { clearTimeout(turning); turning = setTimeout(() => { const k = kindNow(); if (k !== kind) { shut(true); show(k); } else { lay(); wake(); } }, 60); };
addEventListener('resize', turn); addEventListener('orientationchange', turn);

/* ---------- where a touch falls ---------- */
const maps = {};
function mapFor(k) {
  if (maps[k]) return maps[k];
  const H = HITS[k], m = new Uint8Array(H.w * H.h), b = atob(H.map); let i = 0;
  for (let p = 0; p < b.length; p += 3) { const id = b.charCodeAt(p), run = b.charCodeAt(p + 1) * 256 + b.charCodeAt(p + 2); m.fill(id, i, i + run); i += run; }
  return maps[k] = m;
}
function touchAt(x, y) {
  const H = HITS[kind], m = mapFor(kind), s = H.w / box.w, X = Math.floor((x - box.x) * s), Y = Math.floor((y - box.y) * s), R = Math.round(14 * s);
  if (X < 0 || Y < 0 || X >= H.w || Y >= H.h) return 0;
  if (m[Y * H.w + X]) return m[Y * H.w + X];
  let best = 0, bd = R * R + 1;                                   // a near miss still counts
  for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) { const d = i * i + j * j, a = X + i, b = Y + j; if (d < bd && a >= 0 && b >= 0 && a < H.w && b < H.h && m[b * H.w + a]) { bd = d; best = m[b * H.w + a]; } }
  return best;
}

/* ---------- the leaf of scripture ---------- */
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
let opened = null, closing = 0;
async function open(id) {
  const H = HITS[kind], part = H.parts[id], sym = SYMBOLS[part.s]; if (!sym) return;
  clearTimeout(closing); opened = part.s;
  $('name').textContent = sym.name; $('under').textContent = sym.under; words.replaceChildren(); let first = true;
  if (sym.tell) { words.append(el('p', 'tell cap', sym.tell)); first = false; }
  for (const r of sym.refs) {
    words.append(el('h2', '', r.ref));
    for (const [n, runs] of r.verses) {
      const p = el('p', 'v' + (first ? ' cap' : ''));
      if (r.verses.length > 1 && !first) p.append(el('b', '', n));
      for (const [t, k] of runs) p.append(k === 'i' ? el('i', '', t) : k === 'd' ? el('span', 'd', t) : t);
      words.append(p); first = false;
    }
  }
  words.scrollTop = 0;
  const [cx, cy, cr] = part.view, m = $('medal'), c = m.getContext('2d'); c.clearRect(0, 0, 360, 360);
  const k = kind; stillFor(k).then(i => { const s = i.naturalWidth; c.drawImage(i, (cx - cr) * s, (cy - cr) * s, 2 * cr * s, 2 * cr * s, 0, 0, 360, 360); const g = c.createRadialGradient(180, 180, 110, 180, 180, 182); g.addColorStop(0, '#0000'); g.addColorStop(1, '#0a0512b0'); c.fillStyle = g; c.fillRect(0, 0, 360, 360); }).catch(() => {});
  leaf.className = kind === 'land' ? (part.c[0] > .5 ? 'left' : 'right') : (part.c[1] > .5 * H.h / H.w ? 'top' : 'bottom');
  leaf.hidden = veil.hidden = false; void leaf.offsetWidth; leaf.classList.add('open');
  Object.assign(focus, {x: part.c[0], y: part.c[1], r: part.c[2], to: 1}); if (calm.matches) wake();
  lean(part.c[0], part.c[1] * H.w / H.h);
  $('name').focus({preventScroll: true});
}
/* the window leans in a little when the leaf would cover the symbol */
function lean(x, y) {
  const near = c => Math.max(1, .7 / (c > .5 ? c : 1 - c)), wide = kind === 'land', s = near(wide ? x : y);
  const o = c => c > .5 ? '0%' : '100%', at = c => (c * 100).toFixed(2) + '%';
  for (const e of [still, glass]) { e.style.transformOrigin = wide ? `${o(x)} ${at(y)}` : `${at(x)} ${o(y)}`; e.style.transform = `scale(${s.toFixed(4)})`; }
}
function shut(now) {
  if (!opened) return; opened = null; leaf.classList.remove('open'); focus.to = 0; if (calm.matches) wake();
  for (const e of [still, glass]) e.style.transform = '';
  closing = setTimeout(() => { leaf.hidden = veil.hidden = true; }, now ? 0 : 560);
}
/* a touch opens or closes on release, and only if the finger stayed put */
let down = null;
addEventListener('pointerdown', e => { down = e.isPrimary ? {x: e.clientX, y: e.clientY, t: e.timeStamp, inside: !!e.target.closest('.frame')} : null; });
addEventListener('pointercancel', () => { down = null; });
addEventListener('pointerup', e => {
  const d = down; down = null; if (!d || !e.isPrimary || Math.hypot(e.clientX - d.x, e.clientY - d.y) > 14) return;
  if (opened) { if (!d.inside) shut(); return; }
  if (d.inside) return;
  const id = touchAt(e.clientX, e.clientY); if (id) open(id);
});
$('shut').addEventListener('click', () => shut());
addEventListener('keydown', e => { if (e.key === 'Escape') shut(); });
document.addEventListener('contextmenu', e => e.preventDefault());
document.addEventListener('gesturestart', e => e.preventDefault());
document.addEventListener('touchmove', e => { if (!e.target.closest('#words')) e.preventDefault(); }, {passive: false});

try { if (!initGL()) gl = null; } catch (e) { console.warn(e); gl = null; }
show(kindNow()).then(() => { const o = kindNow() === 'land' ? 'port' : 'land'; setTimeout(() => { stillFor(o).catch(() => {}); if (gl) texturesFor(o).catch(() => {}); }, 2500); });
if ('serviceWorker' in navigator && isSecureContext) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
