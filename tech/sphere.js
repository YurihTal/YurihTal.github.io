/* The JARVIS sphere, drawn with WebGL2. © Yuri Hlebanja. Built from the JARVIS 2.0 source; do not edit by hand. */

function ink(token) {
  const hex = getComputedStyle(document.documentElement).getPropertyValue(token).trim();
  const value = Number.parseInt(hex.slice(1), 16) || 0;
  return [(value >> 16) / 255, (value >> 8 & 255) / 255, (value & 255) / 255];
}
function wash(token, alpha) {
  const part = (value) => Math.round(value * 255).toString(16).padStart(2, "0");
  return `#${[...ink(token), alpha].map(part).join("")}`;
}

function dice(seed) {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
}
function drawBackdrop(canvas, width, height, ratio, { x, y, r, floorY }) {
  canvas.width = Math.max(1, Math.round(width * ratio));
  canvas.height = Math.max(1, Math.round(height * ratio));
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.scale(ratio, ratio);
  const roll = dice(85);
  const light = (cx, cy, radius, alpha) => {
    const fill = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
    fill.addColorStop(0, wash("--glow", alpha));
    fill.addColorStop(0.45, wash("--glow", alpha * 0.35));
    fill.addColorStop(1, wash("--glow", 0));
    ctx.fillStyle = fill;
    ctx.fillRect(0, 0, width, height);
  };
  light(x, y, r * 2.8, 0.42);
  light(x, floorY, r * 2.4, 0.3);
  const arc = (radius, alpha, from = 0, to = 1, thick = 1) => {
    ctx.strokeStyle = wash("--line-hot", alpha);
    ctx.lineWidth = thick;
    ctx.beginPath();
    ctx.arc(x, y, r * radius, from * 2 * Math.PI, to * 2 * Math.PI);
    ctx.stroke();
  };
  arc(1.22, 0.35);
  arc(1.36, 0.22);
  arc(1.36, 0.6, 0.56, 0.68, 2);
  arc(1.36, 0.6, 0.93, 1.02, 2);
  arc(1.62, 0.16);
  arc(1.92, 0.12);
  arc(1.92, 0.4, 0.62, 0.7, 2);
  ctx.strokeStyle = wash("--line-hot", 0.32);
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let i = 0; i < 120; i++) {
    const a = i / 120 * 2 * Math.PI;
    const long = i % 10 === 0 ? 0.09 : 0.035;
    ctx.moveTo(x + Math.cos(a) * r * 1.62, y + Math.sin(a) * r * 1.62);
    ctx.lineTo(x + Math.cos(a) * r * (1.62 + long), y + Math.sin(a) * r * (1.62 + long));
  }
  ctx.stroke();
  const trace = (fromX, fromY, dx, dy, run) => {
    const bend = Math.min(Math.abs(dx), Math.abs(dy)) || 0;
    ctx.beginPath();
    ctx.moveTo(fromX, fromY);
    ctx.lineTo(fromX + dx - Math.sign(dx) * bend, fromY);
    ctx.lineTo(fromX + dx, fromY + dy);
    ctx.lineTo(fromX + dx, fromY + dy + Math.sign(dy || 1) * run);
    ctx.stroke();
    ctx.fillRect(fromX + dx - 1.5, fromY + dy + Math.sign(dy || 1) * run - 1.5, 3, 3);
  };
  ctx.fillStyle = wash("--cyan", 0.5);
  for (let i = 0; i < 9; i++) {
    ctx.strokeStyle = wash("--line-hot", 0.14 + roll() * 0.16);
    trace(width, height * (0.06 + roll() * 0.6), -(12 + roll() * width * 0.09), (roll() - 0.3) * 40, 8 + roll() * 40);
    trace(width * (0.3 + roll() * 0.6), 0, (roll() - 0.5) * 60, 6 + roll() * 24, roll() * 26);
  }
  for (let i = 0; i < 150; i++) {
    const near = roll();
    ctx.fillStyle = wash(near > 0.9 ? "--text" : "--cyan", 0.15 + near * 0.5);
    const dot = near > 0.93 ? 1.8 : 1;
    ctx.fillRect(roll() * width, roll() * height * 0.95, dot, dot);
  }
  const shade = ctx.createLinearGradient(0, 0, width * 0.4, 0);
  shade.addColorStop(0, wash("--panel", 0.85));
  shade.addColorStop(1, wash("--panel", 0));
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, width * 0.4, height);
}

function floorDisc(size = 1024) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;
  const half = size / 2;
  ctx.translate(half, half);
  const pool = ctx.createRadialGradient(0, 0, 0, 0, 0, half);
  pool.addColorStop(0, wash("--text", 0.95));
  pool.addColorStop(0.09, wash("--cyan-hot", 0.85));
  pool.addColorStop(0.24, wash("--glow", 0.55));
  pool.addColorStop(0.6, wash("--glow", 0.12));
  pool.addColorStop(1, wash("--glow", 0));
  ctx.fillStyle = pool;
  ctx.fillRect(-half, -half, size, size);
  const ring = (at, wide, alpha, pieces = 1, gap = 0, turn = 0) => {
    ctx.strokeStyle = wash("--cyan-hot", alpha);
    ctx.lineWidth = wide * half;
    const piece = Math.PI * 2 / pieces;
    for (let i = 0; i < pieces; i++) {
      ctx.beginPath();
      ctx.arc(0, 0, at * half, turn + i * piece, turn + (i + 1 - gap) * piece);
      ctx.stroke();
    }
  };
  ring(0.18, 0.012, 0.9);
  ring(0.27, 0.02, 0.5, 24, 0.35);
  ring(0.34, 8e-3, 0.9);
  ring(0.43, 0.045, 0.32, 5, 0.12, 0.4);
  ring(0.47, 8e-3, 0.85);
  ring(0.56, 0.02, 0.6, 72, 0.5);
  ring(0.62, 6e-3, 0.7);
  ring(0.7, 0.05, 0.24, 7, 0.22, 1.1);
  ring(0.745, 9e-3, 0.75);
  ring(0.84, 0.018, 0.42, 120, 0.6);
  ring(0.9, 6e-3, 0.55);
  ring(0.965, 0.02, 0.25, 9, 0.3, 0.2);
  return canvas;
}

var STILL = ["starting", "stopped", "offline", "error"];
var wave = (seconds, hz) => Math.sin(seconds * hz * 2 * Math.PI);
function look(now) {
  const { state, manual, seconds, level } = now;
  const still = STILL.includes(state);
  const base = {
    tone: state === "stopped" ? "err" : still && state !== "starting" || manual ? "warn" : "glow",
    wire: still ? 0.7 : 1,
    rim: 1,
    gold: still ? 0.6 : 1,
    ripple: 0,
    turn: still ? 0 : 1,
    orbits: still ? 0 : 1
  };
  switch (state) {
    case "idle":
      return { ...base, wire: 1 + 0.06 * wave(seconds, 1 / 6) };
    case "listening":
      return { ...base, rim: 1 + 1.2 * level };
    case "thinking":
      return { ...base, wire: 1 + 0.35 * wave(seconds, 0.6), orbits: 2 };
    case "executing":
      return { ...base, gold: 1.7, orbits: 2 };
    case "speaking":
      return { ...base, ripple: level };
    default:
      return base;
  }
}
var rest = { seconds: 0, angle: 0, phase: 0, level: 0 };
var TURN = 2 * Math.PI / 40;
var ORBIT = 2 * Math.PI / 14;
var LOOK_DT_MAX = 0.1;
function advance(motion, now, dt, level) {
  const step = Math.min(dt, LOOK_DT_MAX);
  return {
    seconds: motion.seconds + step,
    angle: motion.angle + TURN * now.turn * step,
    phase: motion.phase + ORBIT * now.orbits * step,
    level: smooth(motion.level, level, step)
  };
}
function smooth(from, to, dt) {
  return to + (from - to) * Math.exp(-dt / 0.12);
}
function icosphere(splits) {
  const g = (1 + Math.sqrt(5)) / 2;
  const unit = ([x, y, z]) => {
    const l = Math.hypot(x, y, z);
    return [x / l, y / l, z / l];
  };
  const corners = [
    [-1, g, 0],
    [1, g, 0],
    [-1, -g, 0],
    [1, -g, 0],
    [0, -1, g],
    [0, 1, g],
    [0, -1, -g],
    [0, 1, -g],
    [g, 0, -1],
    [g, 0, 1],
    [-g, 0, -1],
    [-g, 0, 1]
  ];
  const points = corners.map(unit);
  let faces = [
    [0, 11, 5],
    [0, 5, 1],
    [0, 1, 7],
    [0, 7, 10],
    [0, 10, 11],
    [1, 5, 9],
    [5, 11, 4],
    [11, 10, 2],
    [10, 7, 6],
    [7, 1, 8],
    [3, 9, 4],
    [3, 4, 2],
    [3, 2, 6],
    [3, 6, 8],
    [3, 8, 9],
    [4, 9, 5],
    [2, 4, 11],
    [6, 2, 10],
    [8, 6, 7],
    [9, 8, 1]
  ];
  const point = (i) => points[i];
  for (let split = 0; split < splits; split++) {
    const middles = /* @__PURE__ */ new Map();
    const middle = (a, b) => {
      const key = a < b ? `${a} ${b}` : `${b} ${a}`;
      let found = middles.get(key);
      if (found === void 0) {
        const [p, q] = [point(a), point(b)];
        found = points.push(unit([p[0] + q[0], p[1] + q[1], p[2] + q[2]])) - 1;
        middles.set(key, found);
      }
      return found;
    };
    faces = faces.flatMap(([a, b, c]) => {
      const [x, y, z] = [middle(a, b), middle(b, c), middle(c, a)];
      return [[a, x, z], [b, y, x], [c, z, y], [x, y, z]];
    });
  }
  const edges = [];
  const seen = /* @__PURE__ */ new Set();
  for (const [a, b, c] of faces) {
    for (const [p, q] of [
      [a, b],
      [b, c],
      [c, a]
    ]) {
      const key = p < q ? `${p} ${q}` : `${q} ${p}`;
      if (seen.has(key)) continue;
      seen.add(key);
      edges.push(...point(p), ...point(q));
    }
  }
  return { points: new Float32Array(points.flat()), edges: new Float32Array(edges) };
}
function orbit(radius, squash, roll, pieces) {
  const depth = Math.sqrt(1 - squash * squash);
  const at = (turn) => {
    const a = turn * 2 * Math.PI;
    const [x, y, z] = [Math.cos(a), Math.sin(a) * squash, Math.sin(a) * depth];
    const [c, s] = [Math.cos(roll), Math.sin(roll)];
    return [radius * (x * c - y * s), radius * (x * s + y * c), radius * z];
  };
  return new Float32Array(
    Array.from({ length: pieces }, (_, i) => [
      ...at(i / pieces),
      ...at((i + 1) / pieces),
      i / pieces
    ]).flat()
  );
}
function particles(count, random) {
  return new Float32Array(
    Array.from({ length: count }, () => {
      const out = 1.02 + 1.1 * random() ** 1.6;
      return [random() * 2 * Math.PI, out, (random() * 2 - 1) * 1.25, 0.02 + 0.06 * random()];
    }).flat()
  );
}

var HEAD = `#version 300 es
precision highp float;
uniform vec2 size, centre;
uniform float scale, ratio;
`;
var PLACE = `
vec4 place(vec2 px) { return vec4(px / size * vec2(2, -2) + vec2(-1, 1), 0, 1); }
`;
var LINE = `${HEAD}${PLACE}
uniform vec2 turn, tip;
uniform float thick;
in vec3 a, b;
in float u;
in vec2 corner;
out vec3 spot;
out float side, round;
vec3 pose(vec3 p) {
  p = vec3(p.x * turn.x + p.z * turn.y, p.y, p.z * turn.x - p.x * turn.y);
  return vec3(p.x, p.y * tip.x - p.z * tip.y, p.z * tip.x + p.y * tip.y);
}
void main() {
  vec3 p = pose(a), q = pose(b);
  vec2 from = centre + p.xy * vec2(scale, -scale), to = centre + q.xy * vec2(scale, -scale);
  vec2 along = to - from;
  vec2 across = length(along) > 0. ? normalize(vec2(-along.y, along.x)) : vec2(0);
  side = corner.y * (thick * .5 + 1.);
  spot = mix(p, q, corner.x);
  round = u;
  gl_Position = place(mix(from, to, corner.x) + across * side);
}`;
var EDGE_INK = `${HEAD}
uniform float thick, gain;
uniform vec3 far, near;
in vec3 spot;
in float side, round;
out vec4 color;
void main() {
  float front = spot.z * .5 + .5;
  float line = smoothstep(thick * .5 + 1., thick * .5 - .5, abs(side));
  // quieter in the middle, where the name stands
  float a = line * mix(.10, .85, front * front) * mix(.45, 1., smoothstep(.2, .9, length(spot.xy))) * gain;
  color = vec4(mix(far, near, front * front) * a, a * .6);
}`;
var ORBIT_INK = `${HEAD}
uniform float thick, gain, phase, front;
uniform vec3 near;
in vec3 spot;
in float side, round;
out vec4 color;
void main() {
  if (spot.z * front < 0.) discard;
  // two lights run along it, each with a soft head and a long tail
  float one = fract(phase - round), two = fract(phase + .5 - round);
  float light = pow(1. - one, 6.) * smoothstep(0., .03, one) + pow(1. - two, 10.) * smoothstep(0., .03, two) * .7;
  float core = smoothstep(thick * .22 + 1., thick * .22 - .5, abs(side));
  float halo = pow(max(0., 1. - abs(side) / (thick * .5)), 3.) * .35;
  float a = (core * (.7 + light) + halo * (.6 + 1.6 * light)) * gain * mix(.5, 1., step(0., front));
  color = vec4(mix(near, vec3(1), core * light * .55) * a, min(1., core * .9 + a * .2));
}`;
var NODE = `${HEAD}${PLACE}
uniform vec2 turn, tip;
in vec3 a;
out float bright;
void main() {
  vec3 p = vec3(a.x * turn.x + a.z * turn.y, a.y, a.z * turn.x - a.x * turn.y);
  p = vec3(p.x, p.y * tip.x - p.z * tip.y, p.z * tip.x + p.y * tip.y);
  bright = pow(p.z * .5 + .5, 2.) * mix(.35, 1., smoothstep(.2, .9, length(p.xy)));
  gl_Position = place(centre + p.xy * vec2(scale, -scale));
  gl_PointSize = (2. + 3. * bright) * ratio;
}`;
var DUST = `${HEAD}${PLACE}
uniform float clock;
in vec4 a;
out float bright;
void main() {
  float at = a.x + clock * a.w;
  bright = (.35 + .65 * abs(sin(at * 5. + clock * .4))) * mix(1., .35, smoothstep(1., 2., a.y));
  gl_Position = place(centre + vec2(cos(at) * a.y, -a.z) * scale);
  gl_PointSize = (2.5 + 4. * fract(a.x * 7.)) * ratio;
}`;
var DOT_INK = `${HEAD}
uniform vec3 near;
uniform float gain;
in float bright;
out vec4 color;
void main() {
  float d = length(gl_PointCoord - .5) * 2.;
  float a = (pow(max(0., 1. - d), 2.) + smoothstep(.4, .1, d) * .6) * bright * gain;
  color = vec4(mix(near, vec3(1), .4) * a, 0);
}`;
var BOX = `${HEAD}${PLACE}
uniform vec4 box;
in vec2 corner;
out vec2 at;
void main() {
  at = vec2(corner.x * 2. - 1., corner.y);
  gl_Position = place(box.xy + at * box.zw);
}`;
var GLOW_INK = `${HEAD}
uniform vec3 body, rim, near;
uniform float gain, ripple, clock;
in vec2 at;
out vec4 color;
void main() {
  float d = length(at) * 1.6;
  float inside = smoothstep(1.01, .99, d);
  float edge = exp(-abs(d - 1.) * 42.) * 1.1 + exp(-abs(d - 1.) * 7.) * .5;
  float fall = smoothstep(1.6, 1., d);
  float rings = pow(max(0., sin((d - clock * .9) * 26.)), 6.) * ripple * smoothstep(1.5, .3, d);
  vec3 light = rim * edge * gain * fall + mix(near, vec3(1), .15) * exp(-abs(d - 1.) * 70.) * .5 * gain
    + rim * inside * (.06 + d * d * d * .34) + near * rings * .6;
  color = vec4(body * inside * .62 + light, min(1., inside * .62 + edge * fall * .7));
}`;
var BEAM_INK = `${HEAD}
uniform vec3 rim;
uniform float gain;
in vec2 at;
out vec4 color;
void main() {
  float down = at.y * .5 + .5;
  float x = abs(at.x);
  float foot = pow(down, 5.);
  float thin = exp(-x * 60.) * 1.1 + exp(-x * mix(22., 7., foot)) * .5 + exp(-x * 3.5) * .22 * foot;
  float a = thin * mix(.16, 1., foot) * smoothstep(0., .15, down) * smoothstep(1., .96, down) * gain;
  color = vec4(mix(rim, vec3(1), exp(-x * 60.) * .6) * a, 0);
}`;
var FLOOR_INK = `${HEAD}
uniform sampler2D disc;
uniform vec2 turn;
uniform float gain;
in vec2 at;
out vec4 color;
void main() {
  if (dot(at, at) > 1.) discard;
  vec2 p = vec2(at.x * turn.x + at.y * turn.y, at.y * turn.x - at.x * turn.y);
  color = texture(disc, p * .5 + .5) * gain * mix(.45, 1., at.y * .5 + .5);
}`;
var LIGHTS = 400;
var ORBITS = [
  { shape: orbit(1.62, 0.44, -0.6, 160), ink: "gold", speed: 1 },
  { shape: orbit(1.78, 0.2, 0.16, 160), ink: "wire", speed: -0.7 }
];
function build(gl, canvas, disc, own) {
  const shader = (type, source) => {
    const made = own(gl.createShader(type), (it) => gl.deleteShader(it));
    gl.shaderSource(made, source);
    gl.compileShader(made);
    return made;
  };
  const program = (vertex, fragment) => {
    const made = own(gl.createProgram(), (it) => gl.deleteProgram(it));
    gl.attachShader(made, shader(gl.VERTEX_SHADER, vertex));
    gl.attachShader(made, shader(gl.FRAGMENT_SHADER, fragment));
    gl.linkProgram(made);
    if (!gl.getProgramParameter(made, gl.LINK_STATUS) && !gl.isContextLost()) {
      throw new Error(gl.getProgramInfoLog(made) ?? "a program did not link");
    }
    const places = /* @__PURE__ */ new Map();
    return {
      made,
      set(values) {
        for (const [name, value] of Object.entries(values)) {
          if (!places.has(name)) places.set(name, gl.getUniformLocation(made, name));
          const place2 = places.get(name) ?? null;
          const list = typeof value === "number" ? [value] : value;
          if (list.length === 1) gl.uniform1fv(place2, list);
          else if (list.length === 2) gl.uniform2fv(place2, list);
          else if (list.length === 3) gl.uniform3fv(place2, list);
          else gl.uniform4fv(place2, list);
        }
      }
    };
  };
  const buffer = (data) => {
    const made = own(gl.createBuffer(), (it) => gl.deleteBuffer(it));
    gl.bindBuffer(gl.ARRAY_BUFFER, made);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    return made;
  };
  const read = (made, fields, stride, each) => {
    for (const [name, size, offset] of fields) {
      const place2 = gl.getAttribLocation(made, name);
      if (place2 < 0) continue;
      gl.enableVertexAttribArray(place2);
      gl.vertexAttribPointer(place2, size, gl.FLOAT, false, stride * 4, offset * 4);
      gl.vertexAttribDivisor(place2, each);
    }
  };
  const strip = buffer(new Float32Array([0, -1, 1, -1, 0, 1, 1, 1]));
  const strips = (use, data, fields = [], stride = 0) => {
    const array = own(gl.createVertexArray(), (it) => gl.deleteVertexArray(it));
    gl.bindVertexArray(array);
    if (data) {
      buffer(data);
      read(use.made, fields, stride, 1);
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, strip);
    read(use.made, [["corner", 2, 0]], 0, 0);
    const count = data ? data.length / stride : 1;
    return () => {
      gl.bindVertexArray(array);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, count);
    };
  };
  const points = (use, data, size) => {
    const array = own(gl.createVertexArray(), (it) => gl.deleteVertexArray(it));
    gl.bindVertexArray(array);
    buffer(data);
    read(use.made, [["a", size, 0]], 0, 0);
    return () => {
      gl.bindVertexArray(array);
      gl.drawArrays(gl.POINTS, 0, data.length / size);
    };
  };
  const ball = icosphere(3);
  const edge = program(LINE, EDGE_INK);
  const ring = program(LINE, ORBIT_INK);
  const node = program(NODE, DOT_INK);
  const dust = program(DUST, DOT_INK);
  const glow = program(BOX, GLOW_INK);
  const beam = program(BOX, BEAM_INK);
  const floor = program(BOX, FLOOR_INK);
  const ends = [["a", 3, 0], ["b", 3, 3]];
  const drawEdges = strips(edge, ball.edges, ends, 6);
  const rings = ORBITS.map(({ shape, ink: name, speed }) => ({
    draw: strips(ring, shape, [...ends, ["u", 1, 6]], 7),
    name,
    speed
  }));
  const drawNodes = points(node, ball.points, 3);
  const drawDust = points(dust, particles(LIGHTS, Math.random), 4);
  const drawGlow = strips(glow);
  const drawBeam = strips(beam);
  const drawFloor = strips(floor);
  gl.bindTexture(
    gl.TEXTURE_2D,
    own(gl.createTexture(), (it) => gl.deleteTexture(it))
  );
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, disc);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  const colors = {
    glow: ink("--glow"),
    warn: ink("--warn"),
    err: ink("--err"),
    near: ink("--cyan-hot"),
    wire: ink("--line-hot"),
    gold: ink("--ring-gold"),
    body: ink("--panel")
  };
  const tilt = [Math.cos(0.35), Math.sin(0.35)];
  let frame = { size: [1, 1], centre: [0, 0], scale: 1, ratio: 1 };
  let place = null;
  const pick = (which, values) => {
    gl.useProgram(which.made);
    which.set({ ...frame, ...values });
  };
  return {
    resize(width, height, ratio, layout) {
      canvas.width = Math.max(1, Math.round(width * ratio));
      canvas.height = Math.max(1, Math.round(height * ratio));
      gl.viewport(0, 0, canvas.width, canvas.height);
      place = layout;
      frame = {
        size: [canvas.width, canvas.height],
        centre: [layout.x * ratio, layout.y * ratio],
        scale: layout.r * ratio,
        ratio
      };
    },
    draw(look2, motion, lively) {
      if (!place || gl.isContextLost()) return;
      const { ratio } = frame;
      const rim = colors[look2.tone];
      const turn = [Math.cos(motion.angle), Math.sin(motion.angle)];
      const slow = [Math.cos(motion.angle * 0.5), Math.sin(motion.angle * 0.5)];
      const box = (x, y, w, h) => [x, y, w, h].map((n) => n * ratio);
      const flicker = lively ? 1 + 0.07 * Math.sin(motion.seconds * 9) * Math.sin(motion.seconds * 5.3) : 1;
      const rounds = (front) => {
        for (const { draw, name, speed } of rings) {
          const gain = name === "gold" ? look2.gold : look2.wire * 0.8;
          pick(ring, { near: colors[name], gain, front, phase: motion.phase * speed * 0.16, thick: 9 * ratio, turn: [1, 0], tip: [1, 0] });
          draw();
        }
      };
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      pick(floor, {
        box: box(place.x, place.floorY, place.floorX, place.floorHeight),
        turn: slow,
        gain: look2.rim
      });
      drawFloor();
      pick(beam, {
        box: box(place.x, place.floorY / 2, place.r * 0.9, place.floorY / 2),
        rim,
        gain: flicker
      });
      drawBeam();
      rounds(-1);
      pick(glow, { box: box(place.x, place.y, place.r * 1.6, place.r * 1.6), body: colors.body, rim, near: look2.tone === "glow" ? colors.near : rim, gain: look2.rim, ripple: look2.ripple, clock: motion.seconds });
      drawGlow();
      pick(edge, {
        turn,
        tip: tilt,
        thick: ratio,
        gain: look2.wire,
        far: colors.glow,
        near: colors.wire
      });
      drawEdges();
      pick(node, { turn, tip: tilt, near: colors.near, gain: look2.wire });
      drawNodes();
      if (lively) {
        pick(dust, { clock: motion.seconds, near: colors.near, gain: 0.8 });
        drawDust();
      }
      rounds(1);
    }
  };
}
function createSphere(canvas, disc) {
  const gl = canvas.getContext("webgl2", { antialias: false, powerPreference: "low-power" });
  if (!gl) return null;
  const removals = [];
  const own = (thing, remove) => {
    removals.push(() => remove(thing));
    return thing;
  };
  const dispose = () => {
    removals.splice(0).forEach((remove) => remove());
    canvas.width = 1;
    canvas.height = 1;
  };
  try {
    return { ...build(gl, canvas, disc, own), dispose };
  } catch (err) {
    console.error("the sphere cannot be drawn:", err);
    dispose();
    return null;
  }
}

var FRAME_MS = 1e3 / 30;
function startSphere(box, options) {
  const under = document.createElement("canvas");
  const over = document.createElement("canvas");
  box.append(under, over);
  let painter = createSphere(over, floorDisc());
  let state = "idle";
  let motion = { ...rest, angle: 0.6, phase: 1.1, seconds: 2 };
  let frame = 0;
  let last = 0;
  let onScreen = true;
  const paint = (dt, lively) => {
    const now = look({ state, manual: false, seconds: motion.seconds, level: 0 });
    motion = advance(motion, now, dt, 0);
    painter?.draw(now, motion, lively);
  };
  const fit = () => {
    const { clientWidth: w, clientHeight: h } = box;
    if (!w || !h) return;
    const ratio = Math.min(1.5, window.devicePixelRatio || 1);
    const r = Math.min(w / 3.75, h * 0.265);
    const layout = { x: w / 2, y: h * 0.48, r, floorY: h * 0.88, floorX: r * 2.1, floorHeight: r * 0.42 };
    drawBackdrop(under, w, h, ratio, layout);
    painter?.resize(w, h, ratio, layout);
    box.style.setProperty("--r", `${r}px`);
    paint(0, true);
  };
  const tick = (at) => {
    frame = requestAnimationFrame(tick);
    if (at - last < FRAME_MS - 4) return;
    const dt = last ? (at - last) / 1e3 : 0;
    last = at;
    paint(dt, true);
  };
  const update = () => {
    cancelAnimationFrame(frame);
    last = 0;
    if (options.still() || state === "stopped" || document.hidden || !onScreen || !painter) paint(0, !options.still());
    else frame = requestAnimationFrame(tick);
  };
  new ResizeObserver(fit).observe(box);
  new IntersectionObserver(([entry]) => {
    onScreen = !!entry?.isIntersecting;
    update();
  }).observe(box);
  document.addEventListener("visibilitychange", update);
  over.addEventListener("webglcontextlost", (event) => event.preventDefault());
  over.addEventListener("webglcontextrestored", () => {
    painter = createSphere(over, floorDisc());
    fit();
    update();
  });
  fit();
  update();
  return {
    set(next) {
      state = next;
      update();
    },
    update
  };
}
export {
  startSphere
};
