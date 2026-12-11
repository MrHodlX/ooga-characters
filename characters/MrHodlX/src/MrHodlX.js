(() => {
  "use strict";
  const BL = window.BL;
  const { box, lathe, ring, merge, forward, cached, geometry, pushVert, face, tube } = BL.models;
  const { hexToRgb } = BL.math;
  const { createNode, addChild } = BL.scene;
  const gasMaskGeometry = cached(() => {
    const rubber = "#303631", edge = "#202722", metal = "#65706e", bronze = "#9c8064";
    const turned = (profile,color,x,y,z,glow=0) => forward(lathe({profile,segments:16,color,emissive:glow}),{x,y,z});
    const seal = lathe({profile:[[.275,-.06],[.302,.04],[.308,.21],[.301,.34],[.26,.47],[.17,.59],[0,.65]],segments:18,color:rubber});
    const pieces = [seal, turned([[.164,0],[.174,.034],[.138,.107],[.122,.15]],edge,0,.10,.235),
      turned([[.122,0],[.139,.021],[.139,.049],[.123,.069],[0,.069]],metal,0,.10,.39)];
    for (const z of [.403,.422,.443]) pieces.push(turned([[.13,0],[.141,.003],[.141,.008],[.132,.01]],edge,0,.10,z));
    for (let i=0;i<7;i++) {
      const a=(i-1)*Math.PI/3, x = i ? .065 * Math.cos(a) : 0, y = .10 + (i ? .065 * Math.sin(a) : 0);
      pieces.push(turned([[.021,0],[.021,.004],[.017,.007],[0,.007]],"#171e1c",x,y,.459));
    }
    for (const side of [-1,1]) {
      const x=side*.121;
      pieces.push(turned([[.091,0],[.106,.009],[.103,.028],[.088,.037]],edge,x,.232,.257),
        turned([[.092,0],[.096,.009],[.087,.025],[.077,.026]],metal,x,.232,.288),
        turned([[.079,0],[.075,.010],[.061,.018],[0,.020]],"#d94912",x,.232,.313,.65),
        turned([[.048,0],[.042,.005],[0,.007]],"#a82c10",x,.232,.331,.37),
        turned([[.015,0],[0,.003]],"#ffd397",x-.023,.254,.333,.90),
        turned([[.039,0],[.048,.025],[.046,.075],[.037,.10],[0,.102]],metal,side*.215,.093,.214));
      for(const dz of [0,.027]) pieces.push(turned([[.045,0],[.051,.005],[.049,.011]],edge,side*.215,.093,.247+dz));
      pieces.push(turned([[.012,0],[0,.005]],bronze,side*.083,.039,.45));
    }
    return merge(...pieces);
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
  // Rings [rx, rz, y, dz, lift] from angle `from` to `to` (each a number, or a list of one a ring for an opening
  // that widens down a coat); `lift` raises the ring's front by that much, for a hem cut higher in front.
  const shell = (g, rings, from, to, n, inward, inset, tint) => {
    const R = rings.map(([rx, rz, y, dz, lift = 0], i) => {
      const ring = [], a0 = Array.isArray(from) ? from[i] : from, a1 = Array.isArray(to) ? to[i] : to;
      for (let s = 0; s <= n; s++) {
        const a = a0 + (a1 - a0) * s / n;
        ring.push(pushVert(g, Math.cos(a) * (rx - inset), y + lift * Math.max(0, Math.sin(a)) ** 2, Math.sin(a) * (rz - inset) + dz));
      }
      return ring;
    });
    for (let p = 0; p < R.length - 1; p++) for (let s = 0; s < n; s++) {
      const q = [R[p][s], R[p + 1][s], R[p + 1][s + 1], R[p][s + 1]];
      face(g, inward ? q.reverse() : q, tint || (inward ? LINING : CLOTH[n === 20 ? [1,2,1,0,1][s % 5] : (s + p) % 3]));
    }
    return R;
  };
  const both = (g, q, c) => { face(g, q, c); face(g, q.slice().reverse(), c); };
  // Below the brow the hood hangs straight; above it the crown is a round dome (half an ellipse, `HOOD_DOME` tall, a
  // little clear of the respirator's seal) with no peak, and the face opening closes over the brow in a round arch
  // (`HOOD_ARCH` tall, 0.29 wide each side) rather than a point. A ring's opening is its half-angle either side of the front.
  const HOOD_DOME = 0.385, HOOD_ARCH = 0.32;
  const HOOD = [[0.355, 0.35, -0.14, -0.01], [0.345, 0.345, -0.05, 0], [0.35, 0.35, 0.1, 0]], HOOD_OPEN = [0.86, 0.91, 0.98];
  for (const deg of [0, 10, 20, 30, 40, 50, 60, 70, 80, 87]) {
    const t = deg * Math.PI / 180, y = 0.3 + HOOD_DOME * Math.sin(t), r = 0.35 * Math.cos(t);
    HOOD.push([r, r, y, 0]);
    HOOD_OPEN.push(Math.asin(Math.min(1, 0.29 * Math.sqrt(Math.max(0, 1 - ((y - 0.3) / HOOD_ARCH) ** 2)) / r)));
  }
  const hoodGeometry = cached(() => {
    const g=geometry(), n=20, top=HOOD.length-1;
    const from=HOOD_OPEN.map(a=>Math.PI/2+a), to=HOOD_OPEN.map(a=>Math.PI*2.5-a);
    // One whole piece of cloth: a single shade (the light gives it its planes), no back seam, no pleats.
    const outer=shell(g,HOOD,from,to,n,false,0,CLOTH[1]), inner=shell(g,HOOD,from,to,n,true,.013);
    // The opening's cut edges stop where the arch closes; above it the rings run all the way round.
    for(let row=0;row<top;row++) if(HOOD_OPEN[row]>0) for(const end of [0,n]) {
      both(g,[outer[row][end],outer[row+1][end],inner[row+1][end],inner[row][end]],ORANGE);
    }
    for(let j=0;j<n;j++) both(g,[outer[0][j],outer[0][j+1],inner[0][j+1],inner[0][j]],ORANGE);
    face(g,outer[top].slice(0,n).reverse(),CLOTH[1]);
    for(let row=0;row<HOOD.length;row++) for(let j=0;j<=n;j++) {
      for(const idx of [outer[row][j],inner[row][j]]) g.verts[idx*3+1]-=.008*(1-row/HOOD.length)*Math.cos(4*Math.PI*j/n);
    }
    const trim=[];
    for(const j of [0,n]) for(let row=0;row<top;row++) if(HOOD_OPEN[row]>0) {
      const a=3*outer[row][j], b=3*outer[row+1][j], v=g.verts;
      trim.push(BL.models.beam(v[a],v[a+1],v[a+2],v[b],v[b+1],v[b+2],
        .021, "#db882f"));
    }
    return merge(g,...trim);

  });
  const cloaks = new Map();
  const cloak = (k) => {
    const key = k.h + ":" + k.legH;
    if (!cloaks.has(key)) {
      // A hooded robe, closed to the sash and open below it in a widening V, its hem cut higher in front.
      const h = k.h, hem = -k.legH + 0.07 * h, g = geometry(), z = 0.01 * h, O = [0.72, 0.5, 0.2, 0.06];
      const from = O.map((o) => Math.PI / 2 + o), to = O.map((o) => Math.PI * 2.5 - o);
      const low = [[0.33 * h, 0.3 * h, hem, z, 0.09 * h], [0.315 * h, 0.285 * h, (hem - 0.17 * h) / 2, z, 0.04 * h], [0.3 * h, 0.27 * h, -0.17 * h, z], [0.275 * h, 0.24 * h, 0.02 * h, z]];
      const high = [low[3], [0.25 * h, 0.21 * h, 0.1 * h, z]];
      const out = shell(g, low, from, to, 8, false, 0), inn = shell(g, low, from, to, 8, true, 0.012 * h);
      shell(g, high, 0, Math.PI * 2, 8, false, 0);
      for (let p = 0; p < low.length - 1; p++) for (const s of [0, 8]) both(g, [out[p][s], out[p + 1][s], inn[p + 1][s], inn[p][s]], ORANGE);
      for (let s = 0; s < 8; s++) both(g, [out[0][s], out[0][s + 1], inn[0][s + 1], inn[0][s]], ORANGE);
      shell(g, low, from, from.map((a) => a + 0.1), 1, false, -0.005 * h, ORANGE);
      shell(g, low, to.map((a) => a - 0.1), to, 1, false, -0.005 * h, ORANGE);
      shell(g, [low[0], [low[0][0] * 0.99, low[0][1] * 0.99, hem + 0.05 * h, z, low[0][4]]], from[0], to[0], 8, false, -0.005 * h, ORANGE);
      // A wide orange sash, a narrow black belt over it and a black buckle with an orange heart.
      shell(g, [[0.275 * h, 0.24 * h, -0.04 * h, z], [0.272 * h, 0.237 * h, 0.07 * h, z]], 0, Math.PI * 2, 8, false, -0.01 * h, ORANGE);
      shell(g, [[0.275 * h, 0.24 * h, 0.0, z], [0.275 * h, 0.24 * h, 0.035 * h, z]], 0, Math.PI * 2, 8, false, -0.016 * h, LEATHER);
      const y = 0.0175 * h, f = 0.25 * h + z + 0.012 * h;
      cloaks.set(key, merge(g, box({ w: 0.075 * h, h: 0.06 * h, d: 0.02 * h, color: "#141416", offset: { x: 0, y, z: f } }),
        box({ w: 0.035 * h, h: 0.025 * h, d: 0.022 * h, color: "#f7931a", offset: { x: 0, y, z: f + 0.002 * h } })));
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
  // The pet: a white pit mix with a grey-brown brindle patch over his left eye and brow, only a dark rim like
  // eyeliner round his right eye, tan ticking, pink half-folded ears, a black nose and a dark green collar with a
  // gold buckle at the back.
  const DOG = { white: "#f2efe9", shade: "#dcd7ce", patch: "#76614d", brindle: "#3d3028", rim: "#2a2421", smudge: "#9a8d82", pink: "#e8a2a5", ink: "#151414", iris: "#7a4520", collar: "#1f4a37", gold: "#c9a24a", speck: "#b9a999", spot: "#8c837c", freckle: "#7d5a5c" };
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
    for (const [x, y] of [[-0.12, 0.35], [0.14, 0.55], [0.02, 0.8], [0.22, 0.3]]) H.slab(low, H.rect(x * s - 0.05, x * s + 0.05, y - 0.05, y + 0.05, 0.16), [0, 0, 1], 0.015, 1, DOG.freckle);
    const tip = turn(plate(H, geometry(), m([[-0.3, 0], [0.38, 0], [0.12, 0.85]]), 0.12, DOG.white, DOG.shade), 1.15, 0, 0, 0, 1.03, 0.02);
    return turn(merge(low, tip), -0.1, 0.4 * s, -0.5 * s, 1.0 * s, 7.85, 3.25);
  };
  // The trunk's rings, run forward from the rump: a deep chest and broad shoulders over a tucked waist.
  const BACK = [[0, 1.1, 1.15, 0.45], [1.0, 1.55, 1.5, 0.55], [2.6, 1.32, 1.25, 0.5, 0, -0.2], [4.3, 1.75, 1.85, 0.62, 0, 0.15], [5.7, 1.55, 1.5, 0.58, 0, -0.1], [6.3, 1.05, 1.0, 0.4, 0, -0.4]];
  // Light ticking over his back and flanks, at fixed places along the trunk (t forward from the rump, a round from the spine).
  const SPECKS = [[0.9, 0.5], [1.4, 1.1], [1.8, 0.2], [2.2, 1.4], [2.5, 0.8], [2.9, 0.35], [3.2, 1.2], [3.5, 0.6], [3.9, 1.5], [4.1, 0.25], [1.2, 1.7], [3.0, 1.8], [2.0, 0.95], [4.5, 1.0],
    [0.6, 1.3], [1.6, 0.6], [2.7, 1.6], [3.4, 0.15], [3.7, 1.0], [4.2, 1.7], [4.8, 0.5], [2.3, 0.1], [1.0, 0.9], [3.3, 1.55]];
  const ticking = (H, g) => {
    const at = (t) => {
      let i = 0;
      while (i < BACK.length - 2 && BACK[i + 1][0] < t) i++;
      const a = BACK[i], b = BACK[i + 1], f = (t - a[0]) / (b[0] - a[0]), m = (j) => (a[j] || 0) + ((b[j] || 0) - (a[j] || 0)) * f;
      return { hx: m(1), hh: m(2), y: 4.3 - m(5), z: t - 3.0 };
    };
    SPECKS.forEach(([t, a], n) => {
      const w = 0.06 + (n % 3) * 0.025;
      for (const s of [-1, 1]) {
        const tt = t + (s > 0 ? 0.35 : 0);
        const q = at(tt);
        if (a < 0.6) {
          const x = s * a * (q.hx - 0.6), y = q.y + q.hh;
          H.slab(g, [[x - w, y, q.z - w], [x + w, y, q.z - w], [x + w, y, q.z + w], [x - w, y, q.z + w]], [0, 1, 0], 0.012, 1, DOG.speck);
        } else {
          const x = s * q.hx, y = q.y + q.hh - 0.6 - (a - 0.6) * 0.9;
          H.slab(g, [[x, y - w, q.z - w], [x, y - w, q.z + w], [x, y + w, q.z + w], [x, y + w, q.z - w]], [s, 0, 0], 0.012, 1, DOG.speck);
        }
      }
    });
    return g;
  };
  // His Santa hat: the Clankers' own (as poker-statues.js copies it), a bent red cap over a fur band with a pompom.
  // In its frame the band sits at y 0 and hugs a head 0.4 wide; it is stretched to his skull, his ears out past the cap.
  const HAT_SPINE = [[0, .1, 0, .37], [0, .26, -.02, .33], [.02, .42, -.05, .26], [.07, .55, -.09, .19], [.16, .62, -.13, .13],
    [.26, .6, -.16, .09], [.34, .52, -.18, .065], [.39, .42, -.19, .045]];
  const clankerHat = cached(() => {
    const M = BL.models, red = hexToRgb("#c8162e"), fold = hexToRgb("#b8122a"), fur = "#f5f0e8", cap = geometry(), sides = 12, rings = [];
    for (let i = 0; i < HAT_SPINE.length; i++) {
      const [x, y, z, r] = HAT_SPINE[i], a = HAT_SPINE[Math.max(0, i - 1)], b = HAT_SPINE[Math.min(HAT_SPINE.length - 1, i + 1)];
      const tx = b[0] - a[0], ty = b[1] - a[1], tl = Math.hypot(tx, ty) || 1, nx = ty / tl, ny = -tx / tl;
      rings.push(Array.from({ length: sides }, (_, k) => {
        const t = k * Math.PI * 2 / sides;
        return pushVert(cap, x + nx * r * Math.cos(t), y + ny * r * Math.cos(t), z + r * Math.sin(t));
      }));
    }
    for (let i = 0; i + 1 < rings.length; i++) for (let k = 0; k < sides; k++) {
      const q = (k + 1) % sides;
      face(cap, [rings[i][k], rings[i + 1][k], rings[i + 1][q], rings[i][q]], i % 2 ? red : fold, { emissive: .08 });
    }
    const [tx, ty, tz] = HAT_SPINE[HAT_SPINE.length - 1];
    return merge(cap,
      lathe({ segments: 14, color: fur, emissive: .1, profile: [[0, -.03], [.34, -.03], [.43, -.02], [.47, .06], [.45, .14], [.36, .17], [.3, .16]] }),
      M.moved(lathe({ segments: 10, color: fur, emissive: .1, profile: Array.from({ length: 7 }, (_, k) => [Math.sin(Math.PI * k / 6) * .1, -Math.cos(Math.PI * k / 6) * .1]) }), tx + .02, ty - .1, tz));
  });
  // Seated on his crown, above his eyes: the band hugs the skull where it begins (1.33 wide, 1.15 deep at y 7.81).
  const dogHat = () => {
    const hat = merge(clankerHat()), v = hat.verts, sx = 1.365 / 0.4, sz = 1.185 / 0.4, sy = (sx + sz) / 2;
    for (let i = 0; i < v.length; i += 3) { v[i] *= sx; v[i + 1] = 7.9 + v[i + 1] * sy; v[i + 2] = 3.57 + v[i + 2] * sz; }
    return hat;
  };
  // The brindle marking is part of the skull surface. Its borders move from the
  // brow round the left temple to the cheek, on the same rings as the white coat.
  const skullRings = [
    // y, half-width, half-depth, centre z, start and end of the brindle arc
    [6,1.04,1,3.60,.70,.71], [6.47,1.49,1.23,3.60,.78,.79],
    [6.77,1.56,1.29,3.60,.59,1.21], [7.03,1.54,1.29,3.60,.23,1.65],
    [7.35,1.50,1.27,3.60,.12,1.89], [7.62,1.43,1.22,3.60,.16,1.97],
    [7.88,1.29,1.12,3.56,.37,1.88], [8.10,1.10,.99,3.51,.68,1.52],
    [8.22,.98,.91,3.50,1.04,1.05]
  ];
  const coatPoint=(y,a,offset=0)=>{
    let j=0;
    while(j<skullRings.length-2 && skullRings[j+1][0]<y) j++;
    const lo=skullRings[j],hi=skullRings[j+1], t=(y-lo[0])/(hi[0]-lo[0]);
    const rx=lo[1]+t*(hi[1]-lo[1]), rz=lo[2]+t*(hi[2]-lo[2]), cz=lo[3]+t*(hi[3]-lo[3]);
    const x=Math.sin(a), z=Math.cos(a), curve=(Math.abs(x)**3.6+Math.abs(z)**3.6)**(-1/3.6);
    return [x*(rx*curve+offset),y,cz+z*(rz*curve+offset)];
  };
  const dogHead = () => {
    const g=geometry(), white=hexToRgb(DOG.white), warm=hexToRgb(DOG.patch), dark=hexToRgb("#59483d");
    const rows=skullRings.map(([y,,,,left,right])=>{
      const ring=[];
      for(const [a,b,n] of [[-Math.PI,left,14],[left,right,12],[right,Math.PI,6]]) {
        for(let i=0;i<n;i++) ring.push(pushVert(g,...coatPoint(y,a+(b-a)*i/n)));
      }
      return ring;
    });
    for(let j=0;j<rows.length-1;j++) for(let i=0;i<rows[j].length;i++){
      const k=(i+1)%rows[j].length, inPatch=j>0 && i>=14 && i<26;
      const streak=(i===17+(j>>1) || i===22+(j>>1)) && j>1 && j<7;
      face(g,[rows[j][i],rows[j][k],rows[j+1][k],rows[j+1][i]],inPatch?(streak?dark:warm):white);
    }
    face(g,rows[0].slice().reverse(),white); face(g,rows.at(-1),white);
    // The almond rim, iris and catchlight follow the slope of each eye socket.
    const oval=(a,y,width,height,offset,color)=>{
      const ids=[];
      for(let i=0;i<12;i++){
        const t=i*Math.PI/6;
        ids.push(pushVert(g,...coatPoint(y+height*Math.sin(t),a+width*Math.cos(t),offset)));
      }
      const center=pushVert(g,...coatPoint(y,a,offset+.009)), ink=hexToRgb(color);
      for(let i=0;i<ids.length;i++) face(g,[center,ids[i],ids[(i+1)%ids.length]],ink);
    };
    for(const side of [-1,1]) {
      const a=.45*side;
      oval(a,7.34,.205,.204,.022,DOG.rim); oval(a,7.34,.165,.148,.047,DOG.ink);
      oval(a,7.34,.11,.127,.06,DOG.iris); oval(a,7.34,.05,.096,.075,DOG.ink);
      oval(a-.038,7.40,.027,.036,.086,"#fff8ed");
    }
    return g;
  };
  const dogBody = (H) => {
    const { white, ink, collar, gold } = DOG;
    const g = fore(H, BACK, white, 4.3, -3.0);
    ticking(H, g);
    H.loft(g, [[4.6, 1.15, 1.1, 0.45, 0, 2.4], [5.9, 1.05, 1.0, 0.4, 0, 3.0], [6.6, 1.0, 0.95, 0.4, 0, 3.3]], white);
    // The collar, as the island's rescue dogs wear theirs: a thin rounded strap square to the sloping neck,
    // low at the throat and high at the nape, snug round it, with the gold buckle at the back of his neck.
    const CW = 1.14, CD = 0.98;
    const band = H.loft(geometry(), [[-0.15, CW - 0.04, CD - 0.04, 0.41], [-0.1, CW, CD, 0.45], [0.1, CW, CD, 0.45], [0.15, CW - 0.04, CD - 0.04, 0.41]], collar, [false, false]);
    H.slab(band, [[0.17, -0.13, -CD], [-0.17, -0.13, -CD], [-0.17, 0.13, -CD], [0.17, 0.13, -CD]], [0, 0, -1], 0.06, 0.7, gold);
    const neckband = turn(band, 0.55, 0, 0, 0, 5.66, 2.95);
    // A pit mix's snout: from a soft stop under the eyes the bridge slopes gently down to a round leather nose
    // standing proud at its tip, over black lips, a dark philtrum and a lower jaw set back beneath it.
    const muzzle = fore(H, [[0,.92,.62,.30],[.6,.84,.56,.28,0,.03],[1.1,.72,.48,.24,0,.08],[1.4,.62,.43,.21,0,.11],[1.6,.52,.36,.17,0,.14]],white,6.52,4.3);
    for(const side of [-1,1]) for(const [y,z] of [[6.32,5.3],[6.46,5.42],[6.3,5.52],[6.47,5.2]]) H.slab(muzzle,[[side*.705,y-.02,z-.02],[side*.705,y-.02,z+.02],[side*.705,y+.02,z+.02],[side*.705,y+.02,z-.02]],[side,0,0],.008,1,"#a59a90");
    H.slab(muzzle,H.rect(-.03,.03,6.05,6.33,5.902),[0,0,1],.006,1,"#2a2220");
    H.slab(muzzle,H.rect(-.2,.2,6.04,6.1,5.902,.03),[0,0,1],.006,1,"#2a2220");
    const nose = fore(H, [[0,.30,.20,.10],[.15,.37,.23,.12,0,-.01],[.32,.36,.21,.12],[.42,.27,.15,.09,0,.03]],["#3a3132","#211c1d",ink],6.55,5.73);
    H.slab(nose,H.rect(-.1,.1,6.6,6.645,6.15,.02),[0,0,1],.006,1,"#4a4042");
    for(const side of [-1,1]) H.slab(nose,H.rect(side*.135-.06,side*.135+.06,6.47,6.55,6.15,.025,side*.35),[0,0,1],.012,1,"#060607");
    const jaw = fore(H,[[0,.70,.26,.12],[.75,.60,.22,.11],[1.18,.44,.16,.09]],DOG.shade,5.86,4.38);
    const lip = merge(fore(H,[[0,.925,.02,.01,0,.6],[1.1,.725,.02,.01,0,.54],[1.6,.525,.02,.01,0,.49]],"#2a2220",6.52,4.3),
      fore(H,[[.75,.55,.025,.015],[1.19,.42,.025,.015]],"#3a2f2b",6.06,4.38));
    const tag = fore(H,[[0,.19,.20,.09],[.055,.19,.20,.09]],gold,5.65,4.06);
    return merge(g,dogHead(),neckband,tag,muzzle,nose,jaw,lip,dogEar(H,-1),dogEar(H,1),dogHat());
  };
  const dogLeg = (H, rear) => {
    const g = H.loft(geometry(), rear
    ? [[-3.8, 0.5, 0.62, 0.18, 0, 0.15], [-3.45, 0.46, 0.56, 0.16, 0, 0.1], [-2.0, 0.4, 0.45, 0.15, 0, -0.15], [-0.8, 0.62, 0.75, 0.24, 0, -0.05], [0.6, 0.8, 0.95, 0.3]]
    : [[-3.8, 0.5, 0.62, 0.18, 0, 0.15], [-3.45, 0.46, 0.56, 0.16, 0, 0.1], [-1.8, 0.42, 0.48, 0.16], [-0.3, 0.55, 0.62, 0.22], [0.6, 0.7, 0.75, 0.26]], [DOG.shade, DOG.white, DOG.white, DOG.white]);
    for (const x of [-0.18, 0.18]) H.slab(g, H.rect(x - 0.025, x + 0.025, -3.76, -3.48, 0.775), [0, 0, 1], 0.012, 1, "#a9a49c");
    // Small dark spots down the front of his forelegs (x, y, the front's z there).
    if (!rear) for (const [x, y, f] of [[-0.1, -2.6, 0.567], [0.14, -2.2, 0.523], [-0.05, -1.6, 0.49], [0.12, -3.0, 0.611], [0.02, -1.1, 0.513]]) H.slab(g, H.rect(x - 0.04, x + 0.04, y - 0.04, y + 0.04, f), [0, 0, 1], 0.012, 1, DOG.spot);
    return g;
  };
  const dog = (k) => {
    const H = BL.heroBody, u = k.u * 1.61, h = k.h;
    const node = createNode({ position: { x: 1.45 * h, y: -k.legH, z: 0.1 * h }, geometry: H.scaled(dogBody(H), u) });
    const front = H.scaled(dogLeg(H, false), u), back = H.scaled(dogLeg(H, true), u);
    node.legs = [[-0.8, 2.2, front], [0.8, 2.2, front], [-0.85, -2.0, back], [0.85, -2.0, back]].map(([x, z, leg]) => {
      const n = createNode({ position: { x: x * u, y: 3.8 * u, z: z * u }, geometry: leg });
      addChild(node, n);
      return n;
    });
    const tail = H.loft(geometry(), [[0, 0.32, 0.32, 0.12], [1.3, 0.26, 0.26, 0.1, 0, 0.12], [2.9, 0.17, 0.17, 0.06, 0, 0.42], [4.1, 0.07, 0.07, 0.03, 0, 0.8]], DOG.white);
    node.tail = createNode({ position: { x: 0, y: 4.9 * u, z: -3.0 * u }, geometry: H.scaled(turn(tail, -(Math.PI / 2 + 1.1), 0, 0, 0, 0, 0), u) });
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
      },
      hatNodes(k) {
        const h = k.h;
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
