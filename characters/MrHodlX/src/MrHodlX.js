(() => {
  "use strict";
  const BL = window.BL;
  const { box, lathe, merge, forward, cached, geometry, pushVert, face } = BL.models;
  const { hexToRgb } = BL.math;
  const { createNode, addChild } = BL.scene;
  const orange="#f7931a", coal="#222227", black="#111115", amber="#b8560c";
  const hash=(i)=>Math.imul(i+71,1597334677)>>>0;
  const gasMaskGeometry=cached(()=>{
    const edge="#151c1c",metal="#687572",steel="#404c4a",brass="#b88851",g=geometry();
    const parts=[g,lathe({profile:[[0,-.066],[.273,-.066],[.306,-.027],[.306,.04],[.308,.21],[.301,.34],[.26,.47],[.17,.59],[.086,.637],[0,.65]],segments:20,color:"#303631"})];
    const disc=(x,y,z,profile,color,segments=16,emissive=0)=>parts.push(forward(lathe({profile,segments,color,emissive}),{x,y,z}));
    const pad=(x,y,z,w,h,d,c)=>parts.push(box({w,h,d,color:c,offset:{x,y,z}}));
    for(const s of [-1,1]){
      const x=s*.123,b=s*.218;
      for(const [a,y,dy,w,r] of [[.54,.256,.09,.044,.31],[.77,.111,-.042,.033,.311]]){
        const rows=[];
        for(let i=0;i<=9;i++){
          const t=i/9,q=a+(Math.PI-a)*t,h=y+dy*t;
          rows.push([-1,1].map(j=>pushVert(g,s*r*Math.sin(q),h+j*w/2,r*Math.cos(q))));
          if(i){
            const [l,m]=rows[i-1],[n,p]=rows[i],f=[l,n,p,m];
            face(g,s>0?f:f.reverse(),hexToRgb(i===2?steel:edge));
          }
        }
      }
      disc(x,.245,.222,[[.086,0],[.108,.041],[.108,.077],[.096,.091]],edge);
      disc(x,.245,.296,[[.099,0],[.102,.01],[.092,.023],[.082,.023],[.078,.016]],metal);
      disc(x,.245,.308,[[.083,0],[.08,.009],[.071,.009],[.068,.006]],edge);
      disc(x,.245,.313,[[.071,0],[.065,.005],[.05,.006],[0,.006]],"#e04912",16,.52);
      disc(x,.245,.319,[[.049,0],[.045,.002],[0,.002]],"#a42d11",12,.33);
      pad(x-.023,.273,.323,.029,.009,.004,"#ffce86");
      pad(x-.04,.261,.323,.007,.008,.004,"#ff9952");
      disc(b,.086,.168,[[.047,0],[.056,.064],[.056,.13],[.047,.145],[0,.145]],edge,12);
      disc(b,.086,.289,[[.057,0],[.058,.014],[.051,.026],[.039,.026],[.035,.021]],metal,12);
      for(const dz of [.234,.257])disc(b,.086,dz,[[.055,0],[.061,.004],[.061,.012],[.055,.015]],steel,12);
      for(const j of [-1,0,1])pad(b,.086+.016*j,.315,j?.052:.066,.006,.006,steel);
      disc(s*.231,.274,.217,[[.014,0],[.014,.013],[.01,.018],[0,.018]],brass,8);
    }
    const hub=(z,p,c)=>disc(0,.096,z,p,c,20);
    hub(.239,[[.153,0],[.162,.058],[.127,.116],[.128,.175]],edge);
    hub(.363,[[.125,0],[.138,.011],[.138,.076],[.125,.088],[0,.088]],steel);
    for(const z of [.38,.4,.42])hub(z,[[.137,0],[.144,.004],[.144,.011],[.137,.014]],edge);
    hub(.436,[[.138,0],[.136,.01],[.124,.021],[.111,.021],[.104,.013]],metal);
    for(let i=0;i<7;i++){
      const a=(i-1)*Math.PI/3,r=i ? .065 : 0,x=r*Math.cos(a),y=.096+r*Math.sin(a);
      disc(x,y,.451,[[.027,0],[.023,.005],[.019,.005],[.017,.001]],metal,10);
      disc(x,y,.452,[[.018,0],[0,0]],"#080d0c",10);
    }
    return merge(...parts);
  });
  const hockeyStickGeometry=h=>{
    const u=h/16,g=geometry(),tape=["#eeeae0","#d9d6cc","#e5e2d8"],edge="#a9a9a3",seam="#858680";
    let prev;
    const cut=(x,y,z,nx,ny,w,d,skew,c,e=edge)=>{
      const r=Math.min(.12,d*.4),idx=[];
      for(const [a,b] of [[-w+r,-d],[w-r,-d],[w,-d+r],[w,d-r],[w-r,d],[-w+r,d],[-w,d-r],[-w,-d+r]]){
        const t=a*skew;
        idx.push(pushVert(g,(x+a*nx-t*ny)*u,(y+a*ny+t*nx)*u,(z+b)*u));
      }
      if(!prev)face(g,idx,hexToRgb(c));
      else for(let i=0;i<8;i++){
        const j=(i+1)%8;
        face(g,[prev[i],idx[i],idx[j],prev[j]],hexToRgb(i%4===0?c:e));
      }
      prev=idx;
    };
    const shaft=(y,w,d,a,c,e)=>cut(0,y,0,1,0,w,d,a,c,e);
    shaft(-3,.84,.58,0,edge);
    shaft(-2.88,.96,.69,0,tape[0]);
    shaft(-2.52,.96,.69,0,tape[1]);
    shaft(-2.4,.82,.55,0,edge);
    for(let i=0;i<7;i++){
      const y=-1.84+.58*i;
      shaft(y,.82,.55,.18,tape[hash(i)%3]);
      shaft(y+.048,.81,.54,.18,seam,seam);
    }
    shaft(1.91,.79,.51,0,edge);
    shaft(2.08,.79,.51,0,black,black);
    shaft(2.16,.79,.51,0,orange,amber);
    const graphite="#292e31",side="#171c1f";
    shaft(15.2,.79,.51,0,graphite,side);
    const blade=(t,c=graphite,e=side,a=0,wrap=0)=>{
      const l=Math.min(1,t/.4),toe=Math.sqrt(Math.max(.01,1-(Math.max(0,t-.78)/.22)**2));
      const dx=8.5*(4*t-3*t*t),dy=8.4*(1-t)**2,n=Math.hypot(dx,dy);
      cut(-8.5*t*t*(2-t),18-2.8*(1-t)**3,1.15*t*t*(3-2*t),dy/n,dx/n,
        (.79+.86*l*l*(3-2*l)+wrap)*toe,(.51-.1*t+wrap)*toe,a,c,e);
    };
    for(let i=1;i<=9;i++)blade(i*.035);
    blade(.35,graphite,side,.09);
    for(let i=0;i<7;i++){
      const t=.35+.064*i;
      blade(t+.006,seam,seam,.09,.032);
      blade(t+.064,tape[hash(i+17)%3],edge,.09,.032);
    }
    blade(.806,seam,seam,.09);
    for(const t of [.84,.89,.93,.96,.98,.995,1])blade(t);
    face(g,prev.reverse(),hexToRgb(side));
    g.stoneAxe=true;
    g.weaponLength=20*u;
    return g;
  };
  const hoodGeometry=cached(()=>{
    const g=geometry(),n=22,rows=[],rim=hexToRgb(orange),cloth=hexToRgb(coal),lining=hexToRgb(black);
    const row=(y,r,w,z=0,t=0)=>{
      const a=Math.asin(w/r),ids=[];
      for(let i=0;i<=n;i++){
        const q=Math.PI/2+a+(Math.PI*2-2*a)*i/n;
        ids.push([r*Math.cos(q),y,z+r*Math.sin(q)]);
      }
      const inner=ids.map(([x,y,d])=>[x*(1-.012/r),y,z+(d-z)*(1-.012/r)]);
      const lip=[0,n].map(i=>{
        const [x,y,d]=ids[i],s=i?1:-1;
        return [x-s*.018*Math.cos(t),y-.018*Math.sin(t),d+.012];
      });
      rows.push({ids:ids.map(p=>pushVert(g,...p)),inner:inner.map(p=>pushVert(g,...p)),lip:lip.map(p=>pushVert(g,...p))});
    };
    row(-.14,.355,.27,-.01);
    row(-.05,.345,.276);
    row(.1,.35,.289);
    for(let i=0;i<=10;i++){
      const t=i*Math.PI/20,y=.32*Math.sin(t);
      row(.3+y,.35*Math.sqrt(1-(y/.385)**2),i===10?0:.29*Math.cos(t),0,t);
    }
    const end=rows.length-1;
    for(const deg of [64,72,80,87]){
      const t=deg*Math.PI/180;
      row(.3+.385*Math.sin(t),.35*Math.cos(t),0);
    }
    const bind=q=>{face(g,q,rim);face(g,q.slice().reverse(),rim)};
    for(let i=1;i<rows.length;i++){
      const a=rows[i-1],b=rows[i];
      for(let j=0;j<n;j++){
        face(g,[a.ids[j],b.ids[j],b.ids[j+1],a.ids[j+1]],cloth);
        face(g,[a.inner[j+1],b.inner[j+1],b.inner[j],a.inner[j]],lining);
        if(i===1)bind([a.ids[j],a.ids[j+1],a.inner[j+1],a.inner[j]]);
      }
      if(i<=end)for(const s of [0,1]){
        const j=s*n;
        bind([a.ids[j],b.ids[j],b.lip[s],a.lip[s]]);
        bind([a.lip[s],b.lip[s],b.inner[j],a.inner[j]]);
      }
    }
    face(g,rows.at(-1).ids.slice(0,n).reverse(),cloth);
    face(g,rows.at(-1).inner.slice(0,n),lining);
    return g;
  });
  const cloak=k=>{
    const H=BL.heroBody,T=H.trunk(k.traits.slim,k.traits.bodyShape),g=geometry();
    const waist=Math.max(.17,T.belt-.55),top=waist+1.78,hem=-k.legH/k.u+.6;
    const levels=(lo,hi,more=[])=>[lo,...T.heights.filter(y=>y>lo&&y<hi),...more,hi].sort((a,b)=>a-b);
    const wrap=(y,d)=>{
      const [x,z,c,m,b=c]=T.ring(y);
      return [[x-c,z],[x,z-c],[x,b-z],[x-b,-z],[b-x,-z],[-x,b-z],[-x,z-c],[c-x,z]].map(([a,h])=>
        T.lift([a,y,h+m],[a/x,0,h/z],d));
    };
    const strip=(rows,shade,open=false)=>{
      let prev;
      for(let i=0;i<rows.length;i++){
        const row=rows[i].map(p=>pushVert(g,...p));
        if(i)for(let j=0;j<row.length-(open?1:0);j++){
          const n=(j+1)%row.length,col=shade(i,j);
          if(!col)continue;
          const q=[prev[j],prev[n],row[n],row[j]];
          face(g,q,hexToRgb(col));
          if(open)face(g,q.slice().reverse(),hexToRgb(black));
        }
        prev=row;
      }
    };
    const ys=levels(T.low,T.top);
    strip(ys.map(y=>wrap(y,.115)),(i,j)=>{
      if(ys[i]>T.top-3.3&&(j===1||j===5))return null;
      return [0,2,4,6].includes(j)?"#1b1b20":coal;
    });
    const chest=levels(top-.12,T.top);
    const lapel=chest.map(y=>{
      const x=.19+1.48*((y-top)/(T.top-top))**2;
      return [-x-.15,-x,-.063,.063,x,x+.15].map(a=>T.lift([a,y,T.front(y)],[0,0,1],.165));
    });
    strip(lapel,(_,j)=>[black,"#2b2b30",orange,"#25252b",black][j],true);
    const [w,d,hipCut,cz]=T.ring(T.low);
    const tails=[[hem,1,0],[hem+.11,1,.01],[hem+.34,1,.045],[hem+.43,1,.06],[-3.25,.49,.45],[-1.6,.21,.74],[T.low,.07,.9],[waist+.22,0,1]];
    strip(tails.map(([y,f,t])=>{
      const x=w+.225+.7*(1-t),z=d+.25+.86*(1-t),cut=.74+.26*(1-t)+Math.max(0,hipCut-.74)*t;
      const v=.06+f*(x-cut-.47),rise=1.36*f;
      const side=[[v,y+rise,z],[v+.18,y+rise*.97,z],[v+.27,y+rise*.96,z],[x-cut,y+rise*.71,z],
        [x,y+rise*.32,z-cut],[x,y,cut-z],[x-cut,y,-z]];
      return [...side,...side.slice().reverse().map(([a,b,c])=>[-a,b,c])].map(([a,b,c])=>[a,b,c+cz]);
    }),(i,j)=>{
      const s=Math.min(j,12-j);
      if(i===1)return amber;
      if(i===2||s===0)return orange;
      if(i===3||s===1)return black;
      return s===3||s===5?"#1b1b20":coal;
    },true);
    const sash=levels(waist,top,[waist+.12,waist+.75,waist+.87,top-.14]);
    strip([wrap(waist,.09),...sash.map(y=>wrap(y,y===waist||y===top ? .32 : .43)),wrap(top,.09)],i=>{
      if(i===1||i>sash.length)return "#813905";
      const h=sash[i-1]-waist;
      return h<.13||h>1.65?amber:h>.75&&h<.88?"#d8700e":orange;
    });
    const z=Math.max(...sash.map(y=>T.front(y)))+.417,y=waist+.85;
    const fold=(pts,off,depth,c)=>H.slab(g,pts.map(([a,b])=>[a,y+b,z+off]),[0,0,1],depth,.89,c,amber);
    fold([[.92,-.14],[1.48,-.1],[1.26,-1.87],[.94,-1.63],[.67,-1.72]],0,.16,"#e47a10");
    fold([[1.25,.12],[1.92,.18],[2.53,-1.36],[1.94,-1.6]],0,.18,orange);
    fold([[.64,.36],[1.72,.52],[2.02,-.25],[.86,-.53]],.13,.24,orange);
    fold([[.96,.51],[1.37,.55],[1.74,-.47],[1.32,-.51]],.37,.08,"#ffae40");
    return H.scaled(g,k.u);
  };
  const sleeves=k=>{
    const H=BL.heroBody,v=BL.models.makeVox(),s=k.color(coal),l=BL.models.makeVox();
    v.fill(-1,3,0,1,-1,3,k.skinJ);
    v.fill(0,2,2,7,0,2,s);
    v.fill(-1,3,8,10,-1,3,s);
    v.fill(0,2,2,2,0,2,k.color(black));
    l.fill(0,3,2,4,0,3,k.color("#2b2d33"));
    l.fill(0,3,1,1,0,5,k.color("#202126"));
    l.fill(0,3,0,0,0,5,k.color("#0d0d10"));
    k.parts.armR.geometry=k.parts.armL.geometry=k.vg(v,{x:-1.5*k.u,y:-11*k.u,z:-1.5*k.u});
    k.parts.legR.geometry=k.parts.legL.geometry=k.vg(l,{x:-2*k.u,y:-5*k.u,z:-2.5*k.u});
    const {slim,bodyShape}=k.traits,lean=bodyShape==="lean",big=bodyShape==="big",wide=bodyShape==="beer-belly";
    const x=(slim ? .82 : 1.46)*(lean ? .76 : big ? 1.06 : 1),z=x+.07,strap="#35363d";
    const cuff=H.loft(geometry(),[[-2.54,.04],[-2.67,.16],[-2.8,.16],[-3.16,.12],[-3.57,.13],[-3.69,.05]]
      .map(([y,d])=>[y-(slim ? .36 : 0),x+d,z+d,.42]),[black,amber,orange,black,strap]);
    const boot=geometry(),w=slim?(lean ? .85 : big?1.31:1.08):(lean?1.1:big||wide?1.96:1.61);
    const d=slim?(lean ? .9 : big?1.51:1.25):(lean?1.34:big?2.21:wide?2.14:1.8);
    H.loft(boot,[[-2.59,0],[-2.67,.09],[-2.81,.09],[-2.88,.05],[-3.3,0],[-4.07,-.04],[-4.2,-.12]]
      .map(([y,r])=>[y,w+r,d+r,.42]),[black,strap,amber,"#1b1b20","#1b1b20",black]);
    for(const a of [0,1,2]){
      const y=-3.83+a*.36;
      H.slab(boot,H.rect(-w*.72,w*.72,y-.096,y+.096,d+.04,.035,.038),[0,0,1],.055,.92,strap,black);
    }
    H.slab(boot,H.rect(.31*w,.65*w,-3.55,-3.38,d+.095,.03),[0,0,1],.035,.9,"#867362");
    const toe=slim?2.75:lean?2.911:3.55,tw=slim ? .78 : lean ? .84 : 1.2;
    H.slab(boot,H.rect(-tw,tw,-4.57,slim?-4.18:-3.96,toe-.008,.11),[0,0,1],.048,.93,"#292a2f",black);
    H.scaled(cuff,k.u);
    H.scaled(boot,k.u);
    for(const side of ["R","L"]){
      const node=createNode({geometry:cuff});
      node.forearm=0;
      addChild(k.parts["arm"+side],node);
      addChild(k.parts["leg"+side],createNode({geometry:boot}));
    }
  };
  const coin = cached(() => {
    const p = 0.016, W = "#fff6e8", bar = (x0, x1, y0, y1) => box({ w: (x1 - x0) * p, h: (y1 - y0) * p, d: 0.012, color: W, offset: { x: (x0 + x1) / 2 * p, y: (y0 + y1) / 2 * p, z: 0.024 } });
    const glyph = merge(bar(-1.6, -0.5, -3, 3), bar(-1.6, 0.9, 2, 3), bar(-1.6, 1.1, -0.5, 0.5), bar(-1.6, 1.3, -3, -2),
      bar(0.9, 1.9, 0.5, 2), bar(1.1, 2.2, -2, -0.5), bar(-1.1, -0.5, 3, 4), bar(0.1, 0.7, 3, 4), bar(-1.1, -0.5, -4, -3), bar(0.1, 0.7, -4, -3));
    return merge(forward(lathe({ profile: [[0, 0], [0.087, 0], [0.093, 0.005], [0.093, 0.017], [0.088, 0.021], [0, 0.021]], segments: 20, color: "#f7931a" }), { x: 0, y: 0, z: 0 }),
      BL.models.turnedZ(glyph, -0.24));
  });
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
  const fore = (H, sections, colors, y, z) => turn(H.loft(geometry(), sections, colors), Math.PI / 2, 0, 0, 0, y, z);
  const dogEar = (H, s) => {
    const m = (pts) => pts.map(([x, y]) => [x * s, y]);
    const low = plate(H, geometry(), m([[-0.6, 0], [0.6, 0], [0.38, 1.05], [-0.3, 1.05]]), 0.13, DOG.white, DOG.shade);
    H.slab(low, m([[-0.32, 0.15], [0.36, 0.15], [0.22, 1.0], [-0.14, 1.0]]).map(([x, y]) => [x, y, 0.13]), [0, 0, 1], 0.03, 0.9, DOG.pink);
    for (const [x, y] of [[-0.12, 0.35], [0.14, 0.55], [0.02, 0.8], [0.22, 0.3]]) H.slab(low, H.rect(x * s - 0.05, x * s + 0.05, y - 0.05, y + 0.05, 0.16), [0, 0, 1], 0.015, 1, DOG.freckle);
    const tip = turn(plate(H, geometry(), m([[-0.3, 0], [0.38, 0], [0.12, 0.85]]), 0.12, DOG.white, DOG.shade), 1.15, 0, 0, 0, 1.03, 0.02);
    return turn(merge(low, tip), -0.1, 0.4 * s, -0.5 * s, 1.0 * s, 7.85, 3.25);
  };
  const BACK = [[0, 1.1, 1.15, 0.45], [1.0, 1.55, 1.5, 0.55], [2.6, 1.32, 1.25, 0.5, 0, -0.2], [4.3, 1.75, 1.85, 0.62, 0, 0.15], [5.7, 1.55, 1.5, 0.58, 0, -0.1], [6.3, 1.05, 1.0, 0.4, 0, -0.4]];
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
  const dogHat = () => {
    const hat = merge(clankerHat()), v = hat.verts, sx = 1.365 / 0.4, sz = 1.185 / 0.4, sy = (sx + sz) / 2;
    for (let i = 0; i < v.length; i += 3) { v[i] *= sx; v[i + 1] = 7.9 + v[i + 1] * sy; v[i + 2] = 3.57 + v[i + 2] * sz; }
    return hat;
  };
  const skullRings = [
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
      if(side<0)oval(a,7.34,.205,.204,.022,DOG.rim); oval(a,7.34,.165,.148,.047,DOG.ink);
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
    const CW = 1.14, CD = 0.98;
    const band = H.loft(geometry(), [[-0.15, CW - 0.04, CD - 0.04, 0.41], [-0.1, CW, CD, 0.45], [0.1, CW, CD, 0.45], [0.15, CW - 0.04, CD - 0.04, 0.41]], collar, [false, false]);
    H.slab(band, [[0.17, -0.13, -CD], [-0.17, -0.13, -CD], [-0.17, 0.13, -CD], [0.17, 0.13, -CD]], [0, 0, -1], 0.06, 0.7, gold);
    const neckband = turn(band, 0.55, 0, 0, 0, 5.66, 2.95);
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
