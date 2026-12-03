/* Reel 22 · arma src/geo_r022.json (mapas del laboratorio ?reel=22) y src/paleta_r022.json (colores) desde la fábrica del reel.
   Solo LEE la fábrica (../fabrica/R022/prod); escribe únicamente src/geo_r022.json y src/paleta_r022.json. Uso: node src/geo_r022.js [carpeta]
   v2b (02-12-2026): lee primero las versiones v6b de la fábrica (paleta definitiva y geometría recoloreada) y, si faltan, las v6.
   v2 (reel v6, 02-12-2026):
   · paleta_R022_v6.json (andén 4, fase A): 5 tonos sobrios + reservados (rojo = lleno, verde = espacio, amarillo = flechas), calles y bordes.
     Si todavía no existe, se usa la paleta de partida de la orden (teal, ocre, pervinca, malva y terracota) y queda rotulada «partida».
   · geo_generica_v6.json: la «Ciudad de ejemplo» de 1.000 km² con sus 30 polígonos, colores, río, autopista y calles.
     Si todavía no existe, se genera una silueta sintética equivalente (contorno radial con armónicos, semilla fija) y el laboratorio
     la divide con su propio Voronoi + Lloyd; queda rotulada «sintética del laboratorio».
   · geo_capitales_v6.json (o, si no está, geo_capitales.json + geo_santiago.json): las 6 capitales, con los polígonos y colores de la
     tarjeta 2×3 del reel y sus vías (rápidas y primarias de OSM).
   Las coordenadas quedan en km, centradas en el centroide de la silueta; el laboratorio las escala a los km² del archivo de datos. */
const fs=require("fs"),path=require("path");
const FAB=process.argv[2]||path.resolve(__dirname,"..","..","fabrica","R022","prod");
const r3=v=>Math.round(v*1000)/1000;
const lee=f=>{const p=path.join(FAB,f);return fs.existsSync(p)?JSON.parse(fs.readFileSync(p,"utf8")):null};
function centroide(sil){let A=0,cx=0,cy=0;for(let i=0;i<sil.length;i++){const[a,b]=sil[i],[c,d]=sil[(i+1)%sil.length],k=a*d-c*b;A+=k;cx+=(a+c)*k;cy+=(b+d)*k}A/=2;return{cx:cx/(6*A),cy:cy/(6*A),km2:Math.abs(A)}}
const sinCierre=P=>P.length>2&&P[0][0]===P[P.length-1][0]&&P[0][1]===P[P.length-1][1]?P.slice(0,-1):P;
const mueve=(P,c)=>P.map(([x,y])=>[r3(x-c.cx),r3(y-c.cy)]);
/* una línea (vía) simplificada: se saltan los puntos a menos de 60 m del anterior */
function linea(L,c){const o=[];for(const q of L){const p=[r3(q[0]-c.cx),r3(q[1]-c.cy)];const u=o[o.length-1];if(!u||Math.hypot(p[0]-u[0],p[1]-u[1])>0.06)o.push(p)}const z=L[L.length-1];const pz=[r3(z[0]-c.cx),r3(z[1]-c.cy)],u=o[o.length-1];if(u&&(u[0]!==pz[0]||u[1]!==pz[1]))o.push(pz);return o.length>1?o:null}
/* una ciudad de la fábrica → silueta, polígonos del reel (con vecinos y colores) y vías, centrada */
function ciudad(g,origen,viasOp){const sil=sinCierre(g.silueta),c=centroide(sil);
 const o={silueta:mueve(sil,c),km2_silueta:Math.round(c.km2*10)/10,origen};
 if(Array.isArray(g.poligonos)&&g.poligonos.length&&Array.isArray(g.color)&&Array.isArray(g.vecinos)){o.poligonos=g.poligonos.map(P=>mueve(sinCierre(P),c));o.vecinos=g.vecinos;o.color=g.color}
 if(g.vias){o.vias={};for(const k of Object.keys(g.vias)){const ls=(g.vias[k]||[]).map(L=>linea(L,c)).filter(Boolean);if(ls.length)o.vias[k]={op:viasOp[k]!=null?viasOp[k]:viasOp._,lineas:ls}}}
 return o}

/* ---------- paleta ---------- */
const PARTIDA={nombres:["teal","ocre","pervinca","malva","terracota"],hex:["#3AA6A0","#D6A84E","#6F86D6","#B57CC4","#C27A5A"],fondo_nocturno:"#090B16",
 reservados:{rojo_lleno:"#D90F0D",verde_espacio:"#2BD46A"},opacidad_relleno:0.85,borde:"#05060C",calles:{hex:"#C8D2E6",opacidad:0.17}};
/* v2b: la paleta definitiva es paleta_R022_v6b.json (ocre #C0A44A, terracota #D79277, verde = espacio #2BD46A, flechas blancas #F2F4F8 con
   sombra oscura suave; el amarillo queda solo para resaltar texto y para el botón principal). Si no está, la v6; si tampoco, la de partida. */
const lee1=fs=>{for(const f of fs){const j=lee(f);if(j)return[j,f]}return[null,null]};
const[pv,pvF]=lee1(["paleta_R022_v6b.json","paleta_R022_v6.json"]);
const FLECHAS={hex:"#F2F4F8",sombra:"#05060C",sombra_op:0.55};
const pal=pv?{origen:pvF,orden:pv.orden||"",nombres:pv.nombres,hex:pv.hex,fondo_nocturno:pv.fondo_nocturno,
 reservados:{rojo_lleno:pv.reservados.rojo_lleno,verde_espacio:pv.reservados.verde_espacio},
 flechas:pv.flechas&&pv.flechas.hex?{hex:pv.flechas.hex,sombra:FLECHAS.sombra,sombra_op:FLECHAS.sombra_op,nota:pv.flechas.sombra||""}:FLECHAS,
 amarillo_texto:pv.amarillo_texto||(pv.reservados&&pv.reservados.amarillo_flechas)||"#FFCC0D",opacidad_relleno:pv.opacidad_relleno,
 borde:(pv.borde_entre_poligonos||{}).hex||PARTIDA.borde,calles:{hex:(pv.calles||{}).hex||PARTIDA.calles.hex,opacidad:(pv.calles||{}).opacidad!=null?pv.calles.opacidad:0.17},rio_op:0.30,autopista_op:0.22}
 :Object.assign({origen:"partida (ORDEN_LAB_R022_v2): paleta_R022_v6b.json todavía no existe",orden:"",rio_op:0.30,autopista_op:0.22,flechas:FLECHAS,amarillo_texto:"#FFCC0D"},PARTIDA);
fs.writeFileSync(path.join(__dirname,"paleta_r022.json"),JSON.stringify(pal,null,1));

/* ---------- mapas ---------- */
const VOP={rio:pal.rio_op,autopista:pal.autopista_op,_:pal.calles.opacidad};
const IDS=["generica","santiago","bogota","lima","madrid","cdmx","baires"];
const out={fuente:"Ciudad de ejemplo: sintética (no es ninguna ciudad real). Capitales: OpenStreetMap (© colaboradores de OSM, ODbL) vía la fábrica del reel R022. Polígonos ILUSTRATIVOS (Voronoi + Lloyd), no son de ninguna empresa.",ciudades:{}};
IDS.forEach(k=>out.ciudades[k]=null);
const[gg,ggF]=lee1(["geo_generica_v6b.json","geo_generica_v6.json"]);
if(gg)out.ciudades.generica=ciudad(gg,ggF,VOP);
else{/* silueta sintética equivalente (gancho: cuando exista geo_generica_v6.json, `node src/geo_r022.js && node src/build.js` la reemplaza) */
 let s=31>>>0;const rnd=()=>{s=(s+0x6D2B79F5)>>>0;let t=s;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296};
 const H=[[2,0.10],[3,0.08],[4,0.05],[5,0.035],[7,0.02]].map(([k,a])=>[k,a*(0.7+0.6*rnd()),rnd()*2*Math.PI]);const P=[];
 for(let i=0;i<126;i++){const t=2*Math.PI*i/126;let r=1;for(const[k,a,f]of H)r+=a*Math.cos(k*t+f);P.push([r*Math.cos(t)*1.12,r*Math.sin(t)/1.12])}
 const c=centroide(P),e=Math.sqrt(1000/c.km2);out.ciudades.generica={silueta:P.map(([x,y])=>[r3((x-c.cx)*e),r3((y-c.cy)*e)]),km2_silueta:1000,origen:"sintética del laboratorio (geo_generica_v6.json todavía no existe)"}}
const[gc6,gc6F]=lee1(["geo_capitales_v6b.json","geo_capitales_v6.json"]);
if(gc6){for(const k of IDS.slice(1)){const c0=gc6.ciudades&&gc6.ciudades[k];if(c0&&c0.silueta)out.ciudades[k]=ciudad(c0,gc6F,{_:pal.calles.opacidad})}}
else{const gc=lee("geo_capitales.json"),gs=lee("geo_santiago.json");
 if(gs)out.ciudades.santiago=ciudad({silueta:gs.silueta},"geo_santiago.json",VOP);
 if(gc)for(const k of IDS.slice(1)){const c0=gc.ciudades&&gc.ciudades[k];if(c0&&c0.silueta&&!(k==="santiago"&&out.ciudades.santiago))out.ciudades[k]=ciudad({silueta:c0.silueta},"geo_capitales.json",VOP)}}
out.pendientes=IDS.filter(k=>!out.ciudades[k]);
out.grilla={orden:(gc6&&gc6.orden)||["santiago","bogota","lima","madrid","cdmx","baires"],origen:gc6?gc6F:"pendiente"};
fs.writeFileSync(path.join(__dirname,"geo_r022.json"),JSON.stringify(out));
console.log("paleta:",pal.origen,pal.hex.join(" "));
console.log("geo_r022.json",IDS.map(k=>{const c=out.ciudades[k];return k+":"+(c?c.silueta.length+" pts"+(c.poligonos?" · "+c.poligonos.length+" polígonos del reel":"")+(c.vias?" · vías "+Object.keys(c.vias).join("/"):""):"pendiente")}).join(" · "));
