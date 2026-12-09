(() => {
  "use strict";
  const BL = window.BL;
  const { box, lathe, ring, merge, forward, cached, geometry, pushVert, face, tube } = BL.models;
  const { hexToRgb } = BL.math;
  const { createNode, addChild } = BL.scene;
  const gasMaskGeometry = cached(() => {
    const shell = "#3a3d35", trim = "#2a2d27", metal = "#5b6066";
    const hood = lathe({ profile: [[0.29, -0.06], [0.31, 0.1], [0.31, 0.3], [0.28, 0.46], [0.2, 0.58], [0.08, 0.66], [0, 0.68]], segments: 14, color: shell });
    const snout = forward(lathe({ profile: [[0.17, 0], [0.16, 0.06], [0.13, 0.13], [0.11, 0.16]], segments: 12, color: shell }), { y: 0.1, z: 0.24 });
    const filter = forward(lathe({ profile: [[0, 0], [0.12, 0], [0.13, 0.05], [0.1, 0.07], [0, 0.07]], segments: 12, color: metal }), { y: 0.1, z: 0.39 });
    const lens = (x) => merge(
      forward(lathe({ profile: [[0.06, 0], [0.09, 0], [0.095, 0.03], [0.06, 0.03]], segments: 12, color: metal }), { x, y: 0.22, z: 0.28 }),
      forward(lathe({ profile: [[0, 0], [0.065, 0], [0.065, 0.005], [0, 0.005]], segments: 12, color: "#ff3d00", emissive: 1 }), { x, y: 0.22, z: 0.31 })
    );
    const tube = (x) => forward(lathe({ profile: [[0.03, 0], [0.038, 0.02], [0.038, 0.11], [0.03, 0.13], [0, 0.13]], segments: 10, color: metal }), { x, y: 0.09, z: 0.2 });
    const holes = [[0, 0], ...[0, 1, 2, 3, 4, 5].map((i) => [Math.cos(i / 6 * Math.PI * 2) * 0.065, Math.sin(i / 6 * Math.PI * 2) * 0.065])]
      .map(([hx, hy]) => box({ w: 0.03, h: 0.03, d: 0.008, color: "#0f1113", offset: { x: hx, y: 0.1 + hy, z: 0.463 } }));
    return merge(hood, snout, filter, ...holes, lens(-0.12), lens(0.12), tube(-0.21), tube(0.21), ring({ r: 0.315, thickness: 0.02, y: 0.4, segments: 14, color: trim }));
  });
  const hockeyStickGeometry = (h) => {
    const u = h / 16, shaft = geometry(), blade = geometry(), shaftRings = [], bladeSections = [];
    const bladeSegments = 28, bladeRise = 2.8;
    const shaftColor = hexToRgb("#292e31");
    const shaftSide = hexToRgb("#1b2023");
    const tape = ["#e1dfd7", "#b9b9b3", "#d1d0ca"].map(hexToRgb);
    const tapeEdge = hexToRgb("#999b98");
    const seam = "#777b7a";
    for (let i = 0; i <= 20; i++) {
      const t = i / 20, y = (-3 + 18.2 * t) * u, w = 0.8 * u, d = 0.52 * u;
      shaftRings.push([pushVert(shaft, -w, y, -d), pushVert(shaft, w, y, -d),
        pushVert(shaft, w, y, d), pushVert(shaft, -w, y, d)]);
      if (!i) continue;
      for (let side = 0; side < 4; side++) face(shaft,
        [shaftRings[i - 1][side], shaftRings[i][side], shaftRings[i][(side + 1) % 4], shaftRings[i - 1][(side + 1) % 4]],
        t <= 0.2 ? tape[1] : side % 2 ? shaftSide : shaftColor);
    }
    face(shaft, shaftRings[0], tape[1]);
    const gripWrap = tube({ rings: 80, segments: 4, radius: () => 0.025 * u, colorFn: () => seam,
      path: (t) => {
        const around = t * 16, edge = Math.floor(around) % 4, along = around - Math.floor(around);
        const w = 0.8 * u, d = 0.52 * u;
        return { x: edge === 0 ? -w + 2 * w * along : edge === 1 ? w : edge === 2 ? w - 2 * w * along : -w,
          y: (-3 + 3.64 * t) * u,
          z: edge === 0 ? d : edge === 1 ? d - 2 * d * along : edge === 2 ? -d : -d + 2 * d * along };
      } });
    const bladeShape = (t) => {
      const heelT = Math.min(1, t / 0.4), heel = heelT * heelT * (3 - 2 * heelT);
      const toeT = Math.max(0, (t - 0.78) / 0.22), toe = Math.sqrt(Math.max(0.01, 1 - toeT * toeT));
      const dx = 8.5 * (4 * t - 3 * t * t), dy = 3 * bladeRise * (1 - t) * (1 - t);
      const length = Math.hypot(dx, dy);
      return { x: -8.5 * t * t * (2 - t) * u, y: (15.2 + bladeRise * (1 - (1 - t) ** 3)) * u,
        z: 1.15 * t * t * (3 - 2 * t) * u, nx: dy / length, ny: dx / length,
        halfY: (0.8 + 0.85 * heel) * toe * u, halfZ: (0.52 - 0.1 * t) * toe * u };
    };
    for (let i = 0; i <= bladeSegments; i++) {
      const s = bladeShape(i / bladeSegments), wx = s.nx * s.halfY, wy = s.ny * s.halfY;
      bladeSections.push([pushVert(blade, s.x - wx, s.y - wy, s.z - s.halfZ),
        pushVert(blade, s.x + wx, s.y + wy, s.z - s.halfZ),
        pushVert(blade, s.x + wx, s.y + wy, s.z + s.halfZ),
        pushVert(blade, s.x - wx, s.y - wy, s.z + s.halfZ)]);
      if (!i) continue;
      const a = bladeSections[i - 1], b = bladeSections[i], taped = i >= 11 && i <= 21;
      const color = taped ? tape[Math.floor((i - 11) / 3) % tape.length] : shaftColor;
      const edge = taped ? tapeEdge : shaftSide;
      for (let side = 0; side < 4; side++) face(blade,
        [a[side], b[side], b[(side + 1) % 4], a[(side + 1) % 4]], side % 2 ? edge : color);
    }
    face(blade, [...bladeSections[bladeSegments]].reverse(), shaftSide);
    const wraps = [];
    for (let i = 0; i <= 6; i++) {
      const s = bladeShape(0.35 + i * (0.4 / 6));
      wraps.push(tube({ rings: 12, segments: 4, radius: () => 0.025 * u, colorFn: () => seam,
        path: (t) => {
          const edge = Math.min(3, Math.floor(t * 4)), along = t * 4 - edge;
          const halfY = s.halfY - 0.035 * u;
          const across = edge === 0 ? -halfY + 2 * halfY * along
            : edge === 2 ? halfY - 2 * halfY * along : edge === 1 ? halfY : -halfY;
          const z = edge === 0 ? s.z + s.halfZ : edge === 2 ? s.z - s.halfZ
            : edge === 1 ? s.z + s.halfZ * (1 - 2 * along) : s.z - s.halfZ * (1 - 2 * along);
          const skew = across / s.halfY * 0.18 * u;
          return { x: s.x + s.nx * across - s.ny * skew, y: s.y + s.ny * across + s.nx * skew, z };
        } }));
    }
    const stick = merge(shaft, blade, gripWrap, ...wraps);
    stick.stoneAxe = true;
    stick.weaponLength = 20 * u;
    return stick;
  };
  const CLOTH = ["#1b1b1f", "#222227", "#2a2a30"].map(hexToRgb), LINING = hexToRgb("#0e0e11"), ORANGE = hexToRgb("#f7931a"), LEATHER = hexToRgb("#2a1d14");
  const shell = (g, rings, from, to, n, inward, inset, tint) => {
    const R = rings.map(([rx, rz, y, dz]) => {
      const ring = [];
      for (let s = 0; s <= n; s++) {
        const a = from + (to - from) * s / n;
        ring.push(pushVert(g, Math.cos(a) * (rx - inset), y, Math.sin(a) * (rz - inset) + dz));
      }
      return ring;
    });
    for (let p = 0; p < R.length - 1; p++) for (let s = 0; s < n; s++) {
      const q = [R[p][s], R[p + 1][s], R[p + 1][s + 1], R[p][s + 1]];
      face(g, inward ? q.reverse() : q, tint || (inward ? LINING : CLOTH[(s + p) % 3]));
    }
    return R;
  };
  const both = (g, q, c) => { face(g, q, c); face(g, q.slice().reverse(), c); };
  const HOOD = [[0.53, 0.41, -0.17, 0], [0.345, 0.345, -0.05, 0], [0.35, 0.35, 0.1, 0], [0.35, 0.35, 0.3, 0],
    [0.33, 0.33, 0.46, -0.005], [0.245, 0.245, 0.6, -0.01], [0.115, 0.115, 0.69, -0.015], [0.02, 0.02, 0.715, -0.015]];
  const hoodGeometry = cached(() => {
    const g = geometry(), open = 0.9, from = Math.PI / 2 + open, to = Math.PI * 2.5 - open, n = 10;
    const out = shell(g, HOOD, from, to, n, false, 0), inn = shell(g, HOOD, from, to, n, true, 0.012);
    for (let p = 0; p < HOOD.length - 1; p++) for (const s of [0, n]) both(g, [out[p][s], out[p + 1][s], inn[p + 1][s], inn[p][s]], LINING);
    for (let s = 0; s < n; s++) both(g, [out[0][s], out[0][s + 1], inn[0][s + 1], inn[0][s]], ORANGE);
    for (let p = 0; p < HOOD.length - 2; p++) for (const s of [0, n]) both(g, [out[p][s], out[p + 1][s], inn[p + 1][s], inn[p][s]], ORANGE);
    shell(g, HOOD.slice(0, -1), from, from + 0.13, 1, false, -0.006, ORANGE);
    shell(g, HOOD.slice(0, -1), to - 0.13, to, 1, false, -0.006, ORANGE);
    shell(g, [HOOD[0], HOOD[0].map((x, i) => i === 2 ? x + 0.035 : x - (i < 2 ? 0.008 : 0))], from, to, n, false, -0.006, ORANGE);
    return g;
  });
  const cloaks = new Map();
  const cloak = (k) => {
    const key = k.h + ":" + k.legH;
    if (!cloaks.has(key)) {
      const h = k.h, hem = -k.legH + 0.07 * h, g = geometry(), z = 0.01 * h, o = 0.38, from = Math.PI / 2 + o, to = Math.PI * 2.5 - o;
      const low = [[0.33 * h, 0.3 * h, hem, z], [0.315 * h, 0.285 * h, (hem - 0.17 * h) / 2, z], [0.3 * h, 0.27 * h, -0.17 * h, z], [0.275 * h, 0.24 * h, 0.02 * h, z]];
      const high = [low[3], [0.25 * h, 0.21 * h, 0.1 * h, z]];
      const out = shell(g, low, from, to, 8, false, 0), inn = shell(g, low, from, to, 8, true, 0.012 * h);
      shell(g, high, 0, Math.PI * 2, 8, false, 0);
      for (let p = 0; p < low.length - 1; p++) for (const s of [0, 8]) both(g, [out[p][s], out[p + 1][s], inn[p + 1][s], inn[p][s]], ORANGE);
      for (let s = 0; s < 8; s++) both(g, [out[0][s], out[0][s + 1], inn[0][s + 1], inn[0][s]], ORANGE);
      shell(g, low, from, from + 0.1, 1, false, -0.005 * h, ORANGE);
      shell(g, low, to - 0.1, to, 1, false, -0.005 * h, ORANGE);
      shell(g, [low[0], [low[0][0] * 0.99, low[0][1] * 0.99, hem + 0.05 * h, z]], from, to, 8, false, -0.005 * h, ORANGE);
      shell(g, [[0.275 * h, 0.24 * h, -0.015 * h, z], [0.272 * h, 0.237 * h, 0.055 * h, z]], 0, Math.PI * 2, 8, false, -0.01 * h, LEATHER);
      const y = 0.02 * h, f = 0.25 * h + z + 0.008 * h;
      cloaks.set(key, merge(g, box({ w: 0.085 * h, h: 0.075 * h, d: 0.02 * h, color: "#f7931a", offset: { x: 0, y, z: f } }),
        box({ w: 0.045 * h, h: 0.035 * h, d: 0.022 * h, color: "#2a1d14", offset: { x: 0, y, z: f + 0.002 * h } })));
    }
    return cloaks.get(key);
  };
  const coin = cached(() => {
    const p = 0.016, W = "#fff6e8", bar = (x0, x1, y0, y1) => box({ w: (x1 - x0) * p, h: (y1 - y0) * p, d: 0.012, color: W, offset: { x: (x0 + x1) / 2 * p, y: (y0 + y1) / 2 * p, z: 0.024 } });
    const glyph = merge(bar(-1.6, -0.5, -3, 3), bar(-1.6, 0.9, 2, 3), bar(-1.6, 1.1, -0.5, 0.5), bar(-1.6, 1.3, -3, -2),
      bar(0.9, 1.9, 0.5, 2), bar(1.1, 2.2, -2, -0.5), bar(-1.1, -0.5, 3, 4), bar(0.1, 0.7, 3, 4), bar(-1.1, -0.5, -4, -3), bar(0.1, 0.7, -4, -3));
    return merge(forward(lathe({ profile: [[0, 0], [0.09, 0], [0.09, 0.022], [0, 0.022]], segments: 12, color: "#f7931a" }), { x: 0, y: 0, z: 0 }),
      BL.models.turnedZ(glyph, -0.24));
  });
  const sleeves = (k) => {
    const v = BL.models.makeVox(), s = k.color("#222227");
    v.fill(-1, 3, 0, 1, -1, 3, k.skinJ);
    v.fill(0, 2, 2, 7, 0, 2, s);
    v.fill(0, 2, 2, 2, 0, 2, k.color("#f7931a"));
    v.fill(-1, 3, 8, 10, -1, 3, s);
    k.parts.armR.geometry = k.parts.armL.geometry = k.vg(v, { x: -1.5 * k.u, y: -11 * k.u, z: -1.5 * k.u });
    const l = BL.models.makeVox();
    l.fill(0, 3, 2, 4, 0, 3, k.color("#2b2d33"));
    l.fill(0, 3, 0, 1, 0, 5, k.color("#141416"));
    k.parts.legR.geometry = k.parts.legL.geometry = k.vg(l, { x: -2 * k.u, y: -5 * k.u, z: -2.5 * k.u });
  };
  // The pet: a white pit mix with dark brindle patches round both eyes (the left one up over the brow),
  // pink half-folded ears, a black nose and a dark green collar with a gold buckle.
  const DOG = { white: "#f2efe9", shade: "#dcd7ce", patch: "#4b443e", pink: "#e8a2a5", ink: "#151414", iris: "#7a4520", collar: "#1f4a37", gold: "#c9a24a" };
  const turn = (g, rx, ry, rz, tx, ty, tz) => {
    const v = g.verts, cx = Math.cos(rx), sx = Math.sin(rx), cy = Math.cos(ry), sy = Math.sin(ry), cz = Math.cos(rz), sz = Math.sin(rz);
    for (let i = 0; i < v.length; i += 3) {
      let x = v[i], y = v[i + 1], z = v[i + 2], t;
      t = y * cx - z * sx; z = y * sx + z * cx; y = t;
      t = x * cy + z * sy; z = -x * sy + z * cy; x = t;
      t = x * cz - y * sz; y = x * sz + y * cz; x = t;
      v[i] = x + tx; v[i + 1] = y + ty; v[i + 2] = z + tz;
    }
    return g;
  };
  const plate = (H, g, pts, half, color, side) => {
    const foot = pts.map(([x, y]) => [x, y, 0]);
    H.slab(g, foot, [0, 0, 1], half, 0.88, color, side);
    H.slab(g, foot, [0, 0, -1], half, 0.88, color, side);
    return g;
  };
  // A loft run forward (+z) instead of up: a section's z offset moves it down.
  const fore = (H, sections, colors, y, z) => turn(H.loft(geometry(), sections, colors), Math.PI / 2, 0, 0, 0, y, z);
  const dogEar = (H, s) => {
    const m = (pts) => pts.map(([x, y]) => [x * s, y]);
    const low = plate(H, geometry(), m([[-0.6, 0], [0.6, 0], [0.38, 1.05], [-0.3, 1.05]]), 0.13, DOG.white, DOG.shade);
    H.slab(low, m([[-0.32, 0.15], [0.36, 0.15], [0.22, 1.0], [-0.14, 1.0]]).map(([x, y]) => [x, y, 0.13]), [0, 0, 1], 0.03, 0.9, DOG.pink);
    const tip = turn(plate(H, geometry(), m([[-0.3, 0], [0.38, 0], [0.12, 0.85]]), 0.12, DOG.white, DOG.shade), 1.15, 0, 0, 0, 1.03, 0.02);
    return turn(merge(low, tip), -0.1, 0.4 * s, -0.5 * s, 1.0 * s, 7.85, 3.25);
  };
  const dogBody = (H) => {
    const { white, shade, patch, ink, iris, collar, gold } = DOG;
    const g = fore(H, [[0, 1.1, 1.15, 0.45], [1.0, 1.5, 1.5, 0.55], [2.6, 1.3, 1.25, 0.5, 0, -0.2], [4.3, 1.65, 1.8, 0.6, 0, 0.15], [5.7, 1.45, 1.5, 0.55, 0, -0.1], [6.3, 1.0, 1.0, 0.4, 0, -0.4]], white, 4.3, -3.0);
    H.loft(g, [[4.6, 1.15, 1.1, 0.45, 0, 2.4], [5.9, 1.05, 1.0, 0.4, 0, 3.0], [6.6, 1.0, 0.95, 0.4, 0, 3.3]], white);
    H.loft(g, [[6.0, 1.05, 1.0, 0.4, 0, 3.6], [6.5, 1.45, 1.3, 0.55, 0, 3.6], [7.6, 1.45, 1.25, 0.55, 0, 3.6], [8.2, 1.0, 0.95, 0.4, 0, 3.5]], white);
    // The collar, as the island's rescue dogs wear theirs: a thin rounded strap square to the sloping neck,
    // low at the throat and high at the nape, snug on it, with the gold buckle on its side and a ring under the chin.
    const band = H.loft(geometry(), [[-0.17, 1.12, 0.98, 0.43], [-0.12, 1.17, 1.03, 0.45], [0.12, 1.17, 1.03, 0.45], [0.17, 1.12, 0.98, 0.43]], collar);
    H.slab(band, [[1.17, -0.15, 0.12], [1.17, -0.15, 0.48], [1.17, 0.15, 0.48], [1.17, 0.15, 0.12]], [1, 0, 0], 0.06, 0.7, gold);
    H.slab(band, [[-0.1, -0.1, 1.03], [0.1, -0.1, 1.03], [0.1, -0.3, 1.0], [-0.1, -0.3, 1.0]], [0, -0.3, 0.95], 0.05, 0.6, gold);
    const neckband = turn(band, 0.42, 0, 0, 0, 5.3, 2.72);
    const muzzle = fore(H, [[0, 0.85, 0.62, 0.28], [1.0, 0.72, 0.52, 0.24, 0, 0.05], [1.4, 0.56, 0.42, 0.18, 0, 0.08], [1.75, 0.32, 0.26, 0.1, 0, 0.1]], [white, white, ink], 6.75, 4.5);
    const jaw = fore(H, [[0, 0.7, 0.24, 0.1], [1.15, 0.5, 0.2, 0.08, 0, 0.03]], white, 6.05, 4.5);
    const lip = fore(H, [[0, 0.82, 0.04, 0.02], [1.2, 0.56, 0.04, 0.02, 0, 0.04]], ink, 6.27, 4.5);
    const z = 4.86;
    H.slab(g, [[-1.0, 7.0], [-0.3, 6.95], [-0.15, 7.35], [-0.35, 7.7], [-0.85, 7.72], [-1.1, 7.4]].map(([x, y]) => [x, y, z]), [0, 0, 1], 0.03, 1, patch);
    H.slab(g, [[0.15, 6.95], [0.95, 6.9], [1.3, 7.3], [1.3, 7.95], [0.95, 8.15], [0.4, 7.8], [0.15, 7.4]].map(([x, y]) => [x, y, z]), [0, 0, 1], 0.03, 1, patch);
    for (const s of [-1, 1]) {
      const x = 0.62 * s;
      H.slab(g, H.rect(x - 0.24, x + 0.24, 7.16, 7.5, z + 0.03, 0.08), [0, 0, 1], 0.03, 1, ink);
      H.slab(g, H.rect(x - 0.16, x + 0.16, 7.2, 7.46, z + 0.06, 0.06), [0, 0, 1], 0.02, 1, iris);
      H.slab(g, H.rect(x - 0.09, x + 0.03, 7.34, 7.44, z + 0.08), [0, 0, 1], 0.01, 1, "#ffffff");
    }
    return merge(g, neckband, muzzle, jaw, lip, dogEar(H, -1), dogEar(H, 1));
  };
  const dogLeg = (H, rear) => H.loft(geometry(), rear
    ? [[-3.8, 0.5, 0.62, 0.18, 0, 0.15], [-3.45, 0.46, 0.56, 0.16, 0, 0.1], [-2.0, 0.4, 0.45, 0.15, 0, -0.15], [-0.8, 0.62, 0.75, 0.24, 0, -0.05], [0.6, 0.8, 0.95, 0.3]]
    : [[-3.8, 0.5, 0.62, 0.18, 0, 0.15], [-3.45, 0.46, 0.56, 0.16, 0, 0.1], [-1.8, 0.42, 0.48, 0.16], [-0.3, 0.55, 0.62, 0.22], [0.6, 0.7, 0.75, 0.26]], [DOG.shade, DOG.white, DOG.white, DOG.white]);
  const dog = (k) => {
    const H = BL.heroBody, u = k.u * 2.15, h = k.h;
    const node = createNode({ position: { x: 1.45 * h, y: -k.legH, z: 0.1 * h }, geometry: H.scaled(dogBody(H), u) });
    const front = H.scaled(dogLeg(H, false), u), back = H.scaled(dogLeg(H, true), u);
    node.legs = [[-0.8, 2.2, front], [0.8, 2.2, front], [-0.85, -2.0, back], [0.85, -2.0, back]].map(([x, z, leg]) => {
      const n = createNode({ position: { x: x * u, y: 3.8 * u, z: z * u }, geometry: leg });
      addChild(node, n);
      return n;
    });
    const tail = H.loft(geometry(), [[0, 0.3, 0.3, 0.12], [1.2, 0.25, 0.25, 0.1, 0, 0.12], [2.6, 0.16, 0.16, 0.06, 0, 0.4], [3.6, 0.07, 0.07, 0.03, 0, 0.75]], DOG.white);
    node.tail = createNode({ position: { x: 0, y: 4.9 * u, z: -3.0 * u }, geometry: H.scaled(turn(tail, -(Math.PI / 2 + 0.85), 0, 0, 0, 0, 0), u) });
    addChild(node, node.tail);
    node.packAt = { y: 6.0 * u, z: -0.6 * u, scale: 0.45 };
    return node;
  };
  BL.characters.add({
    handle: "MrHodlX",
    joined: 1788800920,
    lastCommit: 1788200000,
    look: { gasMask: true, stoneAxe: true, hairless: true, noBrow: true, face: "none", height: 1.3 },
    dress: {
      club: (k) => ({ default: hockeyStickGeometry(k.h), rest: { x: 0, y: Math.PI / 2, z: 0.24 }, carry: { x: 0, y: Math.PI / 2, z: 0.95 } }),
      headgear(k) {
        const h = k.h;
        addChild(k.parts.head, createNode({ scale: { x: h, y: h, z: h }, geometry: gasMaskGeometry() }));
        addChild(k.parts.head, createNode({ scale: { x: h, y: h, z: h }, geometry: hoodGeometry() }));
      },
      torso(k, v) { v.fill(0, 8, 0, 7, 0, 5, k.color("#222227")); },
      gear(k) { sleeves(k); },
      extras(k) {
        addChild(k.root, createNode({ geometry: cloak(k) }));
        addChild(k.parts.torso, createNode({ position: { x: 0, y: 0.34 * k.h, z: 0.205 * k.h }, scale: { x: k.h, y: k.h, z: k.h }, geometry: coin() }));
        k.parts.dog = dog(k);
        addChild(k.root, k.parts.dog);
      }
    }
  });
})();
