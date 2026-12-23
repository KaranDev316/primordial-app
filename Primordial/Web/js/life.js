// ===================== LIVING THINGS =====================
// How everything alive looks: cells, the giants, the hunter, the first plants and phages.
// Nothing here has a face. A cell's state shows in its shape, its movement and its light, and only then in its color.
const rnd = (a, b) => a + Math.random() * (b - a);
const lerp = (a, b, t) => a + (b - a) * t;
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);

const LIFE = (function () {
  'use strict';
  // shared by every shader: the clock, and the color that distance fades into
  const U = { t: { value: 0 }, haze: { value: new THREE.Color('#1a7ba6') }, fog: { value: 0.03 } };

  // ---------- textures ----------
  const TEX = {};
  const canvas = (w, h) => {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return [c, c.getContext('2d')];
  };
  const tex = (c) => {
    const t = new THREE.CanvasTexture(c);
    t.encoding = THREE.sRGBEncoding;
    return t;
  };
  const memo = (k, f) => TEX[k] || (TEX[k] = f());
  const glowTex = () =>
    memo('glow', () => {
      const [c, g] = canvas(128, 128),
        r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
      r.addColorStop(0, 'rgba(255,255,255,1)');
      r.addColorStop(0.25, 'rgba(255,255,255,.5)');
      r.addColorStop(0.6, 'rgba(255,255,255,.1)');
      r.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = r;
      g.fillRect(0, 0, 128, 128);
      return new THREE.CanvasTexture(c);
    });
  // What a cell is full of, in one picture. Red: a loose DNA thread. Green: packed grains. Blue: cloudy cytoplasm.
  // The shader reads it at different depths, so the inside seems to move behind the skin.
  const innerTex = () =>
    memo('inner', () => {
      const N = 512,
        layer = (f) => {
          const [c, g] = canvas(N, N);
          g.fillStyle = '#000';
          g.fillRect(0, 0, N, N);
          f(g);
          return [c, g];
        },
        // draw things that cross an edge on the other side too, so the picture repeats without a seam
        wrap = (r, f) => {
          const x = rnd(0, N),
            y = rnd(0, N);
          for (const dx of [-N, 0, N])
            for (const dy of [-N, 0, N])
              if (x + dx > -r && x + dx < N + r && y + dy > -r && y + dy < N + r) f(x + dx, y + dy);
        },
        ball = (g, x, y, r, stops, off = 0) => {
          const q = g.createRadialGradient(x - r * off, y - r * off, 0, x, y, r);
          stops.forEach(([k, v]) => q.addColorStop(k, v));
          g.fillStyle = q;
          g.beginPath();
          g.arc(x, y, r, 0, 7);
          g.fill();
        };
      const [, clouds] = layer((g) => {
        g.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 46; i++) {
          const r = rnd(40, 110);
          wrap(r, (x, y) =>
            ball(g, x, y, r, [
              [0, 'rgba(255,255,255,.2)'],
              [1, 'rgba(255,255,255,0)'],
            ]),
          );
        }
      });
      const [, grains] = layer((g) => {
        for (let i = 0; i < 4200; i++) {
          const r = i < 260 ? rnd(12, 20) : rnd(4, 10),
            v = rnd(0.45, 1);
          wrap(r, (x, y) =>
            ball(
              g,
              x,
              y,
              r,
              [
                [0, `rgba(${(255 * v) | 0},0,0,.95)`],
                [0.55, `rgba(${(120 * v) | 0},0,0,.8)`],
                [0.92, 'rgba(18,0,0,.55)'],
                [1, 'rgba(0,0,0,0)'],
              ],
              0.35,
            ),
          );
        }
      });
      // one long closed thread, folded over itself
      const [, dna] = layer((g) => {
        const fold = [
            [1, 74],
            [2, 44],
            [3, 40],
            [5, 26],
            [8, 16],
          ].map(([k, r]) => [k, r, rnd(0, 6), rnd(0, 6)]),
          path = [];
        for (let i = 0; i <= 700; i++) {
          const u = (i / 700) * Math.PI * 2;
          let x = 256,
            y = 256;
          for (const [k, r, p, q] of fold) {
            x += Math.cos(k * u + p) * r;
            y += Math.sin(k * u + q) * r * 0.92;
          }
          path.push([x, y]);
        }
        for (const [w, v] of [
          [26, 40],
          [11, 90],
          [4, 170],
        ]) {
          g.strokeStyle = `rgb(${v},${v},${v})`;
          g.lineWidth = w;
          g.lineJoin = 'round';
          g.beginPath();
          path.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
          g.closePath();
          g.stroke();
        }
      });
      const [c, out] = layer(() => {}),
        read = (g) => g.getImageData(0, 0, N, N).data,
        [R, G, B] = [dna, grains, clouds].map(read),
        mix = out.getImageData(0, 0, N, N);
      for (let i = 0; i < R.length; i += 4) {
        mix.data[i] = R[i];
        mix.data[i + 1] = G[i];
        mix.data[i + 2] = B[i];
      }
      out.putImageData(mix, 0, 0);
      const t = new THREE.CanvasTexture(c);
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      return t;
    });
  const badgeTex = (gene) =>
    memo('b_' + gene, () => {
      const [c, g] = canvas(128, 128);
      g.fillStyle = GCOL[gene];
      g.beginPath();
      g.arc(64, 64, 54, 0, 7);
      g.fill();
      g.lineWidth = 9;
      g.strokeStyle = '#fff';
      g.stroke();
      drawIcon(g, gene, 64, 64, 68, '#fff');
      return tex(c);
    });

  // the ring of thin fingers around the tail of a collared cell
  const fingerTex = () =>
    memo('fingers', () => {
      const [c, g] = canvas(256, 64);
      for (let i = 0; i < 32; i++) {
        const q = g.createLinearGradient(0, 0, 0, 64);
        q.addColorStop(0, 'rgba(255,255,255,.15)');
        q.addColorStop(1, 'rgba(255,255,255,.95)');
        g.fillStyle = q;
        g.fillRect(i * 8 + 2, 0, 2.4, 64);
      }
      return new THREE.CanvasTexture(c);
    });

  // ---------- small helpers ----------
  const glowMat = (color, op = 1) =>
    new THREE.SpriteMaterial({
      map: glowTex(),
      color,
      transparent: true,
      opacity: op,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false,
    });
  const glow = (color, op, size) => {
    const s = new THREE.Sprite(glowMat(color, op));
    s.scale.setScalar(size);
    return s;
  };
  // sand, stone and mud: soft light only, which is several times cheaper than a full material
  const matte = (color, o = {}) => new THREE.MeshLambertMaterial(Object.assign({ color }, o));
  const std = (color, o = {}) =>
    new THREE.MeshStandardMaterial(Object.assign({ color, roughness: 0.8, metalness: 0 }, o));

  // ---------- shaders ----------
  // Every outline is a little different: slow lumps, a wobble, a stretch into a rod, a dent if the cell is broken.
  const SHAPE = `uniform float t,ph,wob,lump,rod,dent,sag,maw;
vec3 shape(vec3 p,vec3 n){ float a=sin(p.x*2.1+ph*3.)*sin(p.y*2.3+ph*5.)+.6*sin(p.y*3.7-ph*2.)*sin(p.x*2.9+ph);
 float w=sin(p.x*3.+t*1.3+ph)*sin(p.y*3.4-t*1.1+ph*1.3); vec3 q=p+n*(a*lump+w*wob);
 vec2 d=vec2(cos(ph*4.),sin(ph*4.)); q.xy-=d*smoothstep(.1,1.,dot(p.xy,d))*dent;
 q.x+=clamp(p.x*3.,-1.,1.)*rod; q.y-=sag*(.35*p.y+.25*(1.-p.x*p.x)*max(0.,-p.y));
 if(maw>0.){ float m=smoothstep(.5,1.,p.x); q.yz*=1.+maw*.42*smoothstep(-.1,.62,p.x)*(1.-m*.75)*(1.+.06*sin(t*1.7)); q.x-=m*maw*(1.5+.12*sin(t*1.7)); }
 return q; }`;
  const CELL_V = `${SHAPE}
varying vec3 vN,vV,vP,vQ; void main(){ vec3 q=shape(position,normal); vP=position; vQ=q; vec4 mv=modelViewMatrix*vec4(q,1.);
 vN=normalMatrix*normal; vV=-mv.xyz; gl_Position=projectionMatrix*mv; }`;
  const CELL_F = `precision highp float; uniform sampler2D inner; uniform vec3 col,rim,lit,haze,tone; uniform float t,ph,rod,dull,flash,alpha,brk,coat,glowing,spark,scar,ridge,fog,zoom,food,band;
varying vec3 vN,vV,vP,vQ;
vec2 rot(vec2 p,float a){ float c=cos(a),s=sin(a); return vec2(c*p.x-s*p.y,s*p.x+c*p.y); }
void main(){ vec3 N=normalize(vN),V=normalize(vV); float nv=max(dot(N,V),0.),f=1.-nv,d=length(vV);
 vec2 q=vQ.xy*(1.-.2*nv),L=vec2(-.55,.83); // the body bends light a little, like a lens
 float still=1.-coat; vec2 flow=vec2(sin(t*.17+ph*7.),cos(t*.13+ph*5.))*.05*still;
 vec2 rq=rot(q,ph);
 #ifdef FAR
 vec3 one=texture2D(inner,rq*.4*zoom+flow*2.+ph*.7).rgb; float cloud=one.b,near=one.g,deep=near*.7; // seen from afar, one look is enough
 #else
 float cloud=texture2D(inner,rq*.21*zoom+flow+ph).b, deep=texture2D(inner,rot(q*.85,ph*2.)*.3*zoom-flow*1.5+.37).g, near=texture2D(inner,rq*.44*zoom+flow*2.+ph*.7).g;
 #endif
 float dna=texture2D(inner,.5+rot(q/vec2(1.+rod*.7,1.)-vec2(.05,-.06),ph*3.+sin(t*.11+ph)*.3*still)*.5).r*smoothstep(1.,.5,length(q/vec2(1.+rod,1.)));
 float up=dot(normalize(N.xy+1e-4),L)*f; // light enters at the upper left and gathers on the far side
 vec3 body=mix(col,tone,dull*.8);
 float room=smoothstep(.6,.5,f); // the living inside ends at the inner membrane, a little way below the skin
 vec3 c=body*(.26+.34*cloud+.3*smoothstep(.75,.1,nv))+body*max(0.,-up)*1.2+body*max(0.,up)*.4;
 c+=mix(body,rim,.55)*(deep*.34+near*.62*(.55+.45*cloud))*(1.-dull*.6); c=mix(c,mix(rim,vec3(1.),.3),dna*(.34-.25*dull));
 c+=lit*glowing*(.3*nv*nv+dna*.6+near*.24);
 #ifdef EUK
 vec2 k=vQ.xy-vec2(-.14,.1); float r=length(k*vec2(1.,1.06)),nu=smoothstep(.43,.4,r); c=mix(c,body*(.35+.75*deep)+rim*.18*max(0.,dot(k,L))*2.,nu*.9); c+=rim*smoothstep(.035,0.,abs(r-.42))*.6*(1.-dull); c=mix(c,mix(body,rim,.7),smoothstep(.14,.09,length(k-vec2(.09,-.08)))*.6);
 for(int i=0;i<6;i++){ float a=float(i)*1.05+ph+t*.05*still; vec2 m=rot(vQ.xy-vec2(cos(a),sin(a))*(.66+.04*sin(ph*9.+float(i)*4.)),a*1.7); float e=length(m*vec2(1.,1.9)); vec3 o=mix(vec3(1.,.42,.1),vec3(1.,.8,.45),smoothstep(.16,.0,e)+.25*sin(m.x*70.)); c=mix(c,o,smoothstep(.17,.13,e)*(1.-dull*.7)); c+=vec3(1.,.45,.12)*smoothstep(.34,.1,e)*.22*(1.-dull); }
 #endif
 if(spark>0.){ float s=length(vQ.xy-vec2(.24,-.1)); c+=vec3(1.,.74,.36)*spark*(exp(-s*s*60.)*(1.7+.3*sin(t*2.1))+exp(-s*s*9.)*.42); }
 #ifdef BAND
 c=mix(c,vec3(1.,.68,.3),smoothstep(.11,.07,abs(vQ.x-.12+.12*vQ.y*vQ.y))*smoothstep(.62,.56,abs(vQ.y))*.85);
 #endif
 #ifdef RIDGE
 c*=1.+ridge*.2*sin(vQ.x*34.+sin(vQ.y*5.)*.6);
 #endif
 #ifdef FOOD
 for(int i=0;i<3;i++){ vec2 m=vQ.xy-vec2(-.95+float(i)*.62,.12*sin(float(i)*2.4+t*.3)); float e=length(m); c=mix(c,vec3(.95,.72,.7),smoothstep(.3,.24,e)*.28*food); c+=vec3(1.,.8,.75)*smoothstep(.03,0.,abs(e-.29))*.25*food; }
 #endif
 // the skin: an outer and an inner membrane with a clear gap between them, wider while the cell rests in its coat
 float in0=.57-.17*coat, line=smoothstep(.07,0.,abs(f-in0))*.5+smoothstep(.17,.03,abs(f-.86));
 float gap=mix(1.,smoothstep(.1,.45,sin(atan(vQ.y,vQ.x)*5.+ph*9.)+.35),brk); // a broken cell has holes in it
 vec3 wall=mix(body,rim,.42+.3*coat)*(.62+.4*N.y+.25*near); c=mix(wall,c,smoothstep(in0+.05,in0-.05,f)); c+=rim*line*(.62+.35*N.y)*gap*(1.-dull*.35);
 #ifdef SCAR
 { vec2 s1=vQ.xy-vec2(.34,.42),s2=vQ.xy-vec2(-.5,-.28); float s=smoothstep(.05,.015,abs(s1.x+s1.y*.8+.05*sin(s1.y*22.)))*smoothstep(.34,.24,length(s1))+smoothstep(.045,.012,abs(s2.x-s2.y*1.3+.04*sin(s2.x*30.)))*smoothstep(.3,.2,length(s2)); c=mix(c,vec3(.8,.9,.95),min(1.,s)*.62*scar);
  for(int i=0;i<5;i++){ vec2 m=vQ.xy-vec2(-.42+float(i)*.17,-.02+.05*sin(float(i)*2.)); float e=length(m); c=mix(c,vec3(.5,.3,.95)+.5*smoothstep(.05,.0,length(m-vec2(-.02,.02))),smoothstep(.075,.05,e)*scar*.9); } }
 #endif
 vec3 H=normalize(normalize(vec3(-.45,.75,.6))+V); float h=dot(N,H),sp=smoothstep(.965,.992,h)*(.55+.45*cloud+.3*near),so=pow(max(h,0.),7.); c+=vec3(.95,1.,1.)*(sp*.42+so*.13)*(1.-dull*.6);
 c=mix(c,vec3(1.),flash); float far=1.-exp(-d*d*fog*fog); c=mix(c,haze,far*.72);
 float a=alpha+(.18*cloud+.2*near+.12*deep+dna*.2)*room+line*.45*gap+sp*.4+glowing*nv*.2+spark*.1; a*=mix(1.,.5+.5*gap,brk*smoothstep(.55,.9,f)); gl_FragColor=vec4(c,clamp(a*smoothstep(1.,.95,f),0.,1.)); }`;
  // fine hairs, drawn as thin blades that lie in the plane of the screen
  const HAIR_V = `${SHAPE}
attribute vec2 blade; uniform float len; varying float vK; varying float vD; void main(){ vec3 q=shape(position,normal); vec2 n=normalize(normal.xy+1e-4),s=vec2(-n.y,n.x); float k=blade.x,g=position.z*31.+ph;
 q.xy+=n*len*k*(.6+.4*sin(g*7.)); q.xy+=s*(blade.y*(.008+.012*smoothstep(.1,0.,k))*(1.-k*.7)+k*k*len*(.32*sin(t*2.3+g+q.x*2.)+.25*sin(g*3.))); vK=k; vec4 mv=modelViewMatrix*vec4(q,1.); vD=length(mv.xyz); gl_Position=projectionMatrix*mv; }`;
  const HAIR_F = `precision highp float; uniform vec3 rim,haze; uniform float dull,fog,op; varying float vK,vD; void main(){ float far=1.-exp(-vD*vD*fog*fog); gl_FragColor=vec4(mix(rim*(1.-.45*dull),haze,far*.72),op*(1.-vK*.75)*(1.-.5*dull)); }`;
  const TAIL_V = `uniform float t,ph,go; varying float vK,vD; void main(){ vec3 p=position; float k=max(0.,-p.y); p.x+=sin(k*4.2-t*7.*go+ph)*.17*k; p.z+=cos(k*4.2-t*7.*go+ph)*.17*k; vK=min(1.,k/1.7); vec4 mv=modelViewMatrix*vec4(p,1.); vD=length(mv.xyz); gl_Position=projectionMatrix*mv; }`;

  // ---------- shared shapes ----------
  const GEO = {};
  function hairGeo(n) {
    const pos = [],
      nor = [],
      bl = [],
      ix = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + rnd(-0.05, 0.05),
        z = rnd(-0.15, 0.75),
        r = Math.sqrt(1 - z * z),
        b = pos.length / 3;
      for (const [k, s] of [
        [0, -1],
        [0, 1],
        [0.5, -1],
        [0.5, 1],
        [1, 0],
      ]) {
        pos.push(Math.cos(a) * r, Math.sin(a) * r, z);
        nor.push(Math.cos(a), Math.sin(a), 0);
        bl.push(k, s);
      }
      ix.push(b, b + 1, b + 2, b + 1, b + 3, b + 2, b + 2, b + 3, b + 4);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    g.setAttribute('blade', new THREE.Float32BufferAttribute(bl, 2));
    g.setIndex(ix);
    return g;
  }
  function init() {
    if (GEO.sphere) return;
    GEO.sphere = new THREE.SphereGeometry(1, 36, 26);
    GEO.ball = new THREE.SphereGeometry(1, 24, 16);
    GEO.sphereLo = new THREE.SphereGeometry(1, 12, 10);
    GEO.dna = new THREE.TorusKnotGeometry(0.3, 0.032, 200, 6, 5, 7);
    GEO.ring = new THREE.TorusGeometry(1, 0.05, 8, 44);
    GEO.plasmid = new THREE.TorusGeometry(0.26, 0.06, 10, 30);
    GEO.ico = new THREE.IcosahedronGeometry(0.13, 0);
    GEO.cone = new THREE.ConeGeometry(0.05, 0.28, 6);
    GEO.tail = new THREE.CylinderGeometry(0.028, 0.014, 1.7, 5, 18, true);
    GEO.tail.translate(0, -0.85, 0);
    GEO.collar = new THREE.CylinderGeometry(0.62, 0.3, 0.6, 20, 1, true);
    GEO.collar.translate(0, 0.3, 0);
    GEO.hair = hairGeo(26);
    GEO.fur = hairGeo(150);
  }

  // ---------- skin ----------
  const V = (value) => ({ value });
  function skin(hue, sat, o = {}) {
    const col = new THREE.Color().setHSL(hue, sat, o.l || 0.46),
      rim = new THREE.Color().setHSL(o.rimHue == null ? hue : o.rimHue, 0.75, o.rl || 0.8);
    return new THREE.ShaderMaterial({
      vertexShader: CELL_V,
      fragmentShader: CELL_F,
      defines: Object.fromEntries(
        ['euk', 'far', 'ridge', 'food', 'scar', 'band']
          .filter((k) => o[k])
          .map((k) => [k.toUpperCase(), 1]),
      ),
      transparent: true,
      depthWrite: true,
      side: o.maw ? THREE.DoubleSide : THREE.FrontSide,
      uniforms: {
        t: U.t,
        haze: U.haze,
        fog: U.fog,
        inner: V(innerTex()),
        ph: V(o.ph == null ? rnd(0, 6) : o.ph),
        wob: V(o.wob == null ? 0.03 : o.wob),
        lump: V(o.lump == null ? 0.07 : o.lump),
        rod: V(o.rod || 0),
        dent: V(0),
        sag: V(0),
        maw: V(o.maw || 0),
        col: V(col),
        rim: V(rim),
        tone: V(new THREE.Color('#77808a')),
        lit: V(new THREE.Color('#ffd25a')),
        dull: V(0),
        flash: V(0),
        brk: V(0),
        coat: V(0),
        glowing: V(0),
        spark: V(o.spark || 0),
        scar: V(o.scar === true ? 0 : o.scar || 0),
        ridge: V(o.ridge || 0),
        zoom: V(o.zoom || 1),
        food: V(o.food || 0),
        band: V(1),
        alpha: V(o.alpha == null ? 0.5 : o.alpha),
      },
    });
  }
  const hairs = (mat, geo, len, op) => {
    const u = mat.uniforms,
      m = new THREE.Mesh(
        geo,
        new THREE.ShaderMaterial({
          vertexShader: HAIR_V,
          fragmentShader: HAIR_F,
          transparent: true,
          depthWrite: false,
          side: THREE.DoubleSide,
          uniforms: {
            ...Object.fromEntries(
              [
                't',
                'haze',
                'fog',
                'ph',
                'wob',
                'lump',
                'rod',
                'dent',
                'sag',
                'maw',
                'rim',
                'dull',
              ].map((k) => [k, u[k]]),
            ),
            len: V(len),
            op: V(op),
          },
        }),
      );
    m.renderOrder = 1;
    return m;
  };
  const tail = (mat, go) =>
    new THREE.Mesh(
      GEO.tail,
      new THREE.ShaderMaterial({
        vertexShader: TAIL_V,
        fragmentShader: HAIR_F,
        transparent: true,
        depthWrite: false,
        uniforms: {
          t: U.t,
          haze: U.haze,
          fog: U.fog,
          rim: mat.uniforms.rim,
          dull: mat.uniforms.dull,
          ph: V(rnd(0, 6)),
          go,
          op: V(0.75),
        },
      }),
    );

  // ---------- cells ----------
  // o.rod: how long. o.euk: a bigger cell with a nucleus and power stations. o.fur: long hairs all around.
  function makeCell(hue, o = {}) {
    const g = new THREE.Group(),
      spin = new THREE.Group(),
      mat = skin(hue, o.sat == null ? 0.72 : o.sat, o),
      go = V(1);
    const body = new THREE.Mesh(o.far ? GEO.ball : GEO.sphere, mat);
    body.renderOrder = 2;
    spin.add(body);
    if (!o.bald)
      spin.add(hairs(mat, o.fur ? GEO.fur : GEO.hair, o.fur || 0.24, o.fur ? 0.62 : 0.6));
    for (let i = 0; i < (o.tails || 0); i++) {
      const q = tail(mat, go);
      if (o.up) q.position.set(0, 0.95, -0.2);
      else q.position.set(-0.94 - (o.rod || 0), (i - (o.tails - 1) / 2) * 0.24, -0.1);
      q.rotation.z = (o.up ? Math.PI : -Math.PI / 2) + (i - (o.tails - 1) / 2) * 0.35;
      spin.add(q);
    }
    if (o.collar) {
      const c = new THREE.Mesh(
        GEO.collar,
        new THREE.MeshBasicMaterial({
          map: fingerTex(),
          color: mat.uniforms.rim.value,
          transparent: true,
          opacity: 0.5,
          side: THREE.DoubleSide,
          depthWrite: false,
          fog: false,
          toneMapped: false,
        }),
      );
      c.position.y = 0.82;
      c.renderOrder = 1;
      spin.add(c);
    }
    g.add(spin);
    const gl = glow(0xffd25a, 0, 3.6);
    g.add(gl);
    const badge = new THREE.Sprite(
      new THREE.SpriteMaterial({
        transparent: true,
        depthWrite: false,
        fog: false,
        toneMapped: false,
      }),
    );
    badge.scale.setScalar(0.78);
    badge.position.set(0.8, 0.8, 0.6);
    badge.visible = false;
    badge.renderOrder = 4;
    g.add(badge);
    const lean = o.up ? 0 : rnd(-0.7, 0.7);
    spin.rotation.z = lean;
    g.userData = {
      spin,
      body,
      mat,
      glow: gl,
      badge,
      gene: null,
      go,
      lean,
      ph: rnd(0, 6),
      kind: '',
    };
    return g;
  }
  const near = (u, v, k = 0.08) => (u.value = lerp(u.value, v, k));
  // kind: 'ok' swims, 'scared' trembles and thins out, 'broken' is dented, torn and drifts, 'rest' lies still in a thick coat.
  function setCell(g, { kind, badge, lit, calm }, t) {
    const u = g.userData,
      q = u.mat.uniforms,
      bad = kind === 'broken',
      rest = kind === 'rest',
      scared = kind === 'scared';
    if (u.gene !== badge) {
      u.gene = badge;
      u.badge.visible = !!badge;
      if (badge) {
        u.badge.material.map = badgeTex(badge);
        u.badge.material.needsUpdate = true;
      }
    }
    if (lit) q.lit.value.set(lit === true ? '#ffd25a' : lit);
    near(q.glowing, lit ? 1 : 0, 0.06);
    u.glow.material.opacity = lerp(u.glow.material.opacity, lit ? 0.24 : 0, 0.1);
    u.glow.visible = u.glow.material.opacity > 0.004; // an unseen glow still costs a draw call
    near(q.dull, bad ? 0.9 : scared ? 0.42 : 0);
    near(q.dent, bad ? 0.5 : 0);
    near(q.brk, bad ? 1 : 0);
    near(q.coat, rest ? 1 : 0);
    u.go.value = bad || rest ? 0.08 : scared ? 1.8 : 1;
    q.flash.value *= 0.9;
    const roll = bad
      ? 0.5 + Math.sin(t * 0.4 + u.ph) * 0.15
      : rest
        ? 0
        : Math.sin(t * 0.5 + u.ph) * 0.22;
    u.spin.rotation.z = lerp(u.spin.rotation.z, u.lean + roll, 0.04);
    u.spin.position.x = scared && !calm ? Math.sin(t * 34 + u.ph) * 0.045 : 0;
  }

  // ---------- the giants: big soft cells, nearly empty inside until the guests move in ----------
  function makeHost() {
    const g = new THREE.Group(),
      mat = skin(0.75, 0.5, { l: 0.52, rl: 0.86, alpha: 0.3, lump: 0.2, wob: 0.05, zoom: 0.8 });
    const body = new THREE.Mesh(GEO.sphere, mat);
    body.renderOrder = 2;
    g.add(body);
    // each guest keeps its own skin, inside a second clear one from the giant
    const guests = [];
    for (let i = 0; i < 5; i++) {
      const m = new THREE.Group(),
        q = skin(0.075, 1, { l: 0.5, rl: 0.75, rod: 0.55, ridge: 1.6, alpha: 0.9, lump: 0.03 });
      q.uniforms.glowing.value = 1.2;
      q.uniforms.lit.value.set('#ff8a2a');
      const b = new THREE.Mesh(GEO.sphere, q);
      b.scale.setScalar(0.125);
      b.renderOrder = 3;
      m.add(b, glow(0xff8a2a, 0.4, 0.8));
      m.visible = false;
      g.add(m);
      guests.push(m);
    }
    g.userData = { mat, guests, k: 0 };
    return g;
  }
  function setHost(g, has, burn, t, dying) {
    const u = g.userData,
      q = u.mat.uniforms;
    u.k = lerp(u.k, has ? 1 : 0, 0.03);
    u.guests.forEach((m, i) => {
      m.visible = u.k > 0.05;
      if (!m.visible) return;
      const a = t * 0.22 + i * 1.26;
      m.position.set(Math.cos(a) * 0.52, Math.sin(a * 1.1) * 0.42, 0.45);
      m.rotation.z = a * 1.4;
      m.scale.setScalar(u.k);
    });
    const ill = has ? 0 : dying ? 1 : burn;
    near(q.dull, ill * 0.85, 0.05);
    near(q.sag, ill * 0.55, 0.03);
    near(q.lump, 0.2 - 0.1 * u.k + 0.08 * ill, 0.03);
    near(q.glowing, u.k * 0.35, 0.05);
    q.lit.value.set('#ff9a4a');
  }

  // ---------- the hunter: one giant soft cell whose front opens like a curtain ----------
  function makePredator() {
    const g = new THREE.Group(),
      mat = skin(0.975, 0.72, {
        l: 0.3,
        rl: 0.66,
        rod: 0.75,
        alpha: 0.72,
        lump: 0.09,
        wob: 0.05,
        maw: 1,
        food: 1,
        zoom: 0.8,
      });
    const b = new THREE.Mesh(GEO.sphere, mat);
    b.renderOrder = 2;
    const throat = new THREE.Mesh(
      GEO.sphere,
      new THREE.MeshBasicMaterial({
        color: '#1c040c',
        fog: false,
        transparent: true,
        opacity: 0.85,
      }),
    );
    throat.scale.set(0.5, 0.78, 0.78);
    throat.position.x = 0.62;
    g.add(b, throat, hairs(mat, GEO.fur, 0.2, 0.55));
    g.scale.setScalar(1.15);
    g.userData = { mat, a: 0, lunge: 0, dir: 1 };
    return g;
  }

  // ---------- the first land plants: bare forking stems, no leaves, no true roots ----------
  // many small shapes become one, because every separate shape costs a draw call
  function merge(list) {
    const pos = [],
      nor = [],
      ix = [];
    for (const g of list) {
      const b = pos.length / 3;
      pos.push(...g.attributes.position.array);
      nor.push(...g.attributes.normal.array);
      for (const i of g.index.array) ix.push(b + i);
      g.dispose();
    }
    const out = new THREE.BufferGeometry();
    out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    out.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    out.setIndex(ix);
    return out;
  }
  const pipe = (p0, p1, r, bend) =>
    new THREE.TubeGeometry(
      new THREE.QuadraticBezierCurve3(
        p0,
        p0
          .clone()
          .lerp(p1, 0.5)
          .add(V3(rnd(-bend, bend), 0, rnd(-bend, bend))),
        p1,
      ),
      6,
      r,
      7,
      false,
    );
  function makePlant() {
    const g = new THREE.Group(),
      stems = [],
      ends = [],
      stemMat = std('#3e9a4c', { roughness: 0.55, emissive: '#1d5a22', emissiveIntensity: 0.35 });
    const branch = (p0, dir, len, d) => {
      const p1 = p0.clone().addScaledVector(dir, len);
      stems.push(pipe(p0, p1, 0.075 * Math.pow(0.72, d), 0.07));
      if (d === 3) return ends.push(p1);
      const turn = rnd(-0.7, 0.7);
      for (const s of [-1, 1])
        if (d < 2 || Math.random() < 0.75)
          branch(
            p1,
            dir
              .clone()
              .applyAxisAngle(V3(0, 0, 1), s * rnd(0.26, 0.46))
              .applyAxisAngle(V3(0, 1, 0), turn)
              .normalize(),
            len * rnd(0.6, 0.78),
            d + 1,
          );
        else if (s > 0) ends.push(p1);
    };
    for (let i = 0; i < 3; i++)
      branch(
        V3(rnd(-0.3, 0.3), 0, rnd(-0.2, 0.2)),
        V3((i - 1) * 0.3, 1, 0).normalize(),
        rnd(0.75, 1.15),
        0,
      );
    const hair = [];
    for (let i = 0; i < 9; i++)
      hair.push(
        pipe(V3(rnd(-0.3, 0.3), 0, 4), V3(rnd(-0.9, 0.9), rnd(-1.5, -0.6), 4.05), 0.016, 0.25),
      );
    const caps = ends.map((p) => {
      const c = new THREE.SphereGeometry(1, 10, 8);
      c.scale(0.085, 0.13, 0.085);
      c.translate(p.x, p.y + 0.06, p.z);
      return c;
    });
    const tipMat = std('#7a9a3a', { roughness: 0.5 }),
      tips = new THREE.Mesh(merge(caps), tipMat),
      root = new THREE.Mesh(merge(hair), std('#cdbb92', { roughness: 0.9, fog: false }));
    const shine = glow(0xff6fb5, 0, 4.6);
    shine.position.y = 1.9;
    g.add(new THREE.Mesh(merge(stems), stemMat), tips, root, shine);
    g.userData = { stemMat, tipMat, shine, root, burn: 0, red: 0 };
    return g;
  }
  const cHSL = new THREE.Color(),
    RED = new THREE.Color('#a8325e');
  function setPlant(g, has, burn) {
    const u = g.userData;
    u.burn = lerp(u.burn, burn, 0.06);
    u.red = lerp(u.red, has ? 1 : 0, 0.05);
    cHSL.setHSL(lerp(0.34, 0.08, u.burn), lerp(0.55, 0.45, u.burn), lerp(0.36, 0.26, u.burn));
    u.stemMat.color.copy(cHSL).lerp(RED, u.red * 0.45);
    u.stemMat.emissiveIntensity = 0.35 * (1 - u.burn);
    u.tipMat.color
      .copy(cHSL)
      .offsetHSL(0.04, 0, 0.08)
      .lerp(RED, u.red * 0.8);
    u.shine.material.opacity = u.red * 0.2;
    u.shine.visible = u.red > 0.01;
    g.rotation.z = lerp(g.rotation.z, u.burn * 0.4 * (u.side || 1), 0.05);
    u.root.rotation.z = -g.rotation.z;
  }

  // ---------- the scientist's model organism: a tailed phage ----------
  function makePhage(col = '#8f6bff') {
    const g = new THREE.Group(),
      shell = std(col, {
        roughness: 0.12,
        metalness: 0.2,
        flatShading: true,
        emissive: col,
        emissiveIntensity: 0.22,
        transparent: true,
        opacity: 0.42,
        fog: false,
      }),
      dark = std('#cfc4f4', {
        roughness: 0.3,
        metalness: 0.15,
        emissive: '#5a45b0',
        emissiveIntensity: 0.3,
        fog: false,
      });
    const ico = new THREE.IcosahedronGeometry(0.92, 0),
      head = new THREE.Mesh(ico, shell);
    head.scale.y = 1.22;
    head.position.y = 3.15;
    head.renderOrder = 3;
    const edges = new THREE.LineSegments(
      new THREE.EdgesGeometry(ico),
      new THREE.LineBasicMaterial({
        color: '#e6dcff',
        transparent: true,
        opacity: 0.7,
        fog: false,
      }),
    );
    edges.scale.copy(head.scale);
    edges.position.copy(head.position);
    const dna = new THREE.Mesh(
      GEO.dna,
      std('#8a4bff', { roughness: 0.35, emissive: '#5a1ee0', emissiveIntensity: 0.6, fog: false }),
    );
    dna.scale.setScalar(1.35);
    dna.position.y = 3.15;
    const tail = new THREE.Group();
    for (let i = 0; i < 9; i++) {
      const r = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.062, 8, 20), dark);
      r.rotation.x = Math.PI / 2;
      r.position.y = 0.95 + i * 0.14;
      tail.add(r);
    }
    const part = (r1, r2, h, n, y) => {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, n), dark);
      m.position.y = y;
      return m;
    };
    g.add(head, edges, dna, tail);
    g.add(
      part(0.13, 0.13, 1.5, 10, 1.5),
      part(0.36, 0.36, 0.08, 16, 2.2),
      part(0.42, 0.34, 0.16, 6, 0.82),
    );
    const rod = (a, b, r) => {
      const d = b.clone().sub(a),
        m = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.8, r, d.length(), 8), dark);
      m.position.copy(a).addScaledVector(d, 0.5);
      m.quaternion.setFromUnitVectors(V3(0, 1, 0), d.normalize());
      return m;
    };
    for (let k = 0; k < 6; k++) {
      const a = (k * Math.PI) / 3 + 0.3,
        c = Math.cos(a),
        q = Math.sin(a),
        knee = V3(c * 1.25, 1.75, q * 1.25),
        joint = new THREE.Mesh(GEO.sphereLo, dark);
      joint.scale.setScalar(0.075);
      joint.position.copy(knee);
      g.add(
        rod(V3(c * 0.35, 0.85, q * 0.35), knee, 0.05),
        joint,
        rod(knee, V3(c * 1.75, 0.05, q * 1.75), 0.045),
      );
    }
    g.userData = { head, dna, tail };
    return g;
  }

  // the same phage as one simple shape, for swarms and distant ones
  function miniPhage(col = '#a64be0') {
    const g = new THREE.Group();
    if (!GEO.legs) {
      const list = [new THREE.CylinderGeometry(0.2, 0.2, 1.4, 8).translate(0, 1.55, 0)];
      const rod = (a, b, r) => {
        const d = b.clone().sub(a),
          o = new THREE.Object3D();
        o.position.copy(a).addScaledVector(d, 0.5);
        o.quaternion.setFromUnitVectors(V3(0, 1, 0), d.clone().normalize());
        o.updateMatrix();
        list.push(new THREE.CylinderGeometry(r, r, d.length(), 5).applyMatrix4(o.matrix));
      };
      for (let k = 0; k < 6; k++) {
        const c = Math.cos(k * 1.047),
          q = Math.sin(k * 1.047),
          knee = V3(c * 1.25, 1.7, q * 1.25);
        rod(V3(c * 0.3, 0.85, q * 0.3), knee, 0.08);
        rod(knee, V3(c * 1.75, 0.05, q * 1.75), 0.07);
      }
      GEO.legs = merge(list);
      GEO.capsid = new THREE.IcosahedronGeometry(0.95, 0).scale(1, 1.2, 1).translate(0, 3.1, 0);
    }
    const o = { emissive: col, emissiveIntensity: 0.4, fog: false };
    g.add(
      new THREE.Mesh(GEO.capsid, std(col, { ...o, roughness: 0.2, flatShading: true })),
      new THREE.Mesh(GEO.legs, std('#cfc4f4', { ...o, roughness: 0.4 })),
    );
    return g;
  }

  // ---------- the cast, in close-up ----------
  const CASTING = {
    pip: () => makeCell(0.505, { rod: 0.2, spark: 1, l: 0.42 }),
    murmur: () => makeCell(0.5, { sat: 0.3, l: 0.56, rl: 0.9, fur: 0.55, lump: 0.04 }),
    twins() {
      const g = new THREE.Group(),
        two = [-0.62, 0.62].map((x) => {
          const m = makeCell(0.455, { l: 0.44, lump: 0.03, wob: 0.02, ph: 2, band: x > 0 ? 1 : 0 });
          m.position.x = x;
          m.scale.setScalar(0.72);
          m.userData.spin.rotation.z = m.userData.lean = 0;
          g.add(m);
          return m;
        });
      g.userData = { parts: two, mat: two[0].userData.mat };
      return g;
    },
    grudge: () => makeCell(0.555, { sat: 0.42, l: 0.28, rl: 0.62, scar: 1, lump: 0.12, rod: 0.15 }),
    ember() {
      const g = makeCell(0.07, { rod: 0.6, ridge: 1, l: 0.5, sat: 0.95, tails: 2 }),
        ring = new THREE.Mesh(
          GEO.plasmid,
          new THREE.MeshBasicMaterial({ color: '#fff0b0', fog: false, toneMapped: false }),
        );
      ring.position.z = 0.9;
      ring.scale.setScalar(0.7);
      ring.renderOrder = 3;
      g.userData.spin.add(ring, glow(0xffc14a, 0.55, 2));
      return g;
    },
    mo: () => makeHost(),
    gulp: () => makePredator(),
    sprig() {
      const g = new THREE.Group(),
        p = makePlant();
      p.position.y = -1.1;
      p.scale.setScalar(0.9);
      p.userData.root.position.z = -4; // in the simulation the roots show at the cut edge of the soil
      g.add(p);
      g.userData = { plant: p };
      return g;
    },
    six() {
      const g = new THREE.Group(),
        p = makePhage();
      p.position.y = -1.1;
      p.scale.setScalar(0.55);
      g.add(p);
      g.userData = { turn: p };
      return g;
    },
  };
  const makeCast = (key) => CASTING[key] && CASTING[key]();
  // on: this one is talking right now
  function setCast(g, on, t, calm) {
    const u = g.userData;
    if (u.guests) return setHost(g, false, 0, t);
    if (u.plant) return setPlant(u.plant, false, 0.35);
    if (u.turn) return void (u.turn.rotation.y = calm ? 0.3 : t * 0.3);
    for (const c of u.parts || (u.spin ? [g] : []))
      setCell(c, { kind: 'ok', lit: on && '#ffe2a0', calm }, t);
  }

  return {
    U,
    GEO,
    init,
    canvas,
    tex,
    memo,
    glow,
    glowTex,
    std,
    matte,
    skin,
    merge,
    makeCell,
    setCell,
    makeHost,
    setHost,
    makePredator,
    makePlant,
    setPlant,
    makePhage,
    miniPhage,
    makeCast,
    setCast,
  };
})();
