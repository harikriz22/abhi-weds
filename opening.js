/* Opening painting: two drops of colour land on wet paper, meet, and become the couple's portrait.
   One WebGL quad paints over a copy of the portrait and turns clear where it should show, so the picture
   is never read by script (browsers forbid that when the page is opened from a folder). Returns null where WebGL is missing, and the site then opens with a plain fade. */
window.createOpening = (canvas, portrait, frame, drops) => {
  const gl = canvas.getContext('webgl', { antialias: false });
  if (!gl) return null;

  const vertex = 'attribute vec2 p; void main() { gl_Position = vec4(p, 0., 1.); }';
  const fragment = `
    precision highp float;
    uniform sampler2D noise;
    uniform vec2 size;
    uniform float dpr, coverWash, wet, develop, settle;
    uniform vec3 gold, rose;      // x, y, radius
    uniform vec3 splash[6];       // the families' colours, same layout
    uniform vec2 heart;           // between the two faces, where the portrait starts
    uniform vec4 arch;            // x, y, width, height
    const vec3 PAPER = vec3(.984, .969, .941);
    const vec3 GOLD = vec3(.93, .60, .16);
    const vec3 ROSE = vec3(.74, .13, .40);
    const vec3 LEAF = vec3(.42, .58, .26);
    const vec3 KUMKUM = vec3(.80, .22, .15);
    const vec3 PEACOCK = vec3(.16, .50, .53);

    // How much pigment one puddle leaves at p: ragged edge, dark rim, grainy middle
    float puddle(vec2 p, vec3 drop, float unit, vec2 seed) {
      if (drop.z < 1.) return 0.;
      vec4 broad = texture2D(noise, p / (unit * 1.7) + seed);
      vec4 fine = texture2D(noise, p / (unit * .75) + seed.yx);
      float edge = drop.z - length(p - drop.xy) - (broad.r - .5) * drop.z * 1.1 - (fine.g - .5) * drop.z * .22;
      float inside = smoothstep(0., 2.5 + drop.z * .035 * fine.r, edge);
      float rim = exp(-max(edge, 0.) / (unit * .016));
      return inside * clamp(.56 + .3 * rim + (fine.r - .5) * .7 + (fine.b - .5) * .16, .12, .95);
    }

    float archEdge(vec2 p, vec4 box) {
      vec2 q = p - box.xy - box.zw * .5;
      float r = q.y < 0. ? min(260., box.z * .5) : 24.;
      vec2 d = abs(q) - box.zw * .5 + r;
      return length(max(d, 0.)) + min(max(d.x, d.y), 0.) - r;
    }

    void main() {
      vec2 p = vec2(gl_FragCoord.x, size.y * dpr - gl_FragCoord.y) / dpr;
      float unit = min(size.x, size.y);
      vec4 grain = texture2D(noise, p / 300.);
      vec4 broad = texture2D(noise, p / (unit * .9) + .37);

      float g = puddle(p, gold, unit, vec2(.13, .71)) * wet;
      float r = puddle(p, rose, unit, vec2(.52, .29)) * wet;
      if (coverWash > 0.) {
        float corner = length(size) * .23;
        r += puddle(p, vec3(0., 0., corner), unit, vec2(.81, .12)) * coverWash * .5;
        g += puddle(p, vec3(size, corner), unit, vec2(.33, .64)) * coverWash * .6;
      }
      vec3 color = PAPER * mix(vec3(1.), GOLD, g) * mix(vec3(1.), ROSE, r);
      if (splash[0].z > 0.) {
        float leaf = max(puddle(p, splash[0], unit, vec2(.21, .83)), puddle(p, splash[3], unit, vec2(.67, .05))) * wet;
        float kumkum = max(puddle(p, splash[1], unit, vec2(.44, .37)), puddle(p, splash[4], unit, vec2(.91, .58))) * wet;
        float peacock = max(puddle(p, splash[2], unit, vec2(.08, .47)), puddle(p, splash[5], unit, vec2(.75, .22))) * wet;
        color *= mix(vec3(1.), LEAF, leaf) * mix(vec3(1.), KUMKUM, kumkum) * mix(vec3(1.), PEACOCK, peacock);
      }
      color *= 1. - (grain.b - .5) * .03 * (1. - settle);

      float shown = 0.;
      if (develop > 0.) {
        float reach = length((p - heart) / vec2(arch.w)) + (broad.r - .5) * .3 + (grain.g - .5) * .1;
        shown = smoothstep(-.1, .16, develop - reach);
        float ragged = (broad.g - .5) * 70. * (1. - settle);
        shown *= 1. - smoothstep(-1. - 26. * (1. - settle), 1., archEdge(p, arch) + ragged);
      }
      gl_FragColor = vec4(color, 1.) * (1. - shown);
    }`;

  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const corner = gl.getAttribLocation(program, 'p');
  gl.enableVertexAttribArray(corner);
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
  const at = (name) => gl.getUniformLocation(program, name);

  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 256, 256, 0, gl.RGBA, gl.UNSIGNED_BYTE, paperNoise(256));
  gl.uniform1i(at('noise'), 0);

  const picture = new Image();
  picture.src = portrait.src;
  picture.alt = '';
  picture.style.cssText = `position:absolute;left:0;top:0;width:${portrait.naturalWidth}px;height:auto;max-width:none;transform-origin:0 0;visibility:hidden`;
  canvas.before(picture);

  // Seamless noise baked once, so each frame only reads it: broad shapes, ragged edges, paper grain
  function paperNoise(n) {
    let seed = 7;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const out = new Uint8Array(n * n * 4).fill(255);
    [[4, 5], [16, 4], [64, 2]].forEach(([cells, octaves], channel) => {
      const sum = new Float32Array(n * n);
      for (let o = 0; o < octaves; o += 1) {
        const c = cells << o;
        const lattice = Float32Array.from({ length: c * c }, random);
        for (let y = 0; y < n; y += 1) {
          for (let x = 0; x < n; x += 1) {
            const fx = (x * c) / n;
            const fy = (y * c) / n;
            const x0 = Math.floor(fx);
            const y0 = Math.floor(fy);
            const u = (fx - x0) ** 2 * (3 - 2 * (fx - x0));
            const v = (fy - y0) ** 2 * (3 - 2 * (fy - y0));
            const cell = (i, j) => lattice[((y0 + j) % c) * c + ((x0 + i) % c)];
            sum[y * n + x] += ((cell(0, 0) * (1 - u) + cell(1, 0) * u) * (1 - v) + (cell(0, 1) * (1 - u) + cell(1, 1) * u) * v) / 2 ** o;
          }
        }
      }
      const low = sum.reduce((a, b) => Math.min(a, b));
      const high = sum.reduce((a, b) => Math.max(a, b));
      sum.forEach((value, i) => { out[i * 4 + channel] = ((value - low) / (high - low)) * 255; });
    });
    return out;
  }

  // Where the families' colours land (share of the screen) and how big: leaf, kumkum, peacock, then a smaller drop of each
  const SPLASHES = [[0.86, 0.8, 0.17], [0.1, 0.9, 0.12], [0.14, 0.17, 0.17], [0.3, 0.07, 0.05], [0.93, 0.6, 0.06], [0.68, 0.93, 0.06]];
  const END = 11.4; // seconds, with the captions in styles.css

  const smooth = (t, from, to) => {
    const x = Math.min(1, Math.max(0, (t - from) / (to - from)));
    return x * x * (3 - 2 * x);
  };
  const land = (t, from, to) => 1 - (1 - Math.min(1, Math.max(0, (t - from) / (to - from)))) ** 4;
  const mix = (a, b, t) => a.map((value, i) => value + (b[i] - value) * t);

  // seconds < 0 paints the still cover
  function draw(seconds) {
    const W = canvas.clientWidth;
    const H = canvas.clientHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    if (canvas.width !== Math.round(W * dpr) || canvas.height !== Math.round(H * dpr)) {
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
    }

    // The portrait is painted mid-screen, then glides onto the real one in the page
    const height = Math.min(H * 0.68, W * 0.8 * 1.25);
    const start = [(W - height * 0.8) / 2, H * 0.45 - height / 2, height * 0.8, height];
    const f = frame.getBoundingClientRect();
    const i = portrait.getBoundingClientRect();
    const glide = smooth(seconds, 9.8, 11.2);
    const arch = mix(start, [f.left, f.top, f.width, f.height], glide);
    // Same crop as the page image: object-fit cover at 50% 75%
    const k = arch[2] / f.width;
    const box = [arch[0] + (i.left - f.left) * k, arch[1] + (i.top - f.top) * k, i.width * k, i.height * k];
    const s = Math.max(box[2] / portrait.naturalWidth, box[3] / portrait.naturalHeight);
    const w = portrait.naturalWidth * s;
    const h = portrait.naturalHeight * s;

    const small = Math.min(W, H) * 0.25;
    const spread = height * 0.62;
    const [gold, rose] = drops.map((el, n) => {
      const r = el.getBoundingClientRect();
      const radius = land(seconds, 0.4 + n * 1.1, 1.9 + n * 1.1) * small + smooth(seconds, 2.9, 4.9) * (spread - small);
      return [r.left + r.width / 2, r.top + r.height / 2, radius];
    });

    gl.uniform2f(at('size'), W, H);
    gl.uniform1f(at('dpr'), dpr);
    gl.uniform1f(at('coverWash'), 1 - smooth(seconds, 0, 0.8));
    gl.uniform1f(at('wet'), 1 - smooth(seconds, 9.3, 10.7));
    gl.uniform1f(at('develop'), smooth(seconds, 3.5, 5.6) * 1.5);
    gl.uniform1f(at('settle'), smooth(seconds, 9.5, 10.7));
    gl.uniform3fv(at('gold'), gold);
    gl.uniform3fv(at('rose'), rose);
    gl.uniform3fv(at('splash'), SPLASHES.flatMap(([x, y, size], n) => [x * W, y * H, land(seconds, 5.9 + n * 0.22, 7.2 + n * 0.22) * size * Math.sqrt(W * H)]));
    gl.uniform2f(at('heart'), arch[0] + arch[2] * 0.56, arch[1] + arch[3] * 0.58);
    gl.uniform4fv(at('arch'), arch);
    picture.style.transform = `translate(${box[0] + (box[2] - w) * 0.5}px, ${box[1] + (box[3] - h) * 0.75}px) scale(${s})`;
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  const still = () => draw(-1);
  still();
  window.addEventListener('resize', still);

  return {
    play(done) {
      window.removeEventListener('resize', still);
      picture.style.visibility = 'visible';
      const began = performance.now();
      const step = (now) => {
        if (!canvas.isConnected) return; // skipped
        const seconds = Math.max(0, (now - began) / 1000);
        draw(seconds);
        if (seconds < END) requestAnimationFrame(step);
        else done();
      };
      requestAnimationFrame(step);
    },
  };
};
