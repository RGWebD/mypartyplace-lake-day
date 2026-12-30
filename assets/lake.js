/* The lake, relit. One real photo of the lawn at My Party Place, with the sky, water reflections and
   lights computed live. Hours run 6.5 (first light) to 21.5 (string lights). Plain WebGL, no library. */
(function () {
  const VS = 'attribute vec2 p;varying vec2 q;void main(){q=p*.5+.5;q.y=1.-q.y;gl_Position=vec4(p,0.,1.);}';
  const FS = `precision highp float;varying vec2 q;
uniform sampler2D uP,uM,uL;uniform vec4 uCrop;uniform vec4 uTex;uniform float uT,uNight,uMist,uCloud,uSat,uGlow,uAsp;
uniform vec3 uZen,uMid,uHor,uAmb,uSunC,uKey;uniform vec2 uSun,uMoon;uniform vec4 uR[6];
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n(p);p=p*2.03+17.1;a*=.5;}return s;}
const float HZ=.565;
vec3 sky(vec2 u,float disc){float y=clamp(1.-u.y/HZ,0.,1.);
 vec3 c=mix(uHor,uMid,smoothstep(0.,.34,y));c=mix(c,uZen,smoothstep(.25,1.,y));
 vec2 d=(u-uSun)*vec2(1.51,1.);float r=length(d);
 c+=uSunC*(.34*exp(-r*5.)+.4*exp(-r*16.));c+=disc*uSunC*smoothstep(.026,.021,r)*1.6;
 float k=1./(.12+y*1.25);vec2 cp=vec2((u.x-.5)*2.4*k,k*1.5)+vec2(uT*.006,0.);
 float cl=smoothstep(.62-uCloud*.3,1.02-uCloud*.3,fb(cp*1.3)+.18*fb(cp*4.7))*smoothstep(.02,.2,y);
 float ed=fb(cp*1.3+vec2(.12,-.1));vec3 cc=mix(uMid*.72+uSunC*.12,uSunC*.55+uHor*.62,smoothstep(.35,.75,ed));cc=mix(cc,uMid*.7,uNight);
 c=mix(c,cc,cl*(.82-.5*uNight));
 if(uNight>.01){vec2 g=u*vec2(190.,126.);vec2 id=floor(g);float s=h(id);vec2 o=vec2(h(id+3.),h(id+7.))*.7+.15;
  float tw=.6+.4*sin(uT*(1.+s*3.)+s*60.);float st=smoothstep(.24*s,0.,length(fract(g)-o))*step(.955,s)*tw;c+=vec3(.9,.95,1.)*st*uNight*(1.-cl)*smoothstep(0.,.3,y);
  vec2 m=(u-uMoon)*vec2(1.51,1.);float mr=length(m);float md=smoothstep(.0215,.0195,mr)*smoothstep(.0175,.0215,length(m+vec2(.0125,-.004)));c+=uNight*(vec3(1.,.95,.82)*md+vec3(.32,.4,.5)*.35*exp(-mr*9.));}
 return c;}
void main(){vec2 u=uCrop.xy+q*uCrop.zw;vec2 tuv=(u-uTex.xy)/uTex.zw;vec4 m=texture2D(uM,tuv);float wat=smoothstep(.35,.65,m.r);
 float dep=max(u.y-HZ,.0)/(1.-HZ);float pz=1./(dep+.045);vec2 w=vec2((u.x-.5)*pz*3.,pz*2.2);
 vec2 g=vec2(0.);
 if(wat>.0){float a=n(w*vec2(2.2,6.)+vec2(uT*.25,uT*.7)),b=n(w*vec2(5.1,13.)-vec2(uT*.4,-uT*.9));g=vec2(a-.5,b-.5);
  for(int i=0;i<6;i++){float age=uT-uR[i].z;if(age<0.||age>4.||uR[i].w<.5)continue;vec2 d=(u-uR[i].xy)*vec2(1.51,3.6);float r=length(d);float wv=sin((r-age*.16)*150.)*exp(-pow((r-age*.16)*22.,2.))*exp(-age*1.1);g+=normalize(d+1e-4)*wv*2.4;}}
 vec2 dsp=vec2(g.x*.0036,g.y*.0052)*(.35+dep*1.9);vec2 t2=tuv+dsp/uTex.zw*wat;float ok=texture2D(uM,t2).r;if(ok<.6)t2=tuv;
 vec3 p=texture2D(uP,t2).rgb;float sk=m.g;
 /* pull the white sky back out of the twigs, so tree edges stay clean at night */
 vec3 land=clamp((p-sk)/max(1.-sk,.12),0.,1.);land=mix(p,land,step(.02,sk));
 float gr=clamp((land.g-max(land.r,land.b))*2.6,0.,1.);land=mix(land,vec3(land.g*.70+land.r*.12,land.g*.86,land.b*.9+land.g*.10),gr*.85);
 float L=dot(land,vec3(.3,.59,.11));
 vec3 lc=mix(vec3(L),land,uSat)*uAmb;
 /* key light grazes the far trees and lawn from the sun side */
 float side=smoothstep(.75,.0,abs(u.x-uSun.x));lc+=land*uKey*side*smoothstep(.15,.8,L)*.7;
 lc=mix(lc,vec3(L)*vec3(.16,.25,.42)*.62,uNight*.82);
 vec3 S=sky(u,1.);
 /* water: bright parts of the photo are sky reflection, dark parts are trees */
 vec2 mu=vec2(u.x+g.x*.02,HZ-(u.y-HZ)*1.12+g.y*.03);vec3 R=sky(mu,0.);
 float rf=smoothstep(.42,.86,L);vec3 wc=mix(lc*.92,R*.94,rf);wc=mix(wc,R*.42,.28*(1.-rf));
 float col=exp(-pow((u.x-uSun.x)*(5.5-dep*2.),2.));float gl=smoothstep(.6,.95,n(w*vec2(7.,20.)+vec2(uT*.6,-uT*1.6)))*col*uGlow;wc+=uSunC*(gl*.85+col*.1*uGlow);
 vec3 c=mix(lc,wc,wat);
 vec4 lt=texture2D(uL,u);
 vec3 warm=vec3(1.,.66,.3);float nl=uNight;
 c+=nl*(land*1.15+.03)*warm*min(lt.g*3.1,1.25)*(1.-wat);
 float sh=.55+.9*n(w*vec2(3.,16.)+vec2(0.,uT*1.2));c+=nl*wat*warm*lt.b*sh*1.25;
 c=mix(c,S,sk);
 float ms=uMist*smoothstep(.10,.0,abs(u.y-HZ-.012))*(.35+.9*fb(vec2(u.x*5.+uT*.03,u.y*22.-uT*.02)));c=mix(c,uHor*1.02,clamp(ms,0.,.72)*(1.-.9*m.b)*mix(1.,.35,smoothstep(.8,.9,u.x)));
 if(nl>.05){c+=nl*(vec3(1.,.8,.5)*lt.r*1.5);
  if(u.y>.6){vec2 fg=u*vec2(26.,17.);vec2 id=floor(fg);float s=h(id+11.);vec2 o=vec2(.5)+.34*vec2(sin(uT*.5+s*40.),cos(uT*.37+s*70.));float bl=pow(max(0.,sin(uT*(.6+s)+s*90.)),6.);c+=nl*step(.62,s)*bl*vec3(.85,1.,.35)*(smoothstep(.05,.0,length((fract(fg)-o)*vec2(.98,1.)))+.22*smoothstep(.26,0.,length(fract(fg)-o)));}}
 c=c/(1.+max(c-.82,0.)*.75);c+=(h(q*917.+fract(uT))-.5)*.014;gl_FragColor=vec4(c,1.);}`;
  const X = s => [parseInt(s.slice(0, 2), 16) / 255, parseInt(s.slice(2, 4), 16) / 255, parseInt(s.slice(4), 16) / 255];
  // hour: zenith, mid, horizon, ambient, key light, sun colour, sun x, sun y, night, mist, cloud, saturation, water glow
  const K = [
    [6.5, X('8fabd0'), X('e6bfc0'), X('ffc48c'), [.74, .70, .80], [.42, .20, .06], [1, .62, .32], .74, .575, 0, .95, .72, .86, .75],
    [7.6, X('86b2d8'), X('f3d6c2'), X('ffe0ae'), [.96, .92, .90], [.44, .26, .08], [1, .82, .52], .70, .43, 0, .5, .62, .95, .95],
    [10, X('5ba4dc'), X('9fd0ee'), X('dcf0f6'), [1.10, 1.10, 1.06], [.16, .14, .08], [1, .97, .86], .60, .16, 0, 0, .62, 1.05, .6],
    [13, X('4c9cda'), X('8cc8ee'), X('d3ecf6'), [1.18, 1.17, 1.10], [.10, .10, .06], [1, .98, .90], .48, .07, 0, 0, .74, 1.12, .5],
    [16.5, X('79abd2'), X('c6dce0'), X('ffe9b8'), [1.12, 1.03, .88], [.42, .26, .08], [1, .88, .56], .30, .24, 0, 0, .66, 1.12, .85],
    [18.4, X('8b8fba'), X('f2a883'), X('ffc65c'), [1.02, .78, .60], [.62, .28, .04], [1, .60, .20], .215, .44, 0, .08, .78, 1.10, 1.25],
    [19.5, X('2c3a70'), X('c0607a'), X('ff9550'), [.62, .46, .50], [.40, .12, .02], [1, .42, .16], .19, .566, .22, .12, .74, .95, .9],
    [20.3, X('111f45'), X('3b4a7d'), X('b8717a'), [.34, .34, .46], [.04, .01, 0], [.7, .3, .2], .17, .66, .78, .1, .5, .8, .1],
    [21.5, X('050d1f'), X('0d2140'), X('28425e'), [.20, .24, .36], [0, 0, 0], [0, 0, 0], .16, .8, 1, .12, .42, .7, 0]];
  const lerp = (a, b, f) => Array.isArray(a) ? a.map((v, i) => v + (b[i] - v) * f) : a + (b - a) * f;
  const at = t => { t = Math.max(6.5, Math.min(21.5, t)); let i = 0; while (i < K.length - 2 && t > K[i + 1][0]) i++; const f = (t - K[i][0]) / (K[i + 1][0] - K[i][0]); return K[i].map((v, j) => lerp(v, K[i + 1][j], f)) };
  // string lights, drawn once: red = bulbs, green = light on the ground, blue = streaks on the water
  function lights() {
    const W = 2048, H = 1356, R = document.createElement('canvas'); R.width = W; R.height = H; const x = R.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, W, H); x.globalCompositeOperation = 'lighter';
    const L = [[[.3335, .5945], [.4298, .6015], 0, 10], [[.4298, .6015], [.5515, .5985], 0, 13], [[.418, .557], [.905, .43], .075, 26], [[.5515, .5975], [.93, .52], .05, 19], [[.418, .557], [-.03, .40], .085, 22]], B = [];
    L.forEach(([a, b, s, n]) => { for (let i = 0; i <= n; i++) { const f = i / n; B.push([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f + s * 4 * f * (1 - f), s]) } });
    const dot = (X, Y, rx, ry, c) => { x.save(); x.translate(X * W, Y * H); x.scale(rx, ry); const g = x.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, `rgba(${c},1)`); g.addColorStop(.35, `rgba(${c},.36)`); g.addColorStop(1, `rgba(${c},0)`); x.fillStyle = g; x.fillRect(-1, -1, 2, 2); x.restore() };
    x.lineWidth = 1.1; x.strokeStyle = 'rgba(26,0,0,1)'; L.forEach(([a, b, s]) => { x.beginPath(); for (let i = 0; i <= 40; i++) { const f = i / 40; x.lineTo((a[0] + (b[0] - a[0]) * f) * W, (a[1] + (b[1] - a[1]) * f + s * 4 * f * (1 - f)) * H) } x.stroke() });
    B.forEach(([X, Y, s]) => { dot(X, Y, 4.6, 4.6, '255,0,0'); dot(X, Y, 25, 25, '62,0,0'); dot(X, Y + .012, 120, 80, '0,20,0'); if (s && X > .5) dot(X, .725, 170, 62, '0,34,0'); if (s) dot(X, .80, 230, 110, '0,16,0'); const m = .578 + (.578 - Y) * .9 + .02; dot(X, m + .06, 5.5, 78, '0,0,120'); dot(X, m + .06, 20, 100, '0,0,24') });
    dot(.6, .84, 1100, 330, '0,26,0'); dot(.44, .69, 230, 110, '0,105,0'); dot(.44, .765, 230, 60, '0,70,0'); dot(.43, .70, 60, 130, '0,0,60'); return R
  }
  window.Lake = function (cv, o) {
    const gl = cv.getContext('webgl', { antialias: false, alpha: false, preserveDrawingBuffer: !!o.keep, powerPreference: 'high-performance' }); if (!gl) return Promise.reject('no webgl');
    const sh = (t, s) => { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(h)); return h };
    const P = gl.createProgram(); gl.attachShader(P, sh(35633, VS)); gl.attachShader(P, sh(35632, FS)); gl.linkProgram(P); gl.useProgram(P);
    gl.bindBuffer(34962, gl.createBuffer()); gl.bufferData(34962, new Float32Array([-1, -1, 3, -1, -1, 3]), 35044); const l = gl.getAttribLocation(P, 'p'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, 5126, false, 0, 0);
    const U = k => gl.getUniformLocation(P, k), u = {}; ['uP', 'uM', 'uL', 'uCrop', 'uTex', 'uT', 'uNight', 'uMist', 'uCloud', 'uSat', 'uGlow', 'uAsp', 'uZen', 'uMid', 'uHor', 'uAmb', 'uSunC', 'uKey', 'uSun', 'uMoon', 'uR'].forEach(k => u[k] = U(k));
    const tall = o.tall, tex = tall ? [.29375, 0, .36875, 1] : [0, 0, 1, 1], base = o.base || 'assets/img/';
    const load = s => new Promise((r, j) => { const i = new Image; i.onload = () => r(i); i.onerror = j; i.src = s });
    const put = (n, i) => { gl.activeTexture(33984 + n); gl.bindTexture(3553, gl.createTexture()); gl.texImage2D(3553, 0, 6408, 6408, 5121, i);[[10242, 33071], [10243, 33071], [10241, 9729], [10240, 9729]].forEach(a => gl.texParameteri(3553, a[0], a[1])) };
    const rip = new Float32Array(24); let ri = 0, hour = o.hour || 6.8, crop = [0, 0, 1, 1], t0 = performance.now();
    const S = {
      hour(h) { if (h !== undefined) hour = h; return hour },
      size() {
        const r = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, o.dpr || (tall ? 2 : 1.6)); cv.width = Math.round(r.width * d); cv.height = Math.round(r.height * d); gl.viewport(0, 0, cv.width, cv.height);
        const a = r.width / r.height, im = 4928 / 3264; let w = 1, h = 1; if (a > im) h = im / a; else w = a / im; const fx = tall ? .475 : .5, fy = o.fy === undefined ? .3 : o.fy; let x = Math.max(0, Math.min(1 - w, fx - w / 2)); if (tall) { const k = Math.min(1, tex[2] / w); w *= k; h *= k; x = Math.max(tex[0], Math.min(tex[0] + tex[2] - w, fx - w / 2)) } crop = [x, (1 - h) * fy, w, h]; S.crop = crop
      },
      ripple(px, py) { const T = (performance.now() - t0) / 1000; rip.set([crop[0] + px * crop[2], crop[1] + py * crop[3], T, 1], ri * 4); ri = (ri + 1) % 6 },
      draw(now) {
        const T = now === undefined ? (performance.now() - t0) / 1000 : now, k = at(hour);
        gl.uniform4fv(u.uCrop, crop); gl.uniform4fv(u.uTex, tex); gl.uniform1f(u.uT, T); gl.uniform3fv(u.uZen, k[1]); gl.uniform3fv(u.uMid, k[2]); gl.uniform3fv(u.uHor, k[3]); gl.uniform3fv(u.uAmb, k[4]); gl.uniform3fv(u.uKey, k[5]); gl.uniform3fv(u.uSunC, k[6]);
        gl.uniform2f(u.uSun, tall ? .3 + k[7] * .36 : k[7], k[8]); gl.uniform2f(u.uMoon, tall ? .58 : .77, tall ? .30 : .27); gl.uniform1f(u.uNight, k[9]); gl.uniform1f(u.uMist, k[10]); gl.uniform1f(u.uCloud, k[11]); gl.uniform1f(u.uSat, k[12]); gl.uniform1f(u.uGlow, k[13]); gl.uniform4fv(u.uR, rip); gl.drawArrays(4, 0, 3)
      }
    };
    return Promise.all([load(base + (tall ? 'lake-t.webp' : 'lake-w.webp')), load(base + (tall ? 'lake-t-m.webp' : 'lake-w-m.webp'))]).then(([p, m]) => { put(0, p); put(1, m); put(2, lights()); gl.uniform1i(u.uP, 0); gl.uniform1i(u.uM, 1); gl.uniform1i(u.uL, 2); S.size(); return S })
  };
})();
