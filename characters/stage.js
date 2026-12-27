// Small WebGL2 renderer for the hall. No library.
(() => {
  const VS = `#version 300 es
layout(location=0) in vec3 aPos; layout(location=1) in vec2 aUv; layout(location=2) in vec3 aNor; layout(location=3) in float aCorner;
uniform mat4 uVP; uniform vec3 uLo, uSize, uAt; uniform float uTurn, uScale, uLift;
out vec3 vPos, vNor, vBary, vLocal; out vec2 vUv;
void main() {
  vec3 p = uLo + aPos * uSize; vLocal = p; float c = cos(uTurn), s = sin(uTurn); mat3 r = mat3(c,0,-s, 0,1,0, s,0,c);
  vPos = r * p * uScale + uAt + vec3(0, uLift, 0); vNor = r * aNor; vUv = aUv;
  vBary = vec3(aCorner < .5, abs(aCorner - 1.) < .5, aCorner > 1.5);
  gl_Position = uVP * vec4(vPos, 1);
}`;
  const FS = `#version 300 es
precision highp float;
in vec3 vPos, vNor, vBary, vLocal; in vec2 vUv; out vec4 o;
uniform sampler2D uTex; uniform vec3 uEye, uTint, uRim, uInk; uniform float uKind, uBuild, uGlow, uDim, uLight;
float line(float v, float w) { float d = abs(fract(v - .5) - .5) / fwidth(v); return 1. - smoothstep(w - .5, w + .5, d); }
vec3 lit(vec3 base, vec3 n, vec3 v, float rim) {
  float key = max(dot(n, normalize(vec3(.55, .8, .75))), 0.), side = max(dot(n, normalize(vec3(-.9, .25, .3))), 0.);
  vec3 c = base * (mix(vec3(.20, .17, .16), vec3(.52, .54, .60), n.y * .5 + .5) + key * vec3(1.4, 1.28, 1.12) + side * .35 * uRim) * uLight;
  return c + uRim * pow(1. - max(dot(n, v), 0.), 3.) * rim;
}
vec3 film(vec3 c) { return pow(c * (2.51 * c + .03) / (c * (2.43 * c + .59) + .14), vec3(1. / 2.2)); }
void main() {
  vec3 n = normalize(vNor), v = normalize(uEye - vPos); if (dot(n, v) < 0. && uKind > 1.5) n = -n;
  // The models have some inward-facing normals, so shade mostly by the real face and use the smooth normal only as a softener.
  if (uKind < .5) { vec3 face = normalize(cross(dFdx(vPos), dFdy(vPos))); n = normalize(mix(dot(n, face) < 0. ? -n : n, face, .6)); }
  float r = length(vLocal.xz);
  if (uKind > 2.5) { float a = 1. - smoothstep(.15, 1., r); o = vec4(0, 0, 0, a * a * .62); return; }          // soft shadow on the floor
  if (uKind > 1.5) { vec4 t = texture(uTex, vUv); o = vec4(film(pow(t.rgb, vec3(2.2)) * 1.7) * uDim, 1) * t.a; return; } // flat picture
  if (uKind > .5) {                                                                                              // turntable
    float ring = smoothstep(.02, .0, abs(vLocal.y - .075)) * step(.93, r), top = step(.9, n.y);
    vec3 c = lit(uTint * mix(1., mix(.25, 1., smoothstep(.25, .95, r)), top), n, v, .25) + top * .06 * line(r * 9., 1.);
    o = vec4(mix(film(c), uRim, ring * .95) * uDim, 1); return;
  }
  vec3 tex = pow(texture(uTex, vUv).rgb, vec3(2.2)); float hi = max(tex.r, max(tex.g, tex.b)), sat = hi - min(tex.r, min(tex.g, tex.b));
  vec3 glow = tex * smoothstep(.32, .85, sat) * smoothstep(.4, .9, hi) * uGlow, paint = film(lit(tex * 1.25, n, v, .55) + glow);
  o = vec4(paint * uDim, 1);
}`;
  const make = (gl, type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s)); return s; };
  const unpack = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  // Column-major view and projection for a camera at `eye` looking at `to`.
  function camera(fov, aspect, eye, to, shift = 0) {
    const sub = (a, b) => a.map((x, i) => x - b[i]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], unit = a => { const l = Math.hypot(...a); return a.map(x => x / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    const z = unit(sub(eye, to)), x = unit(cross([0, 1, 0], z)), y = cross(z, x), f = 1 / Math.tan(fov / 2), n = 0.1, r = 40, A = (r + n) / (n - r), B = 2 * r * n / (n - r), m = new Float32Array(16), t = [x, y, z].map(a => -dot(a, eye));
    for (let c = 0; c < 4; c++) { const vx = c < 3 ? x[c] : t[0], vy = c < 3 ? y[c] : t[1], vz = c < 3 ? z[c] : t[2]; m[c * 4] = vx * f / aspect - vz * shift; m[c * 4 + 1] = vy * f; m[c * 4 + 2] = vz * A + (c === 3 ? B : 0); m[c * 4 + 3] = -vz; }
    return m;
  }
  // Round table: a side profile spun into a disc. Same layout as the packed models.
  function table(seg = 72) {
    const prof = [[0, .1, 0, 1], [.95, .1, 0, 1], [.95, .1, .7, .7], [1, .075, 1, 0], [1, .02, 1, 0], [.94, 0, 1, 0]], P = [], N = [], I = [];
    prof.forEach(([r, y, a, b]) => { for (let i = 0; i <= seg; i++) { const t = i / seg * Math.PI * 2; P.push(r * Math.cos(t), y, r * Math.sin(t)); N.push(a * Math.cos(t), b, a * Math.sin(t)); } });
    for (let k = 0; k < prof.length - 1; k++) for (let i = 0; i < seg; i++) { const a = k * (seg + 1) + i, b = a + seg + 1; I.push(a, b, a + 1, a + 1, b, b + 1); }
    return { P, N, U: null, I };
  }
  const quad = (w, h) => ({ P: [-w / 2, 0, 0, w / 2, 0, 0, w / 2, h, 0, -w / 2, h, 0], N: [0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1], U: [0, 1, 1, 1, 1, 0, 0, 0], I: [0, 1, 2, 0, 2, 3] });
  const floor = () => ({ P: [-1, 0, -1, 1, 0, -1, 1, 0, 1, -1, 0, 1], N: [0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], U: null, I: [0, 1, 2, 0, 2, 3] });

  window.Stage = function (canvas) {
    const gl = canvas.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: 'high-performance' }); if (!gl) return null;
    const pr = gl.createProgram(); gl.attachShader(pr, make(gl, gl.VERTEX_SHADER, VS)); gl.attachShader(pr, make(gl, gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(pr)); gl.useProgram(pr);
    const at = {}; for (let i = 0; i < gl.getProgramParameter(pr, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(pr, i).name; at[n] = gl.getUniformLocation(pr, n); }
    gl.enable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    const blank = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, blank); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([255, 255, 255, 255]));
    async function texture(url) { const img = new Image(); img.src = url; await img.decode(); const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); return t; }
    function mesh(attrs, index, count) { const vao = gl.createVertexArray(); gl.bindVertexArray(vao); attrs(); if (index) { gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, index, gl.STATIC_DRAW); } gl.bindVertexArray(null); return { vao, count, indexed: !!index }; }
    const ptr = (i, n, type, norm, stride, off) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, type, norm, stride, off); }, fill = (data) => { gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW); };
    const fit = (lo, hi, size) => { const s = size / Math.max(hi[0] - lo[0], hi[1] - lo[1], (hi[2] - lo[2]) * .9); return { lo: [-(hi[0] - lo[0]) / 2 * s, 0, -(hi[2] - lo[2]) / 2 * s], size: hi.map((h, i) => (h - lo[i]) * s) }; };
    const stage = {
      gl,
      // One packed model. `corners` gives every triangle its own points, needed for the mesh stage.
      async model(d, { size = 1, corners = false } = {}) {
        const raw = unpack(d.bin), split = d.n * 14, tex = await texture(d.tex); let verts = raw.subarray(0, split), index = new Uint16Array(raw.buffer.slice(split)), count = index.length;
        if (corners) { const v = new Uint8Array(count * 14); index.forEach((k, i) => { v.set(verts.subarray(k * 14, k * 14 + 13), i * 14); v[i * 14 + 13] = i % 3; }); verts = v; index = null; }
        const m = mesh(() => { fill(verts); ptr(0, 3, gl.UNSIGNED_SHORT, true, 14, 0); ptr(1, 2, gl.UNSIGNED_SHORT, true, 14, 6); ptr(2, 3, gl.BYTE, true, 14, 10); if (corners) ptr(3, 1, gl.UNSIGNED_BYTE, false, 14, 13); }, index, count);
        return Object.assign(m, { tex, kind: 0 }, fit(d.lo, d.hi, size));
      },
      shape({ P, N, U, I }, kind, tex = blank) { const m = mesh(() => { fill(new Float32Array(P)); ptr(0, 3, gl.FLOAT, false, 0, 0); if (U) { fill(new Float32Array(U)); ptr(1, 2, gl.FLOAT, false, 0, 0); } fill(new Float32Array(N)); ptr(2, 3, gl.FLOAT, false, 0, 0); }, new Uint16Array(I), I.length); return Object.assign(m, { tex, kind, lo: [0, 0, 0], size: [1, 1, 1] }); },
      table: () => stage.shape(table(), 1), shadow: () => stage.shape(floor(), 3), async picture(url, w, h) { return stage.shape(quad(w, h), 2, await texture(url)); },
      resize(w, h, cap = 1.5) { const k = Math.min(devicePixelRatio || 1, cap); canvas.width = Math.round(w * k); canvas.height = Math.round(h * k); gl.viewport(0, 0, canvas.width, canvas.height); stage.aspect = w / h; },
      begin({ fov = .6, eye, to, shift = 0 }) { gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.uniformMatrix4fv(at.uVP, false, camera(fov, stage.aspect, eye, to, shift)); gl.uniform3fv(at.uEye, eye); },
      draw(m, { at: pos = [0, 0, 0], turn = 0, scale = 1, lift = 0, tint = [1, 1, 1], rim = [1, .7, .4], ink = [.13, .1, .08], build = 99, glow = 0, dim = 1, light = 1 } = {}) {
        gl.bindVertexArray(m.vao); gl.bindTexture(gl.TEXTURE_2D, m.tex); gl.uniform3fv(at.uLo, m.lo); gl.uniform3fv(at.uSize, m.size); gl.uniform3fv(at.uAt, pos); gl.uniform3fv(at.uTint, tint); gl.uniform3fv(at.uRim, rim); gl.uniform3fv(at.uInk, ink);
        gl.uniform1f(at.uTurn, turn); gl.uniform1f(at.uScale, scale); gl.uniform1f(at.uLift, lift); gl.uniform1f(at.uKind, m.kind); gl.uniform1f(at.uBuild, build); gl.uniform1f(at.uGlow, glow); gl.uniform1f(at.uDim, dim); gl.uniform1f(at.uLight, light);
        gl.depthMask(m.kind < 3); m.indexed ? gl.drawElements(gl.TRIANGLES, m.count, gl.UNSIGNED_SHORT, 0) : gl.drawArrays(gl.TRIANGLES, 0, m.count); gl.depthMask(true);
      },
    };
    return stage;
  };
})();
