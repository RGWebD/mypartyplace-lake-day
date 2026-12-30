/* The grounds in 3D: about 200,000 points from the USGS 2018 airborne laser survey of this property,
   coloured from the USGS aerial photo. Plain WebGL. Camera moves with the page. */
(function () {
  const VS = `attribute vec3 a;attribute vec4 c;uniform mat4 M;uniform vec3 O,D,E;uniform float uT,uPx,uIn,uDay,uW,uFar;uniform vec3 uF;varying vec4 v;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
void main(){vec3 p=O+a*D;float w=c.a;float r=h(a.xz*997.);
 vec3 q=p;if(w>.5){q.y=.18*sin(p.x*.35+uT*1.1)+.14*sin(p.z*.5-uT*.8+p.x*.1);}
 else if(p.y>5.){float s=smoothstep(5.,22.,p.y)*.16;q.x+=s*sin(uT*.9+p.z*.12+p.x*.07);q.z+=s*.6*cos(uT*.7+p.x*.1);}
 float k=smoothstep(0.,1.,clamp(uIn*1.9-r*.9,0.,1.));q=mix(vec3(p.x*1.5+(r-.5)*90.,70.+r*110.,p.z*1.5+(h(a.zy*77.)-.5)*90.),q,k);
 gl_Position=M*vec4(q,1.);float d=length(q-E);
 float sz=(w>.5?.52:p.y>5.?.50:.42)*uW;gl_PointSize=clamp(uPx*sz/gl_Position.w,1.1,13.)*mix(.35,1.,k);
 vec3 col=c.rgb;float L=dot(col,vec3(.3,.59,.11));
 vec3 night=mix(vec3(L),col,.62)*vec3(.46,.60,.86)*.74+vec3(.01,.025,.05);
 /* warm lights on the dock, the pool and the tent */
 float g=exp(-length(q.xz-vec2(-14.6,29.8))*.13)*1.3+exp(-length(q.xz-vec2(-68.,29.))*.075)*1.0;night+=col*vec3(1.,.62,.26)*g*1.25;
 vec3 day=col*vec3(1.12,1.07,.98);
 if(w>.5){float sp=pow(max(0.,sin(p.x*.9+uT*1.3+r*6.)*sin(p.z*1.1-uT*.9)),7.);night=vec3(.05,.17,.27)+vec3(.55,.75,.95)*sp*.75+vec3(1.,.6,.25)*exp(-length(q.xz-vec2(-14.6,24.))*.09)*.6*(.4+sp);day=vec3(.20,.47,.60)+vec3(1.,.95,.8)*sp*.7;}
 vec3 o=mix(night,day,uDay);o=mix(vec3(.75,.86,1.)*(.5+r*.5),o,smoothstep(.25,1.,k));
 float fd=1.-smoothstep(170.*uFar,330.*uFar,d);float e=1.-smoothstep(92.,128.,length(p.xz*vec2(.92,1.12)));
 if(uF.z>0.){float f=smoothstep(uF.z+5.,uF.z,length(q.xz-uF.xy));o=mix(o*.62,o*1.25+vec3(.05,.035,0.),mix(1.,f,.62));}
 v=vec4(o,fd*mix(1.,e,.9*step(1.5,p.y)+.35)*mix(.9,1.,k));}`;
  const FS = 'precision mediump float;varying vec4 v;void main(){vec2 d=gl_PointCoord-.5;float r=dot(d,d);if(r>.25)discard;gl_FragColor=vec4(v.rgb*(1.03-r*.5),v.a);}';
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], nm = a => { const l = Math.hypot(...a) || 1; return a.map(v => v / l) }, dt = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++)for (let r = 0; r < 4; r++) { let s = 0; for (let k = 0; k < 4; k++)s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s } return o };
  window.Flyover = async function (cv, o) {
    const gl = cv.getContext('webgl', { antialias: false, alpha: true, premultipliedAlpha: false, preserveDrawingBuffer: !!o.keep, powerPreference: 'high-performance' }); if (!gl) throw 0;
    const buf = await (await fetch(o.src)).arrayBuffer(), d = new DataView(buf), N = d.getUint32(0, true), f = i => d.getFloat32(i, true), O = [f(4), f(8), f(12)], D = [f(16), f(20), f(24)];
    const sh = (t, s) => { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(h)); return h }, P = gl.createProgram();
    gl.attachShader(P, sh(35633, VS)); gl.attachShader(P, sh(35632, FS)); gl.linkProgram(P); gl.useProgram(P);
    const at = (n, off, len, s, t) => { const l = gl.getAttribLocation(P, n); gl.bindBuffer(34962, gl.createBuffer()); gl.bufferData(34962, new Uint8Array(buf, off, len), 35044); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, s, t, true, 0, 0) };
    at('a', 28, N * 6, 3, 5123); at('c', 28 + N * 6, N * 4, 4, 5121);
    const u = {}; ['M', 'O', 'D', 'E', 'uT', 'uPx', 'uIn', 'uDay', 'uW', 'uF', 'uFar'].forEach(k => u[k] = gl.getUniformLocation(P, k)); gl.uniform3fv(u.O, O); gl.uniform3fv(u.D, D); gl.enable(2929); gl.enable(3042); gl.blendFunc(770, 771);
    let w = 1, h = 1, pr = 1, M; const S = {
      size() { const r = cv.getBoundingClientRect(); pr = Math.min(devicePixelRatio || 1, o.dpr || 1.75); w = r.width; h = r.height; cv.width = Math.round(w * pr); cv.height = Math.round(h * pr); gl.viewport(0, 0, cv.width, cv.height) },
      draw(eye, tgt, opt) {
        const fov = opt.fov || .72, a = w / h, t = 1 / Math.tan(fov / 2), n = 2, F = 600; const pj = new Float32Array([t / a, 0, 0, 0, 0, t, 0, 0, 0, 0, (F + n) / (n - F), -1, 0, 0, 2 * F * n / (n - F), 0]);
        if (opt.shift) { pj[8] = -opt.shift[0] * 2; pj[9] = -opt.shift[1] * 2 }
        const z = nm(sub(eye, tgt)), x = nm(cr([0, 1, 0], z)), y = cr(z, x); M = mul(pj, new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dt(x, eye), -dt(y, eye), -dt(z, eye), 1]));
        gl.clearColor(0, 0, 0, 0); gl.clear(16640); gl.uniformMatrix4fv(u.M, false, M); gl.uniform3fv(u.E, eye); gl.uniform1f(u.uT, opt.t); gl.uniform1f(u.uPx, cv.height * t / 2 * 1.0); gl.uniform1f(u.uIn, opt.reveal); gl.uniform1f(u.uDay, opt.day); gl.uniform1f(u.uW, o.big || 1.35); gl.uniform1f(u.uFar, opt.far || 1); gl.uniform3fv(u.uF, opt.focus || [0, 0, 0]); gl.drawArrays(0, 0, N)
      },
      project(p) { const c = [0, 1, 2, 3].map(r => M[r] * p[0] + M[4 + r] * p[1] + M[8 + r] * p[2] + M[12 + r]); return { x: (c[0] / c[3] * .5 + .5) * w, y: (.5 - c[1] / c[3] * .5) * h, on: c[3] > 0 } }
    }; S.size(); return S
  };
})();
