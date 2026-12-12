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
    for(const side of [-1,1]){
      for(const a of [-.65,.65,2.49,3.79]){
        disc(.123*side+.092*Math.cos(a),.245+.092*Math.sin(a),.318,[[.006,0],[.005,.004],[0,.004]],brass,6);
      }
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
    shaft(2.32,.79,.51,.09,side,side);
    for(const y of [2.47,2.74,3.01]){
      shaft(y,.79,.51,.09,graphite,side);
      shaft(y+.08,.79,.51,.09,amber,side);
    }
    shaft(12.62,.79,.51,0,graphite,side);
    shaft(12.74,.79,.51,0,orange,amber);
    shaft(13.2,.79,.51,0,graphite,side);
    const blade=(t,c=graphite,e=side,a=0,wrap=0)=>{
      const l=Math.min(1,t/.4),toe=Math.sqrt(Math.max(.01,1-(Math.max(0,t-.78)/.22)**2));
      const dx=8.5*(4*t-3*t*t),dy=8.4*(1-t)**2,n=Math.hypot(dx,dy);
      cut(-8.5*t*t*(2-t),16-2.8*(1-t)**3,1.15*t*t*(3-2*t),dy/n,dx/n,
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
    g.weaponLength=18*u;
    return g;
  };
  const hoodGeometry=cached(()=>{
    const g=geometry(),n=24,rows=[],rim=hexToRgb(orange),cloth=hexToRgb(coal),lining=hexToRgb(black);
    const row=(y,r,w,front,back,fall=0,t=0)=>{
      const gap=Math.asin(w/r),outer=[],inner=[],lip=[];
      for(let i=0;i<=n;i++){
        const a=gap+(2*Math.PI-2*gap)*i/n,side=Math.sin(a),f=Math.cos(a);
        const drape=Math.max(0,1-Math.abs(y-.15)/.47);
        const tuck=side*side*(fall*Math.cos(6*a)*.26+.009*drape*Math.min(0,f)*Math.cos(12*a+2*y*side));
        const x=(r+tuck)*side,z=f*((f>0?front:back)+tuck),h=y-fall*(.52*side*side+Math.max(0,-f));
        outer.push(pushVert(g,x,h,z));
        inner.push(pushVert(g,x-.014*side,h-.004,z-.014*f));
        if(!i||i===n)lip.push(pushVert(g,x-(i?-1:1)*.018*Math.cos(t),h-.018*Math.sin(t),z+.009));
      }
      rows.push({outer,inner,lip});
    };
    row(-.114,.371,.163,.259,.333,.048);
    row(-.095,.379,.179,.271,.352,.041);
    row(-.044,.346,.228,.315,.343,.019);
    row(.028,.325,.268,.341,.334,.015);
    row(.115,.327,.291,.359,.348,.009);
    row(.224,.334,.293,.362,.368);
    row(.319,.333,.29,.371,.376);
    for(let i=1;i<=9;i++){
      const t=i*Math.PI/18,u=Math.sin(t);
      row(.319+.213*u,.333-.047*u*u,i===9?0:.29*Math.cos(t),.371-.082*u*u,.376-.054*u*u,0,t);
    }
    const brow=rows.length-1;
    for(const [y,r,z] of [[.576,.257,.257],[.618,.213,.217],[.652,.156,.159],[.673,.093,.096],[.68,.043,.044]])
      row(y,r,0,z,z+.029);
    const bind=q=>{face(g,q,rim);face(g,q.slice().reverse(),rim)};
    for(let i=1;i<rows.length;i++){
      const a=rows[i-1],b=rows[i];
      for(let j=0;j<n;j++){
        face(g,[a.outer[j],a.outer[j+1],b.outer[j+1],b.outer[j]],i===1?hexToRgb("#19191e"):i<11&&(j===8||j===15)?hexToRgb("#202026"):cloth);
        face(g,[a.inner[j],b.inner[j],b.inner[j+1],a.inner[j+1]],lining);
      }
      if(i<=brow)for(const side of [0,1]){
        const j=side*n;
        bind([a.outer[j],b.outer[j],b.lip[side],a.lip[side]]);
        bind([a.lip[side],b.lip[side],b.inner[j],a.inner[j]]);
      }
    }
    const hem=rows[0],top=rows.at(-1);
    const returnEdge=hem.inner.map(j=>pushVert(g,.53*g.verts[3*j],-.065,.49*g.verts[3*j+2]));
    for(let j=0;j<n;j++)face(g,[hem.inner[j],returnEdge[j],returnEdge[j+1],hem.inner[j+1]],lining);
    for(let j=0;j<n;j++)face(g,[hem.outer[j],hem.inner[j],hem.inner[j+1],hem.outer[j+1]],lining);
    face(g,top.outer.slice(0,n).reverse(),cloth);
    face(g,top.inner.slice(0,n),lining);
    return g;
  });
  const cowl=(g,T,strip)=>{
    const shoulder=T.top/16,shift=shoulder-.528125;
    const lift=y=>y+shift*Math.max(0,Math.min(1,(.64-y)/.16));
    const unit=([x,y,z])=>[16*x,16*lift(y),16*z];
    const band=(width,depth,rear,y,frontDrop,backDrop,fold=0)=>{
      const ring=[];
      for(let i=0;i<32;i++){
        const a=i*Math.PI/16,f=Math.cos(a),s=Math.sin(a),b=Math.max(0,-f);
        const tuck=fold*(.55*Math.cos(6*a)+.45*Math.cos(10*a))*s*s;
        const h=y-frontDrop*Math.max(0,f)**3-backDrop*b**3+tuck;
        ring.push(unit([(width+tuck)*s,h,f*((f>0?depth:rear)+tuck)]));
      }
      return ring;
    };
    const mantle=[
      band(.235,.159,.136,.406,.041,.104),
      band(.378,.193,.236,.449,.071,.186,.012),
      band(.422,.212,.287,.466,.064,.188,.009),
      band(.431,.221,.295,.49,.066,.174,.008),
      band(.384,.247,.306,.522,.068,.132,.014),
      band(.35,.248,.289,.534,.06,.105,.008),
      band(.363,.252,.313,.549,.06,.083,.011),
      band(.346,.261,.33,.57,.06,.068,.007),
      band(.301,.244,.292,.584,.052,.049),
      band(.256,.21,.252,.56,.04,.044),
      band(.217,.184,.202,.492,.022,.017)
    ];
    const cloth=[black,"#19191e","#39393f","#29292f",coal,"#17171c","#303036","#28282e","#39393e","#19191e"];
    const edging=[.26,.6].map(t=>mantle[2].map((p,j)=>
      p.map((v,k)=>v+(mantle[3][j][k]-v)*t)));
    strip([...mantle.slice(0,3),...edging,...mantle.slice(3)],(i,j)=>
      i===4&&j>=7&&j<25?(j===7||j===24?amber:orange):cloth[i<=3?i-1:i<=5?2:i-3]);
    const neck=[
      band(.142,.117,.105,.338,0,0),band(.21,.156,.19,.378,0,0),band(.256,.224,.246,.478,.029,0),
      band(.27,.232,.258,.516,.027,0),band(.262,.23,.26,.577,.016,0),
      band(.221,.201,.225,.644,0,0),band(.144,.13,.15,.691,0,0)
    ];
    strip(neck,i=>i===4?"#1e1e24":black);
    face(g,neck[0].map(p=>pushVert(g,...p)),hexToRgb(black));
    face(g,neck.at(-1).map(p=>pushVert(g,...p)).reverse(),hexToRgb(black));
    for(const side of [-1,1]){
      const seam=[[.012,.142,.155],[.034,.213,.165],[.073,.293,.19],[.115,.371,.206],
        [.136,.408,.232],[.154,.442,.252],[.17,.459,.256],[.194,.487,.253],[.213,.518,.229]];
      const panels=seam.map(([x,y,z])=>{
        const depth=Math.max(z,T.front(y*16)/16+.016);
        const points=[[-.014,-.108],[-.025,-.022],[-.009,.005],[.009,.005],[.013,.001],[.055,-.015],[.08,-.053],[.067,-.147]];
        const line=points.map(([dx,dz])=>unit([side*(x+dx),y,depth+dz]));
        return side>0?line:line.reverse();
      });
      strip(panels,(_,j)=>[black,black,orange,amber,"#34343b",black,"#19191e"][side>0?j:6-j],true);
    }
  };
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
    strip(lapel,(_,j)=>[black,"#25252b",black,"#25252b",black][j],true);
    cowl(g,T,strip);
    const [w,d,hipCut,cz]=T.ring(T.low);
    const tails=[[hem,1,0],[hem+.11,1,.01],[hem+.34,1,.045],[hem+.43,1,.06],[-3.25,.49,.45],[-1.6,.21,.74],[T.low,.07,.9],[waist+.22,0,1]];
    strip(tails.map(([y,f,t])=>{
      const x=w+.225+.7*(1-t),z=d+.25+.86*(1-t),cut=.74+.26*(1-t)+Math.max(0,hipCut-.74)*t;
      const v=.06+f*(x-cut-.47),rise=1.36*f;
      const side=[[v,y+rise,z],[v+.18,y+rise*.97,z],[v+.27,y+rise*.96,z],[x-cut,y+rise*.71,z],
        [x,y+rise*.32,z-cut],[x,y,cut-z],[x-cut,y,-z],[.63*(x-cut),y+.08*f,-z-.09*f],
        [.48*(x-cut),y+.09*f,-z+.08*f],[.28*(x-cut),y+.05*f,-z-.04*f]];
      return [...side,...side.slice().reverse().map(([a,b,c])=>[-a,b,c])].map(([a,b,c])=>[a,b,c+cz]);
    }),(i,j)=>{
      const s=Math.min(j,18-j);
      if(i===1)return amber;
      if(i===2||s===0)return orange;
      if(i===3||s===1)return black;
      return s===3||s===5||s===7?"#1b1b20":coal;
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
    fold([[1.29,-.17],[1.49,-.18],[1.19,-1.69],[1.04,-1.66]],.155,.031,"#ffab37");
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
    for(const j of [-1,0,1]){
      const a=slim ? -3.75 : -3.39;
      H.slab(cuff,H.rect(j*.27-.07,j*.27+.07,a-.07,a+.07,z+.127,.025),[0,0,1],.024,.81,"#bb8854",black);
    }
    const boot=geometry(),w=slim?(lean ? .85 : big?1.31:1.08):(lean?1.1:big||wide?1.96:1.61);
    const d=slim?(lean ? .9 : big?1.51:1.25):(lean?1.34:big?2.21:wide?2.14:1.8);
    H.loft(boot,[[-2.59,0],[-2.67,.09],[-2.81,.09],[-2.88,.05],[-3.3,0],[-4.07,-.04],[-4.2,-.12]]
      .map(([y,r])=>[y,w+r,d+r,.42,0,-.2]),[black,strap,amber,"#1b1b20","#1b1b20",black]);
    for(const a of [0,1,2]){
      const y=-3.83+a*.36;
      H.slab(boot,H.rect(-w*.72,w*.72,y-.096,y+.096,d-.16,.035,.038),[0,0,1],.055,.92,strap,black);
    }
    H.slab(boot,H.rect(.31*w,.65*w,-3.55,-3.38,d-.105,.03),[0,0,1],.035,.9,"#867362");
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
    const minted=(profile,color)=>forward(lathe({profile,segments:24,color}),{x:0,y:0,z:0});
    return merge(minted([[0,0],[.084,0],[.096,.006],[.096,.019],[.089,.024],[0,.024]],"#77350a"),
      minted([[.09,.016],[.095,.02],[.09,.027],[.081,.027],[.077,.021]],"#ffb547"),
      minted([[.079,.021],[.079,.025],[0,.025]],orange),BL.models.turnedZ(glyph,-.24));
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
    const m = pts => pts.map(([x,y])=>[x*s,y]);
    const low=plate(H,geometry(),m([[-.49,0],[.45,.04],[.48,.67],[.3,1.14],[-.1,1.27],[-.4,.98]]),.115,DOG.white,DOG.shade);
    const inner=m([[-.33,.19],[.25,.21],[.32,.67],[.14,1.02],[-.19,.89]]);
    H.slab(low,inner.map(([x,y])=>[x,y,.116]),[0,0,1],.039,.74,DOG.pink,"#c97971");
    for(const [x,y] of [[.06,.44],[-.1,.62],[.19,.65]])
      H.slab(low,H.rect(x*s-.034,x*s+.034,y-.03,y+.03,.154),[0,0,1],.009,.9,DOG.freckle);
    const tip=plate(H,geometry(),m([[-.43,0],[.41,.02],[.34,.38],[.075,.88],[-.065,.9],[-.3,.55]]),.095,DOG.white,DOG.shade);
    turn(tip,1.97,.18*s,.23*s,0,1.06,.06);
    return turn(merge(low,tip),-.14,.3*s,-.62*s,1.18*s,7.78,3.34);
  };
  const BACK = [[0,1.05,1.13,.44],[.53,1.51,1.45,.62],[1.25,1.52,1.51,.59],[2.5,1.3,1.28,.52,0,-.19],
    [3.45,1.55,1.66,.66],[4.35,1.72,1.81,.71,0,.08],[5.21,1.7,1.76,.74],[5.91,1.43,1.45,.56,0,-.19],[6.35,.94,.95,.41,0,-.38]];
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
      face(cap, [rings[i][k], rings[i + 1][k], rings[i + 1][q], rings[i][q]], (k+i)%5===1 ? fold : red, { emissive: .08 });
    }
    const [tx, ty, tz] = HAT_SPINE[HAT_SPINE.length - 1];
    return merge(cap,
      lathe({ segments: 14, color: fur, emissive: .1, profile: [[0,-.03],[.34,-.03],[.436,-.03],[.47,.004],[.47,.103],[.446,.14],[.36,.17],[.3,.16]] }),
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
      const streak=(i===17+(j>>1)||i===22+(j>>1)||i===15+j) && j>1 && j<7;
      face(g,[rows[j][i],rows[j][k],rows[j+1][k],rows[j+1][i]],inPatch?(streak?dark:warm):white);
    }
    face(g,rows[0].slice().reverse(),white); face(g,rows.at(-1),white);
    const oval=(a,y,width,height,offset,color)=>{
      const ids=[];
      for(let i=0;i<12;i++){
        const t=i*Math.PI/6,dx=width*Math.cos(t),dy=height*Math.sin(t);
        ids.push(pushVert(g,...coatPoint(y+dy+.13*Math.sign(a)*dx,a+dx,offset)));
      }
      const center=pushVert(g,...coatPoint(y,a,offset+.009)), ink=hexToRgb(color);
      for(let i=0;i<ids.length;i++) face(g,[center,ids[i],ids[(i+1)%ids.length]],ink);
    };
    for(const side of [-1,1]) {
      const a=.45*side;
      oval(a,7.345,.212,.184,.024,side<0?DOG.rim:DOG.brindle);
      oval(a,7.34,.18,.156,.05,DOG.ink);
      oval(a,7.334,.119,.133,.072,"#b36c39");
      oval(a,7.35,.088,.111,.092,"#271c1b");
      oval(a-.041,7.409,.033,.044,.115,"#fffaf1");
      oval(a+.052,7.306,.014,.019,.11,"#e4b481");
    }
    return g;
  };
  const dogBody = (H) => {
    const { white, ink, collar, gold } = DOG;
    const g = fore(H, BACK, white, 4.3, -3.0);
    ticking(H, g);
    H.loft(g, [[3.14,.76,.78,.31,0,2.395],[3.76,1.22,1.04,.43,0,2.53],
      [4.47,1.22,1.10,.44,0,2.56],[5.16,1.074,1.015,.412,0,2.733],
      [5.87,1.04,.99,.41,0,3],[6.6,1,.95,.4,0,3.3]], white);
    const CW = 1.18, CD = 1.081;
    const band = H.loft(geometry(), [[-0.15, CW - 0.04, CD - 0.04, 0.41], [-0.1, CW, CD, 0.45], [0.1, CW, CD, 0.45], [0.15, CW - 0.04, CD - 0.04, 0.41]], collar, [false, false]);
    H.slab(band, [[0.17, -0.13, -CD], [-0.17, -0.13, -CD], [-0.17, 0.13, -CD], [0.17, 0.13, -CD]], [0, 0, -1], 0.06, 0.7, gold);
    for(const y of [-.109,.109])H.loft(band,[[y-.013,CW+.008,CD+.008,.45],[y+.013,CW+.008,CD+.008,.45]],"#477760",[false,false]);
    for(const s of [-1,1])for(const z of [-.41,0,.41])
      H.slab(band,[[-.045,-.046],[.045,-.046],[.045,.046],[-.045,.046]].map(([a,b])=>[s*CW,b,z+a]),[s,0,0],.026,.76,gold);
    const neckband=turn(band,.55,0,0,0,5.714,2.98);
    const muzzle=fore(H,[[0,.88,.59,.29],[.47,.911,.57,.283,0,.04],[.94,.80,.53,.234,0,.074],
      [1.31,.704,.476,.221,0,.119],[1.53,.568,.398,.194,0,.134],[1.625,.436,.341,.168,0,.11]],white,6.52,4.29);
    for(const side of [-1,1]){
      for(const [y,z,x] of [[6.32,5.3,.783],[6.46,5.42,.752],[6.3,5.54,.72],[6.47,5.2,.81]])
        H.slab(muzzle,[[x+.007,y-.025,z-.025],[x-.007,y-.025,z+.025],[x-.007,y+.025,z+.025],[x+.007,y+.025,z-.025]].map(([a,b,c])=>[side*a,b,c]),[side,0,.24],.012,.82,DOG.smudge);
    }
    const nose=fore(H,[[0,.291,.173,.1],[.174,.345,.197,.105],[.314,.329,.182,.111],[.39,.252,.142,.093]],["#382f2e","#201e1e",ink],6.568,5.736);
    H.slab(nose,H.rect(-.097,.094,6.635,6.673,6.126,.019),[0,0,1],.006,1,"#544949");
    for(const side of [-1,1])H.slab(nose,H.rect(side*.131-.064,side*.131+.064,6.51,6.591,6.126,.031,side*.29),[0,0,1],.008,.83,"#080708");
    const jaw=fore(H,[[0,.72,.29,.12],[.75,.627,.245,.13],[1.19,.456,.173,.11],[1.39,.319,.113,.074]],DOG.shade,5.866,4.367);
    const lip=geometry();
    const smile=[[0,6.39,5.923],[0,6.11,5.923],[.158,6.062,5.923],[.298,6.059,5.91],
      [.457,6.058,5.82],[.629,6.057,5.6],[.734,6.07,5.23],[.823,6.126,4.99],[.915,6.2,4.805]];
    for(const s of [-1,1]){
      let prev;
      for(const [i,[x,y,z]] of smile.entries()){
        const pair=[-1,1].map(d=>pushVert(lip,s*x+(i<2?d*.019:i>3?s*d*.029:0),y+(i<2?0:d*.028),z));
        if(i&&!(s<0&&i===1)){
          const q=[...prev,pair[1],pair[0]];
          face(lip,q,hexToRgb("#36282a"));face(lip,q.slice().reverse(),hexToRgb("#36282a"));
        }
        prev=pair;
      }
    }
    const tag=fore(H,[[0,.177,.21,.085],[.046,.204,.237,.094],[.091,.178,.206,.079]],["#77502b",gold],4.855,3.905);
    H.slab(tag,H.rect(-.048,.048,5.012,5.14,3.791,.023),[0,0,1],.2,.94,"#f6cc72");
    H.slab(tag,H.rect(-.092,.092,4.765,4.944,3.996,.067),[0,0,1],.009,.84,"#f6c660");
    return merge(g,dogHead(),neckband,tag,muzzle,nose,jaw,lip,dogEar(H,-1),dogEar(H,1),dogHat());
  };
  const dogLeg = (H, rear) => {
    const g=H.loft(geometry(), rear
      ? [[-3.8,.502,.765,.259,0,.25],[-3.58,.544,.788,.234,0,.25],[-3.33,.426,.469,.172],
        [-2.18,.363,.411,.153,0,-.161],[-1.95,.414,.47,.16,0,-.19],[-1.28,.49,.605,.19,0,.051],[-.658,.66,.786,.235,0,.147],[.35,.727,.85,.265]]
      : [[-3.8,.54,.79,.256,0,.246],[-3.58,.572,.82,.268,0,.238],[-3.31,.46,.531,.172,0,.048],
        [-2.55,.411,.459,.145],[-1.74,.438,.49,.163],[-.86,.55,.607,.226],[.56,.716,.748,.264]], [DOG.shade,DOG.white]);
    for(const x of [-.167,.167])H.slab(g,H.rect(x-.021,x+.021,-3.791,-3.58,rear?1.041:1.059,.017),[0,0,1],.009,.8,"#9e938c");
    if(!rear)for(const [x,y,f] of [[-.1,-2.6,.467],[.14,-2.2,.472],[-.05,-1.6,.509],[.12,-3,.53],[.02,-1.1,.575]])
      H.slab(g,H.rect(x-.04,x+.04,y-.04,y+.04,f),[0,0,1],.013,.85,DOG.spot);
    return g;
  };
  const dog = (k) => {
    const H = BL.heroBody, u = k.u * 1.61, h = k.h;
    const node = createNode({ position: { x: 1.45 * h, y: -k.legH, z: -0.2 * h }, geometry: H.scaled(dogBody(H), u) });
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
