// Close-up surface detail for any material.
// Tiny detail (grain, cracks, bark) worked out by the graphics chip for each pixel. Only things close to you get it, so it costs little far away.
const grain = `varying vec3 mp;float mh(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float mn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(mh(i),mh(i+vec3(1,0,0)),f.x),mix(mh(i+vec3(0,1,0)),mh(i+vec3(1,1,0)),f.x),f.y),mix(mix(mh(i+vec3(0,0,1)),mh(i+vec3(1,0,1)),f.x),mix(mh(i+vec3(0,1,1)),mh(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
let made = 0;
export function addDetail(m, size, bumpy, crack, moving = false, far = 60) { // moving: the grain is fixed to the part, not to the world
  const old = m.onBeforeCompile, key = 'detail' + made++; m.customProgramCacheKey = () => key;
  m.onBeforeCompile = (s, r) => { old.call(m, s, r);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 mp;').replace('#include <begin_vertex>', '#include <begin_vertex>\n{vec4 q=vec4(position,1.);\n#ifdef USE_INSTANCING\nq=instanceMatrix*q;\n#endif\nmp=' + (moving ? 'q.xyz' : '(modelMatrix*q).xyz') + ';}');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + grain)
      .replace('#include <color_fragment>', `#include <color_fragment>\nfloat md=1.-smoothstep(${(far * 0.3).toFixed(1)},${far.toFixed(1)},length(vViewPosition)),me=.5;if(md>0.){vec3 q=mp*${size.toFixed(2)};float fine=1.-smoothstep(${(far * 0.1).toFixed(1)},${(far * 0.4).toFixed(1)},length(vViewPosition));me=mn(q)*.5+mn(q*3.1)*.3+mix(.5,mn(q*9.7),fine)*.2;float crack=smoothstep(.022,.0,abs(mn(q*.8+7.+mn(q*2.6)*1.3)-.5))*smoothstep(.5,.72,mn(q*.23+3.))*${crack.toFixed(2)};diffuseColor.rgb*=mix(1.,.5+me-crack,md);me-=crack;}`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\nif(md>0.){vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition),r1=cross(dy,normal),r2=cross(normal,dx);float dt=dot(dx,r1);vec3 gr=sign(dt)*(dFdx(me)*r1+dFdy(me)*r2);normal=normalize(abs(dt)*normal-gr*md*${bumpy.toFixed(2)});}`); };
}
