/* Cuarto de Ashley: fondo vivo (cortina, hojas, rayos de sol, brisa con petalos, polvo; de noche lampara, luna, lucecitas y luces de la ciudad).
 *
 *   const sala = AshleyRoom.mount(elemento, { scene: 'dia', base: '/fondos/' });
 *   sala.set('noche');  sala.pause(true);  sala.still(true);  sala.destroy();
 *
 * Opciones: scene 'dia'|'noche' · base carpeta de los archivos · still false · parallax 1 (0 = no sigue al raton)
 *           foco [x, y] parte del cuadro que se conserva al recortar (0..1) · fps 30 · maxAncho 1672 · viento 1
 * Sin WebGL, con el contexto perdido o con "reducir movimiento" se ve el cuadro quieto (<escena>.webp).
 */
(function (raiz) {
  'use strict';
  const W = 1672, H = 941, SOBRA = 1.012;

  // Hojas: [peciolo x, y, punta x, y, radio] en pixeles del cuadro.
  const TIESTO = [[14,484,0,455,18],[48,498,33,466,12],[52,493,90,458,14],[50,499,90,482,11],[84,509,122,498,14],[107,516,172,521,12],[107,518,162,553,13],[72,536,72,510,14],[55,556,47,526,17],[75,541,85,592,17],[78,541,119,596,20],[24,526,8,503,17],[22,549,0,535,16],[22,562,15,597,17],[18,585,0,605,11],[52,612,80,606,8]];
  const ESCENAS = {
    dia: {
      atlas: [742, 716], tinte: [0.142, 0.2992, 0.2711], viento: 1.25, tela: 19, onda: 3.8, polvo: 70, petalos: 30, rayo: [1, 0.76, 0.56, 0.31], hueco: 0.06, mota: [1, 0.95, 0.84], luzPetalo: [1, 1, 1], brisa: 0.9,
      piezas: [
        { q: 'tela', caja: [-24, -24, 338, 692], en: [0, 0] },
        { q: 'cuelga', caja: [1505, -24, 1696, 300], en: [366, 0], pie: [1590, 60], largo: 230, vaiven: 2.6, hojas: [[1552,48,1514,67,14],[1552,50,1545,73,8],[1580,45,1567,87,16],[1572,19,1560,22,10],[1600,25,1585,10,16],[1600,72,1573,103,18],[1625,68,1610,92,12],[1622,103,1651,137,15],[1605,100,1612,125,14],[1588,118,1590,150,12],[1614,143,1628,165,14],[1632,173,1656,192,10],[1600,158,1595,189,16],[1584,160,1571,184,8],[1620,194,1638,219,12],[1578,207,1560,234,13],[1612,218,1622,246,14],[1611,256,1592,265,12],[1612,263,1618,290,13],[1603,272,1589,291,9],[1582,108,1565,140,9],[1632,40,1652,51,10],[1650,30,1668,50,10]] },
        { q: 'planta', caja: [1528, 600, 1696, 850], en: [574, 0], pie: [1668, 826], largo: 190, vaiven: 1.8, hojas: [[1607,675,1536,711,18],[1616,712,1561,763,20],[1645,728,1600,745,14],[1634,686,1662,655,18],[1666,636,1644,613,14],[1668,657,1651,645,12],[1650,728,1622,692,18],[1648,775,1598,833,26],[1642,760,1603,768,12],[1668,768,1662,823,16],[1670,690,1658,720,12]] },
        { q: 'planta', caja: [-24, 440, 180, 712], en: [366, 328], pie: [40, 611], largo: 150, vaiven: 2.2, hojas: TIESTO }
      ]
    },
    noche: {
      atlas: [757, 716], tinte: [0.499, 0.8614, 0.2565], viento: 0.45, tela: 13, onda: 3.2, polvo: 30, petalos: 14, rayo: [0.42, 0.5, 1, 0.13], hueco: 0, mota: [1, 0.66, 0.34], luzPetalo: [0.62, 0.4, 0.46], brisa: 0.3,
      piezas: [
        { q: 'tela', caja: [-24, -24, 325, 692], en: [0, 0] },
        { q: 'cuelga', caja: [1500, -24, 1696, 442], en: [353, 0], pie: [1590, 60], largo: 350, vaiven: 3.6, hojas: [[1552,52,1510,74,13],[1550,55,1544,78,7],[1578,50,1566,87,14],[1572,20,1557,29,9],[1600,30,1585,15,15],[1600,75,1570,111,15],[1622,75,1610,95,11],[1628,108,1650,138,13],[1615,100,1608,130,12],[1582,135,1556,163,11],[1620,140,1612,165,14],[1633,178,1655,195,8],[1580,178,1547,198,9],[1620,195,1637,220,11],[1588,215,1562,234,12],[1560,248,1525,275,13],[1600,225,1587,248,9],[1605,220,1618,248,13],[1566,262,1580,280,10],[1562,265,1552,294,10],[1560,305,1538,329,10],[1568,295,1585,318,8],[1566,352,1541,374,10],[1568,343,1587,362,8],[1567,385,1553,404,7],[1569,385,1583,407,8],[1567,405,1565,434,9]] },
        { q: 'planta', caja: [1528, 596, 1696, 852], en: [553, 276], pie: [1668, 834], largo: 200, vaiven: 1.8, hojas: [[1620,684,1565,722,14],[1600,735,1540,766,11],[1610,738,1580,770,9],[1650,690,1620,655,18],[1664,635,1645,613,12],[1650,728,1607,725,14],[1645,765,1607,823,21],[1668,765,1655,815,16],[1662,652,1648,645,13]] },
        { q: 'planta', caja: [196, 548, 332, 690], en: [553, 536], pie: [260, 631], largo: 60, vaiven: 1.2, tiesto: [225, 293], hojas: [[258,625,235,560,10],[262,625,287,565,10],[250,618,206,590,9],[250,622,205,612,9],[250,628,213,637,8],[275,618,322,610,9],[270,612,300,588,10],[275,626,303,637,8],[262,615,262,574,14]] },
        { q: 'planta', caja: [-24, 440, 180, 712], en: [553, 0], pie: [40, 611], largo: 150, vaiven: 2.2, hojas: TIESTO }
      ]
    }
  };

  // ---------- ruido suave que nunca se repite ----------
  function azar(i, s) { let h = Math.imul(i | 0, 374761393) ^ Math.imul(s | 0, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 2147483648 - 1; }
  function n1(t, s) { const i = Math.floor(t), f = t - i, u = f * f * f * (f * (f * 6 - 15) + 10), a = azar(i, s); return a + (azar(i + 1, s) - a) * u; }
  function n2(x, y, s) { const j = Math.floor(y), f = y - j, u = f * f * f * (f * (f * 6 - 15) + 10), a = n1(x, s + j * 57), b = n1(x, s + (j + 1) * 57); return a + (b - a) * u; }
  function sua(a, b, x) { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }
  // racha de viento 0..1: ratos de calma y soplos desiguales
  function racha(t) { const a = 0.5 + 0.5 * (0.72 * n1(t * 0.15, 11) + 0.42 * n1(t * 0.37, 12)); return sua(0.26, 0.86, a) * (0.86 + 0.14 * n1(t * 0.9, 13)); }

  // ---------- sombreadores ----------
  const CAB = 'precision highp float;\nuniform vec4 uVista;uniform vec2 uPar;\n' +
    'float hondo(float x){return mix(1.,.35,smoothstep(330.,700.,x)*(1.-smoothstep(1150.,1500.,x)));}\n' +
    'vec4 sitio(vec2 p,float k){vec2 q=(p+uPar*k*hondo(p.x))*uVista.xy+uVista.zw;return vec4(q.x,-q.y,0.,1.);}\n';
  const V_FONDO = CAB + 'attribute vec2 aP;varying vec2 p;void main(){p=aP;gl_Position=sitio(aP,1.);}';
  const F_FONDO = 'precision highp float;\nvarying vec2 p;uniform sampler2D uFondo,uMasc,uRuido;uniform vec3 uTinte;uniform vec4 uO1,uO2;uniform vec2 uDer;uniform float uLuz,uNoche,uLamp;\n' +
    'void main(){vec2 T=vec2(1672.,941.);vec3 m=texture2D(uMasc,p/T).rgb;vec3 c;float s;\n' +
    ' if(uNoche<.5){\n' +
    '  float cristal=step(p.x,62.),lib=m.g*(1.-cristal);vec2 n=texture2D(uRuido,p*.0021+uO1.xy).rg-.5;\n' +
    '  vec2 q=p+lib*(uDer*(.45+.55*m.b)+n*vec2(15.,11.)*m.b);\n' +
    '  s=texture2D(uMasc,q/T).r;\n' +
    '  float h=texture2D(uRuido,p*.0011+uO2.xy).r*.6+texture2D(uRuido,p*.0026+uO2.zw).g*.4;\n' +
    '  float k=mix(1.,uLuz*(1.+(h-.5)*(.45+.75*m.b)),lib);\n' +
    '  vec2 f=(texture2D(uRuido,p*.004+uO1.zw).rg-.5)*7.*m.g*cristal;\n' +
    '  c=texture2D(uFondo,(p+f)/T).rgb*(1.+f.x*.022)*(1.+s*uTinte*k);\n' +
    ' }else{\n' +
    '  c=texture2D(uFondo,p/T).rgb;s=m.r;c*=1.+s*uTinte*uLuz;\n' +
    '  float tw=texture2D(uRuido,vec2(m.b*7.31,m.b*3.77)+uO1.xy).r*.65+texture2D(uRuido,vec2(m.b*2.9,m.b*5.3)+uO1.zw).g*.35;\n' +
    '  c*=1.+min(m.g*2.2,1.)*(smoothstep(.2,.85,tw)-.3)*.62;\n' +
    '  vec2 d=(p-vec2(60.,700.))/520.;c*=1.+uLamp*exp(-dot(d,d));\n' +
    ' }\n' +
    ' float g=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));\n' +
    ' gl_FragColor=vec4(c+(g-.5)/255.,1.);}';
  const V_CAPA = CAB + 'attribute vec2 aP,aU;attribute vec3 aD;varying vec2 u,p;varying float l;void main(){u=aU;p=aP;l=aD.z;gl_Position=sitio(aP+aD.xy,1.);}';
  const F_CAPA = 'precision highp float;\nvarying vec2 u,p;varying float l;uniform sampler2D uCapas;uniform float uLamp;\n' +
    'void main(){vec4 c=texture2D(uCapas,u);vec2 d=(p-vec2(60.,700.))/520.;gl_FragColor=vec4(min(c.rgb*l*(1.+uLamp*exp(-dot(d,d))),vec3(c.a)),c.a);}';
  const V_POLVO = CAB + 'attribute vec4 aM;varying float a;uniform float uEsc;void main(){a=aM.w;gl_Position=sitio(aM.xy,1.8);gl_PointSize=max(1.5,aM.z*2.*uEsc);}';
  const F_POLVO = 'precision highp float;\nvarying float a;uniform vec3 uMota;void main(){vec2 d=gl_PointCoord*2.-1.;float r=dot(d,d);float f=exp(-r*3.2)*(1.-smoothstep(.7,1.,r))*a;gl_FragColor=vec4(uMota*f,0.);}';

  // rayos que entran por la ventana: suman luz donde pasan y dejan un pelo mas oscuro lo de en medio
  const F_RAYOS = 'precision highp float;\nvarying vec2 p;uniform sampler2D uRuido;uniform vec4 uRayo,uO1,uO2;uniform float uLuz,uHueco,uNoche;\n' +
    'void main(){vec2 d=p-vec2(-760.,-800.);float a=atan(d.y,d.x),r=length(d);\n' +
    ' float n=texture2D(uRuido,vec2(a*1.15+uO1.x,uO1.y)).r*.62+texture2D(uRuido,vec2(a*2.9-uO1.z,uO1.w)).g*.46;\n' +
    ' float h=smoothstep(.44,.74,n);h*=.8+.4*texture2D(uRuido,p*.0024+uO2.xy).r;\n' +
    ' float lado=smoothstep(.50,.66,a)*(1.-smoothstep(1.12,1.36,a)),lejos=1.-smoothstep(mix(1500.,1150.,uNoche),mix(2850.,1950.,uNoche),r);\n' +
    ' float g=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5;\n' +
    ' gl_FragColor=vec4(uRayo.rgb*uRayo.a*h*lado*lejos*uLuz+g/255.,1.-uHueco*(1.-h)*lado);}';
  // petalos y hojitas: dibujados aqui mismo, sin imagen. aC = esquina, hoja (0 petalo, 1 hoja), borde · aL = luz, opacidad
  const V_PETALO = CAB + 'attribute vec2 aP,aL;attribute vec4 aC;uniform vec2 uSombra;varying vec4 c;varying vec2 l;void main(){c=aC;l=aL;gl_Position=sitio(aP+uSombra*(.6+aC.w*2.),1.35);}';
  const F_PETALO = 'precision highp float;\nvarying vec4 c;varying vec2 l;uniform vec3 uLuzP;uniform float uBlanda;\n' +
    'void main(){float x=c.x*1.12,y=c.y*1.12,b=max(c.w,uBlanda);float q=max(0.,1.-x*x);\n' +
    ' float an=mix(.66*sqrt(q)*(1.+.24*x),.56*q*(1.-.22*x),c.z),m=1.-smoothstep(an-b,an+b*.35,abs(y));\n' +
    ' m*=1.-(1.-c.z)*(1.-smoothstep(.0,b+.06,1.-x-.30*exp(-y*y*52.)));\n' +
    ' vec3 pe=mix(vec3(1.,.60,.66),vec3(1.,.93,.92),smoothstep(-1.,.45,x+abs(y)*.35))*(1.-.10*exp(-y*y*420.)*(1.-smoothstep(.1,.7,x)));\n' +
    ' vec3 ho=mix(vec3(.42,.62,.20),vec3(.70,.82,.36),smoothstep(-.4,.5,y))*(1.+.16*exp(-y*y*600.));\n' +
    ' float o=m*l.y;gl_FragColor=uBlanda>0.?vec4(vec3(.34,.10,.12)*o*.26,o*.26):vec4(min(mix(pe,ho,c.z)*l.x,vec3(1.))*uLuzP*o,o);}';
  const V_BRISA = CAB + 'attribute vec4 aB;varying float a,s;void main(){a=aB.z;s=aB.w;gl_Position=sitio(aB.xy,1.6);}';
  const F_BRISA = 'precision highp float;\nvarying float a,s;void main(){float o=a*(1.-smoothstep(.25,1.,abs(s)));gl_FragColor=vec4(vec3(1.,.985,.96)*o,o);}';

  function programa(gl, v, f) {
    const p = gl.createProgram();
    [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(function (x) {
      const s = gl.createShader(x[0]); gl.shaderSource(s, x[1]); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error('AshleyRoom: ' + gl.getShaderInfoLog(s));
      gl.attachShader(p, s); gl.deleteShader(s);
    });
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error('AshleyRoom: ' + gl.getProgramInfoLog(p));
    const u = {}; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) || 0;
    for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i); u[a.name] = gl.getUniformLocation(p, a.name); }
    return { p: p, u: u };
  }
  function carga(url) {
    return new Promise(function (ok, mal) { const i = new Image(); i.decoding = 'async'; i.onload = function () { ok(i); }; i.onerror = function () { mal(new Error('AshleyRoom: no se pudo cargar ' + url)); }; i.src = url; });
  }
  function ruidoTex() { // 256x256, encaja consigo mismo por los cuatro lados
    const N = 256, d = new Uint8Array(N * N * 4);
    for (let c = 0; c < 2; c++) {
      const v = new Float32Array(N * N); let mi = 9, ma = -9;
      [[8, 1], [16, 0.45], [32, 0.18]].forEach(function (o, k) {
        const g = o[0], r = []; for (let i = 0; i < g * g; i++) r.push(azar(i, 100 + c * 10 + k));
        for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
          const X = x * g / N, Y = y * g / N, i = X | 0, j = Y | 0; let a = X - i, b = Y - j; a = a * a * a * (a * (a * 6 - 15) + 10); b = b * b * b * (b * (b * 6 - 15) + 10);
          const i1 = (i + 1) % g, j1 = (j + 1) % g, p = r[j * g + i] * (1 - a) + r[j * g + i1] * a, q = r[j1 * g + i] * (1 - a) + r[j1 * g + i1] * a;
          v[y * N + x] += (p * (1 - b) + q * b) * o[1];
        }
      });
      for (let i = 0; i < v.length; i++) { mi = Math.min(mi, v[i]); ma = Math.max(ma, v[i]); }
      for (let i = 0; i < v.length; i++) d[i * 4 + c] = (v[i] - mi) / (ma - mi) * 255;
    }
    for (let i = 0; i < N * N; i++) d[i * 4 + 3] = 255;
    return d;
  }

  // ---------- mallas de la cortina y las plantas ----------
  function malla(E) {
    const est = [], ind = [], partes = []; let nv = 0;
    E.piezas.forEach(function (z) {
      const c = z.caja, paso = z.q === 'tela' ? 12 : 8, nx = Math.ceil((c[2] - c[0]) / paso), ny = Math.ceil((c[3] - c[1]) / paso);
      const ini = nv, xs = [], ys = [];
      for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) {
        const x = c[0] + (c[2] - c[0]) * i / nx, y = c[1] + (c[3] - c[1]) * j / ny;
        xs.push(x); ys.push(y); est.push(x, y, (z.en[0] + x - c[0]) / E.atlas[0], (z.en[1] + y - c[1]) / E.atlas[1]); nv++;
      }
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = ini + j * (nx + 1) + i, b = a + 1, d = a + nx + 1, e = d + 1; ind.push(a, d, b, b, d, e); }
      const P = { z: z, ini: ini, n: nv - ini, nx: nx, ny: ny, xs: xs, ys: ys };
      if (z.hojas) { // cada vertice, con las hojas que lo mueven
        P.pesos = xs.map(function (x, k) {
          const y = ys[k], l = []; let suma = 0;
          z.hojas.forEach(function (h, i) {
            const dx = h[2] - h[0], dy = h[3] - h[1], L2 = dx * dx + dy * dy, t = Math.max(0, Math.min(1.08, ((x - h[0]) * dx + (y - h[1]) * dy) / L2));
            const d = Math.hypot(x - h[0] - dx * t, y - h[1] - dy * t), w = 1 - sua(h[4] * 0.95, h[4] * 1.75 + 3, d);
            if (w > 0.004) { l.push([i, w * w]); suma += w * w; }
          });
          const f = suma > 1 ? 1 / suma : 1; let quieto = 1;
          if (z.q === 'planta' && (!z.tiesto || (x > z.tiesto[0] && x < z.tiesto[1]))) quieto = 1 - sua(z.pie[1] - 13, z.pie[1] - 1, y);
          return l.map(function (o) { const h = z.hojas[o[0]]; return [o[0], -(y - h[1]) * o[1] * f * quieto, (x - h[0]) * o[1] * f * quieto]; }).filter(function (o) { return Math.abs(o[1]) + Math.abs(o[2]) > 0.02; });
        });
        P.tallo = xs.map(function (x, k) { const a = z.q === 'cuelga' ? (ys[k] - z.pie[1]) / z.largo : (z.pie[1] - ys[k]) / z.largo; return Math.pow(Math.max(0, a), 1.45); });
        P.amp = z.hojas.map(function (h, i) { const L = Math.hypot(h[2] - h[0], h[3] - h[1]); return Math.min(5.2, Math.max(1.8, L * 0.085)) / L * (0.85 + 0.3 * azar(i, 77)); });
        P.ang = new Float32Array(z.hojas.length);
      }
      partes.push(P);
    });
    return { est: new Float32Array(est), ind: new Uint16Array(ind), partes: partes, dyn: new Float32Array(nv * 3) };
  }
  function mueve(E, M, t, viento, luz) {
    const D = M.dyn, V = E.viento * viento;
    M.partes.forEach(function (P, ip) {
      const z = P.z;
      if (z.q === 'tela') {
        let k = P.ini * 3;
        for (let j = 0; j <= P.ny; j++) {
          const y = P.ys[j * (P.nx + 1)], s = Math.max(0, Math.min(1, (y - 4) / 680)), cae = Math.pow(s, 1.35);
          const g = racha(t - s * 0.75), vai = 0.16 * n1(t * 0.23 - s * 0.5, 21), emp = E.tela * V * (g - 0.27 + vai), viva = (0.35 + 0.85 * g) * V * E.onda;
          for (let i = 0; i <= P.nx; i++, k += 3) {
            const x = P.xs[i], suelta = 1.25 - 0.55 * sua(120, 320, x), abajo = 1 - 0.6 * sua(520, 640, y) * (1 - sua(100, 210, x));
            // pliegues que bajan por la tela con la racha
            const o = n2(x / 52 - t * 0.16, y / 190 - t * 0.42, 300), o2 = n2(x / 27 + 40, y / 120 - t * 0.6, 900), pl = Math.pow(s, 0.75);
            D[k] = (cae * emp * suelta + pl * viva * (o * 1.25 + o2 * 0.45)) * abajo;
            D[k + 1] = -cae * s * V * (g * 4.5) * abajo + pl * viva * 0.3 * o2;
            D[k + 2] = luz * (1 + V * pl * (0.035 * n2(x / 52 - t * 0.16 + 0.45, y / 190 - t * 0.42, 300) + 0.022 * o2) * (0.5 + g));
          }
        }
        return;
      }
      const ret = z.q === 'cuelga' ? 1.4 : (z.pie[0] < 400 ? 0.35 : 1.9), g = racha(t - ret), vai = (g - 0.3) * 0.8 + 0.45 * n1(t * 0.34, 40 + ip), A = z.vaiven * V;
      for (let i = 0; i < P.amp.length; i++) {
        const gi = racha(t - ret - 0.5 * (azar(i, 55) + 1) * 0.6);
        P.ang[i] = P.amp[i] * V * ((0.4 + 0.75 * gi) * n1(t * (0.34 + 0.16 * azar(i, 31)) + i * 7.7, 60 + ip * 40 + i) + 0.3 * gi * n1(t * 1.25 + i * 3.1, 160 + ip * 40 + i) + (gi - 0.3) * 0.5 * (azar(i, 91) > 0 ? 1 : -1));
      }
      for (let v = 0, k = P.ini * 3; v < P.n; v++, k += 3) {
        const l = P.pesos[v]; let dx = 0, dy = 0;
        for (let q = 0; q < l.length; q++) { const a = P.ang[l[q][0]]; dx += a * l[q][1]; dy += a * l[q][2]; }
        const w = P.tallo[v]; if (w > 0) { dx += w * A * (z.q === 'cuelga' ? (vai + 0.25 * n1(t * 0.5 - P.ys[v] / 90, 47)) : vai); }
        D[k] = dx; D[k + 1] = dy; D[k + 2] = luz;
      }
    });
  }

  // ---------- montaje ----------
  // cuanto ha empujado el viento hasta ahora: suma de la racha en pasos fijos (asi un petalo sigue la misma racha que la cortina)
  const PASO = 0.1, VIDA = 15, SUMA = new Float64Array(Math.ceil((VIDA + 1) / PASO) + 3);
  function acumula(t) { const k0 = Math.floor(t / PASO) - SUMA.length + 2; let s = 0; for (let i = 0; i < SUMA.length; i++) { SUMA[i] = s; s += racha((k0 + i) * PASO) * PASO; } return function (x) { const u = Math.max(0, Math.min(SUMA.length - 1.001, x / PASO - k0)), i = u | 0; return SUMA[i] + (SUMA[i + 1] - SUMA[i]) * (u - i); }; }
  function vuelan(E, K, t, viento, esc) { // cada petalo entra por la ventana, cruza el cuarto y vuelve a entrar mas tarde
    const total = acumula(t), ya = total(t); let k = 0;
    for (let i = 0; i < E.petalos; i++) {
      const dur = VIDA - 2.2 + 2 * azar(i, 401), v = t / dur + 0.5 + 0.5 * azar(i, 402), c = Math.floor(v), e = (v - c) * dur, nace = t - e, s = c * 173 + i;
      const g0 = racha(nace), sale = i % 3 === 0 ? 1 : sua(0.12, 0.34, g0); // con calma pasan pocos; con la racha entra un punado
      const hondura = 0.5 + 0.5 * azar(s, 403), hoja = azar(s, 404) > 0.72 ? 1 : 0, tam = (hoja ? 13 : 11) + 9 * hondura, rapido = (0.72 + 0.5 * hondura) * viento;
      const w = 1.1 + 0.5 * azar(s, 405), fase = 3 * azar(s, 406), pl = Math.sin(e * w + fase), empuje = ya - total(nace);
      const x = -46 + (30 * e + 300 * empuje) * rapido + 26 * pl, y = 10 + 285 * (1 + azar(s, 407)) + (19 + 7 * azar(s, 408)) * e - 60 * empuje * (0.6 + 0.4 * azar(s, 409)) + 17 * Math.cos(e * w * 2 + fase) + 34 * n1(t * 0.3 + i * 7.3, 410);
      const giro = 2.4 * azar(s, 411) + e * (0.55 + 0.5 * azar(s, 412)) + 0.55 * pl, voltea = Math.cos(e * (1.5 + 0.6 * azar(s, 413)) + fase), ancho = 0.28 + 0.72 * Math.abs(voltea);
      const op = sale * sua(0, 0.5, e) * (1 - sua(dur - 1.6, dur, e)) * 0.96, luz = 0.97 + 0.07 * voltea, bo = Math.min(0.5, 1.5 / Math.max(2, tam * ancho * esc)), co = Math.cos(giro), se = Math.sin(giro);
      for (let q = 0; q < 4; q++) { const ex = q & 1 ? 1 : -1, ey = q & 2 ? 1 : -1, X = ex * tam, Y = ey * tam * ancho; K[k++] = x + X * co - Y * se; K[k++] = y + X * se + Y * co; K[k++] = ex; K[k++] = ey; K[k++] = hoja; K[k++] = bo; K[k++] = luz; K[k++] = op; }
    }
  }
  // brisa: trazos finos que cruzan con cada racha y hacen un rizo, como en los dibujos
  const TRAZOS = 3, PUNTOS = 72, CADA = 5.2;
  function soplan(E, K, t, viento) {
    let k = 0, hay = 0;
    for (let j = 0; j < TRAZOS; j++) {
      const u = t / CADA + j * 0.37, c = Math.floor(u), s = c * 61 + j * 19, f = (u - c) * CADA - 0.7 * (1 + azar(s, 501)), nace = t - f, g = racha(nace + 0.6), dura = 2.7 + 0.5 * azar(s, 502);
      const fuerza = f < 0 || f > dura ? 0 : sua(0.18, 0.4, g) * E.brisa * Math.min(1, viento), cabeza = f / dura * 1.6, x0 = 60 + 330 * (1 + azar(s, 503)), y0 = 150 + 250 * (1 + azar(s, 504)), L = 620 + 170 * azar(s, 505), R = 34 + 15 * azar(s, 506), arriba = azar(s, 507) > 0 ? 1 : -1, alto = 30 + 14 * azar(s, 508), medio = 0.6 + 0.1 * azar(s, 509);
      if (fuerza > 0.004) hay++;
      const P = function (v) { const o = Math.max(0, Math.min(1, (v - medio + 0.11) / 0.22)), a = o * 6.28318; return [x0 + L * v + R * Math.sin(a) * 1.15, y0 + alto * Math.sin(v * 5.2 + s) + 40 * v - arriba * R * (1 - Math.cos(a))]; };
      for (let i = 0; i < PUNTOS; i++) {
        const v = i / (PUNTOS - 1), A = P(v), B = P(v + 0.004), dx = B[0] - A[0], dy = B[1] - A[1], n = Math.hypot(dx, dy) || 1, cola = cabeza - v, a = fuerza * sua(0, 0.05, cola) * (1 - sua(0.12, 0.6, cola)) * sua(0, 0.08, v) * (1 - sua(0.86, 1, v)), an = 1.5 + 3 * (1 - sua(0, 0.4, cola));
        for (let q = -1; q < 2; q += 2) { K[k++] = A[0] - dy / n * an * q; K[k++] = A[1] + dx / n * an * q; K[k++] = a; K[k++] = q; }
      }
    }
    return hay;
  }

  function mount(donde, op) {
    op = op || {};
    if (!donde) throw new Error('AshleyRoom: falta el elemento');
    const base = op.base == null ? './' : (op.base === '' || /\/$/.test(op.base) ? op.base : op.base + '/');
    const foco = op.foco || [0.42, 0.5], fps = Math.min(60, op.fps || 30), maxAncho = op.maxAncho || W, viento = op.viento == null ? 1 : +op.viento;
    const fuerzaPar = op.parallax === false ? 0 : (op.parallax == null || op.parallax === true ? 1 : +op.parallax);
    let escena = ESCENAS[op.scene] ? op.scene : 'dia', quieto = !!op.still, pausa = false, muerto = false, roto = false;
    const mq = raiz.matchMedia ? raiz.matchMedia('(prefers-reduced-motion: reduce)') : null;

    if (getComputedStyle(donde).position === 'static') donde.style.position = 'relative';
    const caja = document.createElement('div'); caja.className = 'ashley-room'; caja.setAttribute('aria-hidden', 'true');
    caja.style.cssText = 'position:absolute;inset:0;overflow:hidden;pointer-events:none;contain:strict;background:' + (escena === 'dia' ? '#e8b9a8' : '#3a1428');
    const estiloImg = 'position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:' + foco[0] * 100 + '% ' + foco[1] * 100 + '%;transform:scale(' + SOBRA + ');transform-origin:' + foco[0] * 100 + '% ' + foco[1] * 100 + '%;';
    const nom = function (e) { return op.soft ? e + '_s' : e; }; // soft: la habitacion desenfocada como con una camara (archivos <escena>_s*)
    function foto(e) { const i = new Image(); i.alt = ''; i.draggable = false; i.style.cssText = estiloImg; i.src = base + nom(e) + '.webp'; return i; }
    let img = foto(escena), lienzo = null, gl = null, R = null, S = null, turno = 0, rafId = 0, prox = 0, ant = 0, reloj = op.inicio == null ? 40 + Math.random() * 4000 : +op.inicio;
    caja.appendChild(img); donde.insertBefore(caja, donde.firstChild);
    let an = 0, al = 0; const raton = { x: 0, y: 0, vx: 0, vy: 0 }, vida = { cuadros: 0, ms: 0 };

    const parado = function () { return quieto || !!(mq && mq.matches && !op.ignorarReducir); };
    const conGL = function () { return !!(gl && S && !roto && !gl.isContextLost()); };

    function crea() {
      lienzo = document.createElement('canvas');
      lienzo.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;opacity:0;transition:opacity .7s ease;';
      const a = { alpha: false, antialias: false, depth: false, stencil: false, premultipliedAlpha: true, preserveDrawingBuffer: false, powerPreference: 'low-power' };
      try { gl = lienzo.getContext('webgl', a); } catch (e) { gl = null; }
      if (!gl) { lienzo = null; return false; }
      lienzo.addEventListener('webglcontextlost', perdido); lienzo.addEventListener('webglcontextrestored', vuelto);
      caja.appendChild(lienzo); return true;
    }
    function prepara() {
      R = { fondo: programa(gl, V_FONDO, F_FONDO), capa: programa(gl, V_CAPA, F_CAPA), polvo: programa(gl, V_POLVO, F_POLVO), rayos: programa(gl, V_FONDO, F_RAYOS), petalo: programa(gl, V_PETALO, F_PETALO), brisa: programa(gl, V_BRISA, F_BRISA) };
      const N = 48, q = []; for (let i = 0; i <= N; i++) q.push(W * i / N, 0, W * i / N, H);
      R.tira = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, R.tira); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(q), gl.STATIC_DRAW); R.nt = (N + 1) * 2;
      R.motas = gl.createBuffer(); R.bP = gl.createBuffer(); R.bB = gl.createBuffer(); R.kB = new Float32Array(TRAZOS * PUNTOS * 8);
      const cu = []; for (let i = 0; i < 64; i++) cu.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 2, i * 4 + 1, i * 4 + 3); R.bQ = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, R.bQ); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(cu), gl.STATIC_DRAW);
      R.ruido = textura(null); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 256, 256, 0, gl.RGBA, gl.UNSIGNED_BYTE, ruidoTex());
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
    }
    function textura(im, pre) {
      const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
      [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(function (x) { gl.texParameteri(gl.TEXTURE_2D, x[0], x[1]); });
      if (im) {
        gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !!pre);
        const f = pre ? gl.RGBA : gl.RGB; gl.texImage2D(gl.TEXTURE_2D, 0, f, f, gl.UNSIGNED_BYTE, im); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      }
      return t;
    }
    function suelta(s) { if (!s || !gl || gl.isContextLost()) return; [s.fondo, s.masc, s.capas].forEach(function (t) { gl.deleteTexture(t); }); [s.bE, s.bD, s.bI].forEach(function (b) { gl.deleteBuffer(b); }); }
    function monta(nombre, ims) {
      const E = ESCENAS[nombre], M = malla(E), s = { nombre: nombre, E: E, M: M, fondo: textura(ims[0]), masc: textura(ims[1]), capas: textura(ims[2], true) };
      s.bE = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, s.bE); gl.bufferData(gl.ARRAY_BUFFER, M.est, gl.STATIC_DRAW);
      s.bD = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, s.bD); gl.bufferData(gl.ARRAY_BUFFER, M.dyn.byteLength, gl.DYNAMIC_DRAW);
      s.bI = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, s.bI); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, M.ind, gl.STATIC_DRAW);
      s.motas = new Float32Array(E.polvo * 4); s.petalos = new Float32Array(E.petalos * 32); return s;
    }
    function archivos(e) { const n = nom(e); return Promise.all([carga(base + n + '_fondo.jpg'), carga(base + n + '_mascara.webp'), carga(base + n + '_capas.webp')]); }

    function mide() {
      an = caja.clientWidth; al = caja.clientHeight; if (!lienzo || !an || !al) return false;
      const s = Math.max(an / W, al / H) * SOBRA, r = Math.min(raiz.devicePixelRatio || 1, SOBRA / s, maxAncho / an), w = Math.max(2, Math.round(an * r)), h = Math.max(2, Math.round(al * r));
      if (lienzo.width !== w || lienzo.height !== h) { lienzo.width = w; lienzo.height = h; }
      return true;
    }
    const m1 = function (x) { return x - Math.floor(x); };
    function pinta(t, dt) {
      if (!conGL() || !mide()) return;
      const ini = performance.now(), E = S.E, cw = lienzo.width, ch = lienzo.height, esc = Math.max(cw / W, ch / H) * SOBRA, noche = S.nombre === 'noche' ? 1 : 0;
      const ox = (cw - W * esc) * foco[0], oy = (ch - H * esc) * foco[1], vista = [2 * esc / cw, 2 * esc / ch, 2 * ox / cw - 1, 2 * oy / ch - 1];
      const a = 1 - Math.exp(-dt * 2.6); raton.vx += (raton.x - raton.vx) * a; raton.vy += (raton.y - raton.vy) * a;
      const px = -raton.vx * 4 * fuerzaPar, py = -raton.vy * 2.4 * fuerzaPar;
      // el sol respira despacio; la lampara, apenas
      const luz = noche ? 1 + 0.10 * n1(t * 0.09, 71) : 0.97 + 0.13 * n1(t * 0.055, 72) + 0.07 * n1(t * 0.17, 73), lamp = noche ? 0.055 * n1(t * 0.21, 74) + 0.02 * n1(t * 0.9, 75) : 0;
      mueve(E, S.M, t, viento, noche ? 1 : 1 + (luz - 0.97) * 0.09);
      gl.viewport(0, 0, cw, ch); gl.disable(gl.BLEND);
      const tex = function (n, x) { gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(gl.TEXTURE_2D, x); };
      let P = R.fondo; gl.useProgram(P.p); tex(0, S.fondo); tex(1, S.masc); tex(2, R.ruido);
      gl.uniform1i(P.u.uFondo, 0); gl.uniform1i(P.u.uMasc, 1); gl.uniform1i(P.u.uRuido, 2); gl.uniform4fv(P.u.uVista, vista); gl.uniform2f(P.u.uPar, px, py);
      gl.uniform3fv(P.u.uTinte, E.tinte); gl.uniform1f(P.u.uLuz, luz); gl.uniform1f(P.u.uNoche, noche); gl.uniform1f(P.u.uLamp, lamp);
      gl.uniform2f(P.u.uDer, 6 * n1(t * 0.07, 81) + 2.5 * n1(t * 0.27, 82), 3.5 * n1(t * 0.06, 83) + 1.5 * n1(t * 0.23, 84));
      if (noche) { gl.uniform4f(P.u.uO1, m1(t * 0.021), m1(t * 0.013), m1(-t * 0.043), m1(t * 0.031)); gl.uniform4f(P.u.uO2, 0, 0, 0, 0); }
      else { gl.uniform4f(P.u.uO1, m1(t * 0.0105), m1(t * 0.0062), m1(-t * 0.009), m1(t * 0.014)); gl.uniform4f(P.u.uO2, m1(t * 0.0058), m1(t * 0.0031), m1(-t * 0.0091), m1(t * 0.0067)); }
      gl.bindBuffer(gl.ARRAY_BUFFER, R.tira); let L = gl.getAttribLocation(P.p, 'aP'); gl.enableVertexAttribArray(L); gl.vertexAttribPointer(L, 2, gl.FLOAT, false, 0, 0); gl.drawArrays(gl.TRIANGLE_STRIP, 0, R.nt); gl.disableVertexAttribArray(L);

      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      vuelan(E, S.petalos, t, viento, esc); gl.bindBuffer(gl.ARRAY_BUFFER, R.bP); gl.bufferData(gl.ARRAY_BUFFER, S.petalos, gl.DYNAMIC_DRAW);
      const petalos = function (sombra) { // primero su sombra en la pared; al final, ellos
        P = R.petalo; gl.useProgram(P.p); gl.uniform4fv(P.u.uVista, vista); gl.uniform2f(P.u.uPar, px, py); gl.uniform3fv(P.u.uLuzP, E.luzPetalo); gl.uniform1f(P.u.uBlanda, sombra ? 0.42 : 0); gl.uniform2f(P.u.uSombra, sombra ? 30 : 0, sombra ? 24 : 0);
        gl.bindBuffer(gl.ARRAY_BUFFER, R.bP); const l = [['aP', 2, 0], ['aC', 4, 8], ['aL', 2, 24]].map(function (o) { const n = gl.getAttribLocation(P.p, o[0]); gl.enableVertexAttribArray(n); gl.vertexAttribPointer(n, o[1], gl.FLOAT, false, 32, o[2]); return n; });
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, R.bQ); gl.drawElements(gl.TRIANGLES, E.petalos * 6, gl.UNSIGNED_SHORT, 0); l.forEach(function (n) { gl.disableVertexAttribArray(n); });
      };
      petalos(true);
      P = R.capa; gl.useProgram(P.p); tex(0, S.capas); gl.uniform1i(P.u.uCapas, 0); gl.uniform4fv(P.u.uVista, vista); gl.uniform2f(P.u.uPar, px, py); gl.uniform1f(P.u.uLamp, lamp);
      const aP = gl.getAttribLocation(P.p, 'aP'), aU = gl.getAttribLocation(P.p, 'aU'), aD = gl.getAttribLocation(P.p, 'aD');
      gl.bindBuffer(gl.ARRAY_BUFFER, S.bE); gl.enableVertexAttribArray(aP); gl.vertexAttribPointer(aP, 2, gl.FLOAT, false, 16, 0); gl.enableVertexAttribArray(aU); gl.vertexAttribPointer(aU, 2, gl.FLOAT, false, 16, 8);
      gl.bindBuffer(gl.ARRAY_BUFFER, S.bD); gl.bufferSubData(gl.ARRAY_BUFFER, 0, S.M.dyn); gl.enableVertexAttribArray(aD); gl.vertexAttribPointer(aD, 3, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, S.bI); gl.drawElements(gl.TRIANGLES, S.M.ind.length, gl.UNSIGNED_SHORT, 0); gl.disableVertexAttribArray(aP); gl.disableVertexAttribArray(aU); gl.disableVertexAttribArray(aD);

      gl.blendFunc(gl.ONE, gl.SRC_ALPHA); P = R.rayos; gl.useProgram(P.p); tex(0, R.ruido); gl.uniform1i(P.u.uRuido, 0); gl.uniform4fv(P.u.uVista, vista); gl.uniform2f(P.u.uPar, px, py);
      gl.uniform4fv(P.u.uRayo, E.rayo); gl.uniform1f(P.u.uHueco, E.hueco); gl.uniform1f(P.u.uNoche, noche); gl.uniform1f(P.u.uLuz, noche ? luz : 0.72 + 0.9 * (luz - 0.77));
      const deriva = 0.012 * n1(t * 0.31, 91); gl.uniform4f(P.u.uO1, m1(t * 0.0085 + deriva), m1(t * 0.0165), m1(t * 0.0105 - deriva * 1.6), m1(t * 0.027)); gl.uniform4f(P.u.uO2, m1(-t * 0.017), m1(-t * 0.009), 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, R.tira); L = gl.getAttribLocation(P.p, 'aP'); gl.enableVertexAttribArray(L); gl.vertexAttribPointer(L, 2, gl.FLOAT, false, 0, 0); gl.drawArrays(gl.TRIANGLE_STRIP, 0, R.nt); gl.disableVertexAttribArray(L);

      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      if (soplan(E, R.kB, t, viento)) {
        P = R.brisa; gl.useProgram(P.p); gl.uniform4fv(P.u.uVista, vista); gl.uniform2f(P.u.uPar, px, py); gl.bindBuffer(gl.ARRAY_BUFFER, R.bB); gl.bufferData(gl.ARRAY_BUFFER, R.kB, gl.DYNAMIC_DRAW);
        L = gl.getAttribLocation(P.p, 'aB'); gl.enableVertexAttribArray(L); gl.vertexAttribPointer(L, 4, gl.FLOAT, false, 0, 0); for (let j = 0; j < TRAZOS; j++) gl.drawArrays(gl.TRIANGLE_STRIP, j * PUNTOS * 2, PUNTOS * 2); gl.disableVertexAttribArray(L);
      }
      petalos(false);

      if (E.polvo) {
        const K = S.motas, soplo = racha(t);
        for (let i = 0; i < E.polvo; i++) { // cada mota nace, flota y se apaga; luego vuelve en otro sitio
          const dur = 13 + 6 * azar(i, 201), v = t / dur + 0.5 + 0.5 * azar(i, 202), c = Math.floor(v), f = v - c, s = c * 131 + i;
          const along = 0.5 + 0.5 * azar(s, 203), x0 = 170 + along * 1080, y0 = 120 + along * 560 + 150 * azar(s, 204), grande = azar(i, 205) > 0.72, z = grande ? (noche ? 17 : 8) + 4 * azar(i, 206) : (noche ? 5.2 : 2.6) + 1.1 * azar(i, 206);
          const e = f * dur, x = x0 + e * (noche ? 3 : 9 + 5 * azar(s, 207)) + (noche ? 34 : 18) * n1(t * 0.22 + i * 3.7, 208) + soplo * 16, y = y0 + e * (noche ? -4 : 1.5 + 3.5 * azar(s, 209)) + (noche ? 26 : 14) * n1(t * 0.19 + i * 5.1, 210);
          const brillo = 0.72 + 0.28 * n1(t * 0.8 + i * 2.3, 211); K[i * 4] = x; K[i * 4 + 1] = y; K[i * 4 + 2] = z; K[i * 4 + 3] = sua(0, 0.22, f) * (1 - sua(0.7, 1, f)) * brillo * (noche ? (0.3 + 0.7 * sua(-0.35, 0.5, n1(t * 0.55 + i * 1.9, 212))) * (grande ? 0.3 : 0.85) : (grande ? 0.2 : 0.55) * (0.75 + 0.35 * (luz - 0.8) / 0.3));
        }
        gl.blendFunc(gl.ONE, gl.ONE); P = R.polvo; gl.useProgram(P.p); gl.uniform4fv(P.u.uVista, vista); gl.uniform2f(P.u.uPar, px, py); gl.uniform1f(P.u.uEsc, esc); gl.uniform3fv(P.u.uMota, E.mota);
        gl.bindBuffer(gl.ARRAY_BUFFER, R.motas); gl.bufferData(gl.ARRAY_BUFFER, K, gl.DYNAMIC_DRAW); L = gl.getAttribLocation(P.p, 'aM'); gl.enableVertexAttribArray(L); gl.vertexAttribPointer(L, 4, gl.FLOAT, false, 0, 0); gl.drawArrays(gl.POINTS, 0, E.polvo); gl.disableVertexAttribArray(L);
      }
      vida.cuadros++; vida.ms = vida.ms ? vida.ms * 0.95 + (performance.now() - ini) * 0.05 : performance.now() - ini;
    }

    function ve() { return !muerto && !pausa && !parado() && !document.hidden && conGL(); }
    function bucle(ahora) {
      rafId = 0; if (!ve()) return;
      rafId = requestAnimationFrame(bucle);
      const paso = 1000 / fps; if (ahora < prox - 2) return;
      prox = Math.max(prox + paso, ahora + paso * 0.4);
      const dt = Math.min(0.1, Math.max(0, (ahora - ant) / 1000)); ant = ahora; reloj += dt; pinta(reloj, dt);
    }
    function arranca() { if (!rafId && ve()) { ant = prox = performance.now(); rafId = requestAnimationFrame(bucle); } }
    function para() { if (rafId) cancelAnimationFrame(rafId); rafId = 0; }
    function ensena() { // que se ve: el lienzo o la foto
      const viva = conGL() && !parado(); if (lienzo) lienzo.style.opacity = viva ? '1' : '0';
      if (viva) { pinta(reloj, 0); arranca(); } else para();
    }
    function cambiaFoto() {
      if (img.dataset.e === escena) return; const v = img, n = foto(escena); n.dataset.e = escena; img = n;
      if (parado() || !conGL()) { n.style.opacity = '0'; n.style.transition = 'opacity 1.2s ease'; caja.insertBefore(n, v.nextSibling); const sigue = function () { n.style.opacity = '1'; setTimeout(function () { v.remove(); }, 1300); }; n.onload = function () { requestAnimationFrame(function () { requestAnimationFrame(sigue); }); }; n.onerror = function () { v.remove(); }; }
      else { caja.insertBefore(n, v); v.remove(); }
    }
    function activa(nombre) {
      const mio = ++turno;
      if (parado() && !gl) return Promise.resolve(); // quieto desde el principio: ni se crea WebGL
      if (!gl) { if (!crea()) return Promise.resolve(); try { prepara(); } catch (e) { return falla(e); } }
      return archivos(nombre).then(function (ims) {
        if (muerto || mio !== turno || !gl || gl.isContextLost()) return;
        const nueva = monta(nombre, ims);
        if (S && !parado() && !document.hidden) { // fundido: copia del ultimo cuadro encima
          pinta(reloj, 0); const k = document.createElement('canvas'); k.width = lienzo.width; k.height = lienzo.height; k.getContext('2d').drawImage(lienzo, 0, 0);
          k.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;transition:opacity 1.2s ease;'; caja.appendChild(k);
          requestAnimationFrame(function () { requestAnimationFrame(function () { k.style.opacity = '0'; }); }); setTimeout(function () { k.remove(); }, 1400);
        }
        const vieja = S; S = nueva; suelta(vieja); ensena();
      }).catch(falla);
    }
    function falla(e) { if (!muerto && raiz.console) console.warn(e && e.message || e); roto = true; if (lienzo) lienzo.style.opacity = '0'; para(); return Promise.resolve(); }
    function perdido(e) { e.preventDefault(); para(); S = null; R = null; if (lienzo) { lienzo.style.transition = 'none'; lienzo.style.opacity = '0'; } }
    function vuelto() { if (muerto) return; lienzo.style.transition = 'opacity .7s ease'; try { prepara(); } catch (e) { falla(e); return; } activa(escena); }

    const alRaton = function (e) { raton.x = Math.max(-1, Math.min(1, e.clientX / raiz.innerWidth * 2 - 1)); raton.y = Math.max(-1, Math.min(1, e.clientY / raiz.innerHeight * 2 - 1)); };
    const alVer = function () { if (document.hidden) para(); else arranca(); };
    const alReducir = function () { if (parado()) ensena(); else if (S) ensena(); else activa(escena); };
    const ro = raiz.ResizeObserver ? new ResizeObserver(function () { if (conGL() && !parado() && !muerto) pinta(reloj, 0); }) : null;
    if (ro) ro.observe(caja);
    if (fuerzaPar) raiz.addEventListener('pointermove', alRaton, { passive: true });
    document.addEventListener('visibilitychange', alVer);
    if (mq && mq.addEventListener) mq.addEventListener('change', alReducir);
    img.dataset.e = escena; const lista = activa(escena);

    return {
      set: function (e) { if (muerto || !ESCENAS[e] || e === escena) return Promise.resolve(); escena = e; caja.style.backgroundColor = e === 'dia' ? '#e8b9a8' : '#3a1428'; cambiaFoto(); return activa(e); },
      pause: function (on) { pausa = !!on; if (pausa) para(); else arranca(); },
      still: function (on) { quieto = !!on; alReducir(); },
      destroy: function () {
        if (muerto) return; muerto = true; turno++; para(); if (ro) ro.disconnect(); raiz.removeEventListener('pointermove', alRaton); document.removeEventListener('visibilitychange', alVer); if (mq && mq.removeEventListener) mq.removeEventListener('change', alReducir);
        if (lienzo) { lienzo.removeEventListener('webglcontextlost', perdido); lienzo.removeEventListener('webglcontextrestored', vuelto); }
        if (gl) { suelta(S); const x = gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); } S = R = gl = null; caja.remove();
      },
      ready: lista,
      // para pruebas: pinta el instante t (segundos) sin arrancar el reloj
      _cuadro: function (t, dt) { reloj = t; pinta(t, dt || 0); return lienzo; },
      _estado: function () { return { escena: escena, viva: !!rafId, gl: conGL(), cuadros: vida.cuadros, ms: vida.ms, lienzo: lienzo ? [lienzo.width, lienzo.height] : null, vertices: S ? S.M.dyn.length / 3 : 0 }; }
    };
  }
  raiz.AshleyRoom = { mount: mount };
})(window);
