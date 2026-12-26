// Renders the desk lamp and clock to public/images/desk/ with the installed Chrome: a small path
// tracer, run here once, so the site itself only loads pictures. Set CHROME_PATH if Chrome is
// elsewhere. Takes about a minute.
//
//   npm run render:desk            everything
//   npm run render:desk -- clock   only the pictures whose names start so
//
// The lamp is traced twice, by room light and by its own bulb, so switching it on is a real change
// of light. lamp-desk is where the bulb's light lands on the wood, used as a mask by desk.ts.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = path.join(root, 'public/images/desk');
const only = process.argv[2];

const shader = /* glsl */ `#version 300 es
precision highp float;
precision highp int;
uniform sampler2D before;
uniform vec4 view; // Left, bottom, width and height of the picture, in units of the drawing.
uniform vec2 size;
uniform int frame, scene, mode;
out vec4 result;

const float PI = 3.14159265;
const float PITCH = 0.2443; // 14 degrees down, as the desk is seen.
const int LAMP = 0, CLOCK = 1;
const int ROOM = 0, BULB = 1, ON_DESK = 2, GLASS = 3;
const float WALL_Z = -300.0; // As deep as the desk looks on the page.

uint seed;
float rnd() {
  seed = seed * 747796405u + 2891336453u;
  uint w = ((seed >> ((seed >> 28u) + 4u)) ^ seed) * 277803737u;
  return float((w >> 22u) ^ w) / 4294967295.0;
}

/* ---------- Shapes ---------- */
float disc(vec3 p, float r, float h, float round) {
  vec2 d = vec2(length(p.xz) - r + round, abs(p.y) - h + round);
  return min(max(d.x, d.y), 0.0) + length(max(d, 0.0)) - round;
}
float rod(vec3 p, vec3 a, vec3 b, float r) {
  vec3 pa = p - a, ba = b - a;
  return length(pa - ba * clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0)) - r;
}
float bezier(vec2 pos, vec2 A, vec2 B, vec2 C) {
  vec2 a = B - A, b = A - 2.0 * B + C, c = a * 2.0, d = A - pos;
  float kk = 1.0 / dot(b, b), kx = kk * dot(a, b), ky = kk * (2.0 * dot(a, a) + dot(d, b)) / 3.0, kz = kk * dot(d, a);
  float p = ky - kx * kx, q = kx * (2.0 * kx * kx - 3.0 * ky) + kz, h = q * q + 4.0 * p * p * p;
  if (h >= 0.0) {
    h = sqrt(h);
    vec2 x = (vec2(h, -h) - q) / 2.0;
    vec2 uv = sign(x) * pow(abs(x), vec2(1.0 / 3.0));
    float t = clamp(uv.x + uv.y - kx, 0.0, 1.0);
    vec2 v = d + (c + b * t) * t;
    return length(v);
  }
  float z = sqrt(-p), v = acos(clamp(q / (p * z * 2.0), -1.0, 1.0)) / 3.0, m = cos(v), n = sin(v) * 1.732050808;
  vec2 t = clamp(vec2(m + m, -n - m) * z - kx, 0.0, 1.0);
  vec2 e = d + (c + b * t.x) * t.x, f = d + (c + b * t.y) * t.y;
  return sqrt(min(dot(e, e), dot(f, f)));
}

const int ENAMEL = 1, STEEL = 2, DARK = 3, WHITE = 4, GLOBE = 5, BRASS = 6, DIAL = 7, SATIN = 8;
void add(inout vec2 best, float d, int id) { if (d < best.x) best = vec2(d, float(id)); }

/* ---------- Lamp: 240 units square, standing on y = 0 ---------- */
const vec3 FOOT = vec3(72, 0, 0), LOW = vec3(72, 20, 0), ELBOW = vec3(36, 105, 0), HEAD = vec3(130, 184, 0);
const vec3 AXIS = vec3(0.411, -0.791, 0.453);
const vec3 BULB_AT = HEAD + AXIS * 55.0;
const float BULB_R = 12.5;

float knob(vec3 p, vec3 at, float r, float from, float to) {
  vec3 q = p - at;
  float a = atan(q.y, q.x);
  return disc(vec3(q.x, q.z - (from + to) * 0.5, q.y), r + 0.25 * sin(a * 22.0), (to - from) * 0.5, 0.9);
}
float plate(vec3 p, vec3 at, vec2 dir, float len, float r, float z) {
  vec2 q = p.xy - at.xy;
  float d = length(q - dir * clamp(dot(q, dir), -len, len)) - r;
  vec2 w = vec2(d, abs(abs(p.z - at.z) - z) - 0.75);
  return min(max(w.x, w.y), 0.0) + length(max(w, 0.0)) - 0.25;
}
vec2 lamp(vec3 p, bool globe) {
  vec2 best = vec2(1e5, 0);
  // Weighted base on a thin felt pad: heavy, domed, with a rolled edge.
  vec3 q = p - FOOT;
  float dome = 1.6 * (1.0 - smoothstep(0.0, 44.0, length(q.xz)));
  add(best, disc(q - vec3(0, 6.2 + dome * 0.5, 0), 46.0, 5.2 + dome * 0.5, 4.2), ENAMEL);
  add(best, disc(q - vec3(0, 0.6, 0), 42.0, 0.7, 0.2), DARK);
  add(best, disc(q - vec3(0, 13.4, 0), 10.5, 1.6, 0.7), STEEL);
  add(best, disc(q - vec3(0, 15.5, 0), 6.0, 5.0, 0.8), STEEL);

  // Two pairs of rods, held between plates and clamped by knobs.
  vec2 one = normalize((ELBOW - LOW).xy), two = normalize((HEAD - ELBOW).xy);
  vec3 s1 = vec3(-one.y, one.x, 0) * 5.0, s2 = vec3(-two.y, two.x, 0) * 5.0;
  float rods = min(rod(p, LOW + s1, ELBOW + s1, 2.3), rod(p, LOW - s1, ELBOW - s1, 2.3));
  rods = min(rods, min(rod(p, ELBOW + s2, HEAD + s2, 2.3), rod(p, ELBOW - s2, HEAD - s2, 2.3)));
  add(best, rods, STEEL);
  add(best, plate(p, LOW, vec2(-one.y, one.x), 5.0, 4.6, 3.4), STEEL);
  add(best, plate(p, ELBOW, normalize(one + two), 6.5, 6.2, 3.4), STEEL);
  add(best, plate(p, HEAD, vec2(-two.y, two.x), 5.0, 5.0, 3.4), STEEL);
  add(best, knob(p, LOW, 4.6, 4.0, 9.0), DARK);
  add(best, knob(p, ELBOW, 5.8, 4.0, 11.0), DARK);
  add(best, knob(p, HEAD, 4.8, 4.0, 10.0), DARK);
  add(best, knob(p, ELBOW, 2.0, 10.6, 11.8), STEEL);

  // The balancing spring, hooked between the lower rods.
  vec3 dir = vec3(one, 0), rel = p - (LOW + dir * 18.0);
  float along = dot(rel, dir), span = 40.0;
  vec3 off = rel - dir * along;
  float ang = atan(off.z, dot(off, vec3(-one.y, one.x, 0)));
  float turn = mod(along + ang * 1.9 / (2.0 * PI), 1.9) - 0.95;
  float coil = max(length(vec2(length(off) - 2.6, turn)) - 0.62, abs(along - span * 0.5) - span * 0.5);
  add(best, coil * 0.8, STEEL);
  add(best, rod(p, LOW, LOW + dir * 20.0, 0.6), STEEL);
  add(best, rod(p, LOW + dir * 57.0, ELBOW, 0.6), STEEL);

  // Spun shade: a thin shell with a rolled rim, and a vented cap over the socket.
  vec3 h = p - HEAD;
  float t = dot(h, AXIS);
  vec3 radial = h - AXIS * t;
  float r = length(radial);
  float shell = bezier(vec2(r, t), vec2(14.0, 2.0), vec2(21.0, 29.0), vec2(45.0, 60.0)) - 0.85;
  add(best, shell, ENAMEL);
  add(best, length(vec2(r - 45.2, t - 60.3)) - 1.55, ENAMEL);
  float cap = disc(vec3(r, t + 11.0, 0), 13.2, 14.0, 4.0);
  float ribs = 0.75 * smoothstep(0.35, 0.8, abs(sin((t + 20.0) * PI / 4.6))) * step(-21.0, t) * step(t, -5.0);
  add(best, (cap + 0.75 - ribs) * 0.85, ENAMEL);
  add(best, disc(vec3(r, t + 26.0, 0), 4.4, 2.4, 1.0), DARK);
  add(best, disc(vec3(r, t - 26.0, 0), 8.0, 13.0, 1.0), STEEL);
  if (globe) add(best, length(p - BULB_AT) - BULB_R, GLOBE);
  return best;
}

/* ---------- Clock: 120 by 132 units, leaning back and turned a little to the room ---------- */
const vec3 MIDDLE = vec3(60, 68, 0);
const float YAW = -0.24, LEAN = 0.12;
mat3 turned() {
  float a = YAW, b = -LEAN;
  mat3 y = mat3(cos(a), 0, -sin(a), 0, 1, 0, sin(a), 0, cos(a));
  mat3 x = mat3(1, 0, 0, 0, cos(b), sin(b), 0, -sin(b), cos(b));
  return y * x;
}
vec2 clock(vec3 p) {
  vec2 best = vec2(1e5, 0);
  vec3 q = transpose(turned()) * (p - MIDDLE);
  float r = length(q.xy);
  float body = disc(vec3(q.x, q.z + 4.0, q.y), 53.0, 15.0, 5.0);
  float well = disc(vec3(q.x, q.z - 20.0, q.y), 46.4, 12.0, 0.4);
  add(best, max(body, -well), SATIN);
  // Bezel: a polished outer roll, a step, and a thin inner ring that holds the glass.
  add(best, (length(vec2(r - 51.4, (q.z - 11.0) * 0.8)) - 4.7), BRASS);
  add(best, length(vec2(r - 46.6, q.z - 12.6)) - 1.15, BRASS);
  add(best, disc(vec3(q.x, q.z - 6.6, q.y), 47.0, 1.0, 0.2), DIAL);
  for (float s = -1.0; s < 2.0; s += 2.0) {
    vec3 hip = MIDDLE + vec3(s * 29.0, -45.0, 2.0), toe = vec3(60.0 + s * 37.0, 3.4, 5.0);
    float k = clamp(dot(p - hip, toe - hip) / dot(toe - hip, toe - hip), 0.0, 1.0);
    add(best, (length(p - mix(hip, toe, k)) - mix(4.4, 2.3, k)) * 0.9, BRASS);
    add(best, length(p - toe) - 3.4, BRASS);
  }
  vec3 heel = vec3(60, 3.0, -34.0);
  add(best, rod(p, MIDDLE + vec3(0, -30, -14), heel, 2.4), BRASS);
  return best;
}

vec2 map(vec3 p, bool globe) { return scene == LAMP ? lamp(p, globe) : clock(p); }

bool march(vec3 o, vec3 d, float far, bool globe, out float t, out int id) {
  // Skip straight to the sphere that holds everything.
  vec3 mid = scene == LAMP ? vec3(108, 104, 10) : vec3(60, 62, 0);
  float big = scene == LAMP ? 142.0 : 82.0, b = dot(o - mid, d), c = dot(o - mid, o - mid) - big * big, h = b * b - c;
  if (h < 0.0) return false;
  h = sqrt(h);
  t = max(0.0, -b - h);
  far = min(far, -b + h);
  for (int i = 0; i < 150; i++) {
    if (t > far) return false;
    vec2 m = map(o + d * t, globe);
    if (m.x < 0.02) { id = int(m.y); return true; }
    t += m.x * 0.92;
  }
  return false;
}
vec3 normalAt(vec3 p) {
  vec2 e = vec2(0.03, -0.03);
  return normalize(e.xyy * map(p + e.xyy, true).x + e.yyx * map(p + e.yyx, true).x + e.yxy * map(p + e.yxy, true).x + e.xxx * map(p + e.xxx, true).x);
}

/* ---------- Light ---------- */
// A plain room: a window high on the left, a paler wall opposite, dim corners for the metal to see.
vec3 sky(vec3 d) {
  vec3 c = mix(vec3(0.16, 0.14, 0.12), vec3(0.46, 0.45, 0.43), smoothstep(-0.2, 0.9, d.y));
  vec3 w = normalize(vec3(-0.62, 0.56, 0.58)), x = normalize(cross(vec3(0, 1, 0), w)), y = cross(w, x);
  float f = dot(d, w);
  vec2 uv = vec2(dot(d, x), dot(d, y)) / max(f, 0.001);
  if (f > 0.0) {
    vec2 edge = smoothstep(vec2(0.55, 0.62), vec2(0.42, 0.5), abs(uv));
    float bars = smoothstep(0.02, 0.045, abs(uv.x)) * smoothstep(0.02, 0.045, abs(uv.y - 0.05));
    c += vec3(6.6, 6.5, 6.2) * edge.x * edge.y * (0.25 + 0.75 * bars);
  }
  c += vec3(0.75, 0.68, 0.58) * smoothstep(0.75, 0.97, dot(d, normalize(vec3(0.85, 0.25, 0.45))));
  return c;
}
const vec3 GLOW = vec3(1.0, 0.77, 0.47);

vec3 around(vec3 n) {
  float a = rnd() * 2.0 * PI, z = rnd() * 2.0 - 1.0;
  return normalize(n + vec3(sqrt(1.0 - z * z) * vec2(cos(a), sin(a)), z) * 0.999);
}
vec3 fromBulb(vec3 p, vec3 n) {
  vec3 target = BULB_AT + around(normalize(p - BULB_AT)) * BULB_R, d = target - p;
  float far = length(d); d /= far;
  float cosine = dot(n, d);
  if (cosine <= 0.0) return vec3(0);
  float t; int hit;
  if (march(p + n * 0.12, d, far - 0.4, false, t, hit)) return vec3(0);
  return GLOW * cosine * BULB_R * BULB_R / dot(p - BULB_AT, p - BULB_AT);
}

vec3 trace(vec3 o, vec3 d, bool started, vec3 n0, out float cover) {
  vec3 light = vec3(0), carry = vec3(1);
  bool sharp = true;
  cover = started ? 1.0 : 0.0;
  bool lit = mode != ROOM;
  if (started) { // On the bare desk: gather what lands here.
    light += fromBulb(o, n0);
    carry *= 0.8;
    d = around(n0);
    o += n0 * 0.1;
    sharp = false;
  }
  for (int bounce = 0; bounce < 5; bounce++) {
    float t; int id;
    bool hit = march(o, d, 2000.0, true, t, id);
    vec3 p, n, base;
    if (!hit) {
      if (bounce == 0 && !started) return vec3(0);
      float desk = d.y < 0.0 ? -o.y / d.y : 1e6, wall = d.z < 0.0 ? (WALL_Z - o.z) / d.z : 1e6;
      t = min(desk > 0.0 ? desk : 1e6, wall > 0.0 ? wall : 1e6);
      if (t > 900.0) { if (!lit) light += carry * sky(d); break; }
      p = o + d * t;
      n = desk < wall ? vec3(0, 1, 0) : vec3(0, 0, 1);
      carry *= desk < wall ? vec3(0.3, 0.19, 0.115) : vec3(0.66, 0.6, 0.48);
      if (lit) light += carry * fromBulb(p, n);
      o = p + n * 0.1; d = around(n); sharp = false;
      continue;
    }
    cover = 1.0;
    p = o + d * t;
    n = normalAt(p);
    if (dot(n, d) > 0.0) n = -n;
    if (id == GLOBE) {
      if (lit) { if (sharp) light += carry * GLOW * 9.0; break; }
      base = vec3(0.8, 0.79, 0.75);
    }
    float rough = 0.1, f0 = 0.045;
    bool metal = false;
    if (id == ENAMEL) {
      base = vec3(0.19, 0.036, 0.026);
      rough = 0.13;
      vec3 h = p - HEAD; float ht = dot(h, AXIS);
      if (scene == LAMP && ht > 3.0 && ht < 63.0 && length(h - AXIS * ht) < 47.0 && dot(n, h - AXIS * ht) < 0.0) { base = vec3(0.8, 0.78, 0.72); rough = 0.35; }
    } else if (id == STEEL) { base = vec3(0.62, 0.61, 0.58); rough = 0.2; metal = true; }
    else if (id == DARK) { base = vec3(0.028); rough = 0.3; }
    else if (id == BRASS) { base = vec3(0.6, 0.47, 0.29); rough = 0.14; metal = true; }
    else if (id == SATIN) { base = vec3(0.4, 0.31, 0.19); rough = 0.36; metal = true; }
    else if (id == DIAL) { base = vec3(0.8, 0.8, 0.77); rough = 0.5; f0 = 0.02; }

    float fresnel = f0 + (1.0 - f0) * pow(1.0 - max(dot(n, -d), 0.0), 5.0);
    // The coat reflects less where it is rough, so satin does not get a mirror's bright edge.
    fresnel *= 1.0 - rough * 0.8;
    if (metal || rnd() < fresnel) {
      if (metal) carry *= base + (1.0 - base) * pow(1.0 - max(dot(n, -d), 0.0), 5.0);
      vec3 mirror = normalize(reflect(d, n) + (around(n) - n) * rough * 0.75);
      if (lit && rough > 0.15) light += carry * 0.35 * fromBulb(p, n) * pow(max(dot(mirror, normalize(BULB_AT - p)), 0.0), 12.0);
      d = dot(mirror, n) > 0.0 ? mirror : around(n);
      sharp = rough <= 0.15;
    } else {
      carry *= base;
      if (lit) light += carry * fromBulb(p, n);
      d = around(n);
      sharp = false;
    }
    o = p + n * 0.1;
    if (bounce > 1) {
      float keep = clamp(max(carry.r, max(carry.g, carry.b)), 0.1, 1.0);
      if (rnd() > keep) break;
      carry /= keep;
    }
  }
  return min(light, vec3(14));
}

void main() {
  ivec2 px = ivec2(gl_FragCoord.xy);
  seed = uint(px.x) * 1973u + uint(px.y) * 9277u + uint(frame) * 26699u + 1u;
  rnd(); rnd();
  vec2 at = view.xy + (gl_FragCoord.xy - 0.5 + vec2(rnd(), rnd())) / size * view.zw;
  vec3 up = vec3(0, cos(PITCH), -sin(PITCH)), look = vec3(0, -sin(PITCH), -cos(PITCH));
  vec4 now = vec4(0);
  float cover;
  if (mode == ON_DESK) {
    now = vec4(trace(vec3(at.x, 0, -at.y / sin(PITCH)), vec3(0), true, vec3(0, 1, 0), cover), 1);
  } else if (mode == GLASS) {
    // A shallow dome of glass over the dial: only what it reflects.
    vec3 o = vec3(at.x, 0, 0) + up * at.y - look * 400.0;
    mat3 m = turned();
    vec3 lo = transpose(m) * (o - MIDDLE), ld = transpose(m) * look;
    vec3 c = vec3(0, 0, 12.0 - 150.0 + 7.5); float R = 150.0;
    float b = dot(lo - c, ld), h = b * b - dot(lo - c, lo - c) + R * R;
    if (h > 0.0) {
      vec3 hit = lo + ld * (-b - sqrt(h));
      if (length(hit.xy) < 46.2) {
        vec3 n = m * normalize(hit - c);
        float f = 0.045 + 0.955 * pow(1.0 - max(dot(n, -look), 0.0), 5.0);
        now = vec4(sky(normalize(reflect(look, n) + (around(n) - n) * 0.02)) * f, 1);
      }
    }
  } else {
    vec3 o = vec3(at.x, 0, 0) + up * at.y - look * 400.0;
    vec3 c = trace(o, look, false, vec3(0), cover);
    now = vec4(c * cover, cover);
  }
  if (any(isnan(now)) || any(isinf(now))) now = vec4(0);
  result = texelFetch(before, px, 0) + now;
}`;

// view: left, bottom, width, height. The lamp's box is 240 square with its foot 18 up from the bottom.
const shots = [
  { name: 'lamp', scene: 0, view: [0, -18, 240, 240], px: [540, 540], room: 330, bulb: 330 },
  { name: 'lamp-desk', scene: 0, view: [-105, -45, 520, 160], px: [260, 80], mode: 2, frames: 600 },
  { name: 'clock', scene: 1, view: [0, -5, 120, 132], px: [320, 352], room: 420 },
  { name: 'clock-glass', scene: 1, view: [0, -5, 120, 132], px: [320, 352], mode: 3, frames: 60 },
].filter((shot) => !only || shot.name.startsWith(only));

function render(shots, shader) {
  const canvas = document.createElement('canvas');
  const gl = canvas.getContext('webgl2');
  gl.getExtension('EXT_color_buffer_float');
  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, '#version 300 es\nin vec2 p;void main(){gl_Position=vec4(p,0,1);}'],
    [gl.FRAGMENT_SHADER, shader],
  ]) {
    const s = gl.createShader(type);
    gl.shaderSource(s, source);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    gl.attachShader(program, s);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const set = (name, kind, ...v) => gl['uniform' + kind](gl.getUniformLocation(program, name), ...v);

  function gather({ scene, view, px: [w, h] }, mode, frames) {
    const targets = [0, 1].map(() => {
      const texture = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA32F, w, h);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
      const buffer = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, buffer);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
      return { texture, buffer };
    });
    gl.viewport(0, 0, w, h);
    set('view', '4f', ...view);
    set('size', '2f', w, h);
    set('scene', '1i', scene);
    set('mode', '1i', mode);
    const read = new Float32Array(w * h * 4);
    for (let i = 0; i < frames; i++) {
      gl.bindTexture(gl.TEXTURE_2D, targets[i % 2].texture);
      gl.bindFramebuffer(gl.FRAMEBUFFER, targets[1 - (i % 2)].buffer);
      set('frame', '1i', i);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      // Let the graphics driver finish now and then, or it takes the queue for a hang.
      if (i % 8 === 7) gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.FLOAT, new Float32Array(4));
    }
    gl.readPixels(0, 0, w, h, gl.RGBA, gl.FLOAT, read);
    return read.map((v) => v / frames);
  }

  const film = (v) => {
    const x = Math.max(0, v);
    const y = (x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14);
    return 255 * Math.min(1, y) ** (1 / 2.2);
  };
  function save(name, [w, h], pixel) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const image = new ImageData(w, h);
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) image.data.set(pixel(((h - 1 - y) * w + x) * 4), (y * w + x) * 4);
    c.getContext('2d').putImageData(image, 0, 0);
    const pre = document.createElement('pre');
    pre.textContent = `${name}=${c.toDataURL('image/webp', 0.88)}`;
    document.body.append(pre);
  }

  for (const shot of shots) {
    const { name, px } = shot;
    if (shot.mode) {
      const light = gather(shot, shot.mode, shot.frames);
      if (name === 'clock-glass') {
        save(name, px, (i) => [255, 255, 255, Math.min(200, 255 * 0.95 * light[i + 1])]);
        continue;
      }
      // A mask: how much light, from none to the brightest spot.
      const sorted = Float32Array.from({ length: light.length / 4 }, (_, i) => light[i * 4]).sort();
      const top = sorted[Math.floor(sorted.length * 0.995)];
      // Gone before the edge of the picture, so its outline never shows.
      const fade = (v) => Math.min(1, 5 * Math.min(v, 1 - v)) ** 2;
      save(name, px, (i) => {
        return [255, 255, 255, 255 * Math.min(1, light[i] / top) ** (1 / 1.7) * fade(((i / 4) % px[0]) / px[0])];
      });
      continue;
    }
    const room = gather(shot, 0, shot.room);
    const colour = (light) => (i) => {
      const a = room[i + 3];
      return a ? [0, 1, 2].map((c) => film(light(i + c) / a)).concat(255 * a) : [0, 0, 0, 0];
    };
    save(name, px, colour((i) => room[i] * 0.62));
    if (shot.bulb) {
      const bulb = gather(shot, 1, shot.bulb);
      save(`${name}-on`, px, colour((i) => room[i] * 0.62 + bulb[i] * 3));
    }
  }
}

const work = fs.mkdtempSync(path.join(os.tmpdir(), 'render-desk-'));
const page = path.join(work, 'page.html');
fs.writeFileSync(
  page,
  `<!doctype html><meta charset="utf-8"><body><script>try{(${render})(${JSON.stringify(shots)},${JSON.stringify(shader)})}catch(e){document.body.append('FAILED '+e.message)}</script>`,
);
const dom = execFileSync(
  process.env.CHROME_PATH ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  ['--headless=new', `--user-data-dir=${path.join(work, 'profile')}`, '--no-first-run', '--dump-dom', pathToFileURL(page).href],
  { encoding: 'utf8', maxBuffer: 1 << 28, timeout: 300_000, stdio: ['ignore', 'pipe', 'ignore'] },
);
const pictures = [...dom.matchAll(/([\w-]+)=data:image\/webp;base64,([\w+/=]+)/g)];
if (!pictures.length) throw new Error(dom.match(/FAILED[^<]*/)?.[0] ?? 'Chrome drew nothing.');
fs.mkdirSync(out, { recursive: true });
for (const [, name, data] of pictures) {
  const file = path.join(out, `${name}.webp`);
  fs.writeFileSync(file, Buffer.from(data, 'base64'));
  console.log(path.relative(root, file), `${(fs.statSync(file).size / 1024).toFixed(1)} kB`);
}
