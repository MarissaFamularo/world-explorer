// Surfaces: scratched painted metal for the mech, wet cracked hide for the kaiju.
import * as THREE from 'three';
let s = 11; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
const canvas = n => { const c = document.createElement('canvas'); c.width = c.height = n; return [c, c.getContext('2d')]; };
const tex = (c, srgb) => { const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(0.14, 0.14); t.anisotropy = 4; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };
let metal;
export function metalMaps() {
  if (metal) return metal;
  const n = 512, [cc, c] = canvas(n), [bc, b] = canvas(n), [oc, o] = canvas(n);
  c.fillStyle = '#d8dadb'; c.fillRect(0, 0, n, n); b.fillStyle = '#999'; b.fillRect(0, 0, n, n); o.fillStyle = '#9a9a9a'; o.fillRect(0, 0, n, n);
  const fade = (g, x, y, rad, rgb, a) => { for (const dx of [-n, 0, n]) for (const dy of [-n, 0, n]) { const q = g.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, rad); q.addColorStop(0, `rgba(${rgb},${a})`); q.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = q; g.fillRect(x + dx - rad, y + dy - rad, rad * 2, rad * 2); } };
  for (let i = 0; i < 40; i++) fade(c, r() * n, r() * n, 30 + r() * 80, r() < 0.5 ? '70,78,84' : '245,248,250', 0.22);
  for (let i = 0; i < 40; i++) fade(o, r() * n, r() * n, 20 + r() * 70, r() < 0.5 ? '40,40,40' : '230,230,230', 0.35);
  // armor panels
  const panels = [[0, 0, 210, 150], [210, 0, 302, 96], [210, 96, 150, 170], [360, 96, 152, 118], [0, 150, 96, 190], [96, 150, 114, 116], [96, 266, 170, 134], [360, 214, 152, 186], [266, 266, 94, 246], [0, 340, 96, 172], [96, 400, 170, 112], [360, 400, 152, 112]];
  for (const [x, y, w, h] of panels) {
    const k = r(); c.fillStyle = k < 0.5 ? `rgba(40,48,54,${k * 0.42})` : `rgba(255,255,255,${(k - 0.5) * 0.35})`; c.fillRect(x, y, w, h);
    for (const [g, col, lw] of [[c, 'rgba(18,22,26,.85)', 3.5], [b, '#111', 5]]) { g.strokeStyle = col; g.lineWidth = lw; g.strokeRect(x, y, w, h); }
    c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 1.2; c.strokeRect(x + 3, y + 3, w - 6, h - 6);
    for (const px of [x + 12, x + w - 12]) for (const py of [y + 12, y + h - 12]) { c.fillStyle = 'rgba(25,29,33,.7)'; c.beginPath(); c.arc(px, py, 3, 0, 7); c.fill(); b.fillStyle = '#ddd'; b.beginPath(); b.arc(px, py, 3, 0, 7); b.fill(); }
    if (r() < 0.45) for (let i = 0; i < 4; i++) { c.fillStyle = 'rgba(15,18,21,.8)'; c.fillRect(x + w * 0.3, y + h * 0.35 + i * 9, w * 0.4, 4); b.fillStyle = '#222'; b.fillRect(x + w * 0.3, y + h * 0.35 + i * 9, w * 0.4, 4); }
    for (let i = 0; i < 4; i++) { const sx = x + r() * w, len = 20 + r() * 60, q = c.createLinearGradient(0, y, 0, y + len); q.addColorStop(0, `rgba(${r() < 0.4 ? '110,55,22' : '30,33,36'},.55)`); q.addColorStop(1, 'rgba(60,40,25,0)'); c.fillStyle = q; c.fillRect(sx, y, 2 + r() * 6, len); }
  }
  for (let i = 0; i < 90; i++) { const x = r() * n, y = r() * n, a = r() * 6.3, l = 5 + r() * 38; for (const [g, col] of [[c, r() < 0.6 ? 'rgba(255,255,255,.5)' : 'rgba(25,28,32,.6)'], [b, '#555']]) { g.strokeStyle = col; g.lineWidth = 0.6 + r(); g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); } }
  return metal = { map: tex(cc, true), bumpMap: tex(bc), bumpScale: 2.2, roughnessMap: tex(oc) };
}

export const hideGlow = { value: 1 };
export function hideMaterial(color, { glow = [1, 0.72, 0.07], crack = 1, ...opt } = {}) {
  const m = new THREE.MeshStandardMaterial({ color, roughness: 0.5, metalness: 0.08, ...opt });
  m.onBeforeCompile = sh => {
    sh.uniforms.hideGlow = hideGlow;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vO;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvO=position+modelMatrix[1].xyz*0.;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vO;uniform float hideGlow;
      float h3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
      float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
      float cells(vec3 x){vec3 b=floor(x-.5),f=x-b;float a=9.;for(int k=0;k<8;k++){vec3 g=vec3(k&1,(k>>1)&1,(k>>2)&1);vec3 q=b+g;vec3 o=vec3(h3(q),h3(q+31.),h3(q+57.));a=min(a,length(g+.25+o*.5-f));}return a;}
      vec3 bumpH(vec3 pos,vec3 N,float h,float k){vec3 sx=dFdx(pos),sy=dFdy(pos);vec3 a=cross(sy,N),b=cross(N,sx);float d=dot(sx,a);vec3 g=sign(d)*(dFdx(h)*a+dFdy(h)*b)*k;return normalize(abs(d)*N-g);}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      float sc=cells(vO*vec3(1.,.75,1.)*1.15),big=n3(vO*.8),fine=n3(vO*4.3);
      diffuseColor.rgb*=mix(1.12,.5,smoothstep(.4,.78,sc))*(.55+.9*big)*(.8+.4*fine);
      diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.35,1.1,.7),smoothstep(.55,.8,n3(vO*.5+4.)));
      float cr=smoothstep(.028,.004,abs(n3(vO*.62+2.)+.12*fine-.56))*smoothstep(.42,.62,n3(vO*.27+9.));`)
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal=bumpH(-vViewPosition,normal,(-smoothstep(.25,.8,sc)*.32+fine*.16+big*.7-cr*.3),.75);')
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor*(.55+.8*sc),.16,1.);')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vec3(' + glow.map(v => v.toFixed(3)) + ')*cr*hideGlow*' + crack.toFixed(3) + ';');
  };
  m.customProgramCacheKey = () => 'hide' + glow + crack; return m;
}
