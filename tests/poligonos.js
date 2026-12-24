// Reel 22 · Polígonos de reparto: ¿mapa fijo o cadena? · PUBLICADO (OK final del reel R022 v10, guion v9: «los polígonos vecinos se prestan capacidad … ahorró veintidós de cada cien furgones»; PPUB=true y DESTACADO="poligonos"). Antes v4 (guion v8: el pago en furgones, «de cada cien … sobraron veintidós», y las franjas de borde, «La solución»; 02-12-2026). Antes v3 (guion v7: cadena contra mapa fijo, −22 %). Antes v2b (paleta definitiva del reel). Mismo estándar que tests/gps.js y tests/crossdock.js.
// Prueba: (0) las cifras de src/datos_r022.json contra el guion vigente del reel (fabrica/R022/238_GUION_v7…; las cuentas de la línea 2, contra la v6, que la v7 remite), contra la orden v6 del reel
// (tarjeta 2×3) y contra las cuentas; (0b) la paleta leída del json de la fábrica (paleta_R022_v6b.json; si no está, la v6 o la de partida), con flechas blancas y el verde #2BD46A, y la
// geometría (geo_generica_v6b.json y geo_capitales_v6b.json: la «Ciudad de ejemplo» de 1.000 km² en 30 polígonos); vecinos con colores distintos, comprobado con una
// vecindad calculada aparte desde la geometría; (1) bandera sin publicar (PPUB=false); (2) el motor: JS contra la réplica en Python
// (tests/sim_poligonos_lab.py), misma semilla, ±1 %; (3) barrido de TODAS las combinaciones (7 ciudades × 5–150 polígonos × 0–40 % × 3 modos)
// y de los mapas; (4) entradas inválidas; (5) el teléfono (390 px): el mapa a todo el ancho y con ≥ 55 % del alto antes de simular, el panel
// debajo sin taparlo, ni el panel ni el pie tapan las tapas de capacidad de la última fila, cada ciudad encuadrada a su silueta; la vista de las 6 capitales (2×3, misma escala); «Por qué pasa» con el detalle,
// la fórmula y Lyu aparte; (5b) escritorio 1280 px; (6) enlaces; (7) la versión publicada (forzando PPUB=true); 0 errores de JavaScript.
// v3: el selector solo trae ZONA FIJA y CADENA (sin botón «sin fronteras»); con cadena, el número grande es «−X %» (la cadena pide X % menos
// capacidad que el mapa fijo); el texto principal no muestra +36 / +7; «sin fronteras» queda solo como nota técnica; Lyu (−22 %) aparte.
// v4: con cadena, el número grande son los X furgones que sobran de cada 100 de capacidad con zona fija (= round(100 · menos), el mismo del «−X %»), con
// el patio de 100 furgones (se apagan los X); franjas de borde del color de cada vecino y carros del color del vecino que los recibe.
// Capturas en capturas/r022_v4/. Uso: node tests/poligonos.js   (PW=<ruta al paquete playwright> si no está instalado; python3 en el PATH)
const {chromium}=require(process.env.PW||"playwright");const serve=require("./serve.js"),env=require("./env.js");
const fs=require("fs"),path=require("path"),{execFileSync}=require("child_process");
const checks=[];const ok=(n,c,g)=>{checks.push(!!c);console.log((c?"PASS ":"FAIL ")+n+(g!==undefined?"  → "+JSON.stringify(g):""))};
const RAIZ=path.join(__dirname,"..");const CAP=path.join(RAIZ,"capturas","r022_v4");fs.mkdirSync(CAP,{recursive:true});
const D=JSON.parse(fs.readFileSync(path.join(RAIZ,"src","datos_r022.json"),"utf8"));
const FAB=[path.join(RAIZ,"..","fabrica","R022","prod"),path.join(process.env.HOME||"","encamino","fabrica","R022","prod")].find(f=>fs.existsSync(f));
const enc=f=>[path.join(RAIZ,"..",f),path.join(process.env.HOME||"","encamino",f)].find(x=>fs.existsSync(x));
/* errores de consola: se cuentan todos, menos las fuentes de Google, que env.js corta a propósito cuando no hay copia local (FONTS_DIR) */
const vigila=p=>{const e=[];const fuente=u=>/fonts\.(googleapis|gstatic)\.com/.test(u);p.on("pageerror",x=>e.push("página: "+x.message));
 p.on("requestfailed",q=>{if(!fuente(q.url()))e.push("recurso: "+q.url())});p.on("console",m=>{if(m.type()==="error"&&!/Failed to load resource/.test(m.text()))e.push("consola: "+m.text())});return e};
const nfES=(x,d=0)=>x.toLocaleString("es-CL",{minimumFractionDigits:d,maximumFractionDigits:d});
const ANCHO_TXT="1.000 km² ÷ 30 ≈ 33 km² cada uno · ≈6,5 km de ancho (estimación propia; tamaño de polígono: dato de terreno de un operador grande)";

/* ---------- 0 · cifras: archivo de datos contra el guion v6, la orden v6 y las cuentas (sin navegador) ---------- */
{const G=enc(D.guion),G6=enc(D.guion_cifras_v6),G7=enc(D.guion_cifras_v7),G8=enc(D.guion_cifras_v8);ok("El guion vigente existe: "+D.guion+" (el del reel final v10; y la v8, la v7 y la v6, a las que remite)",!!G&&/240_GUION_v9/.test(D.guion)&&!!G6&&!!G7&&!!G8&&/238_GUION_v7/.test(D.guion_cifras_v7)&&/239_GUION_v8/.test(D.guion_cifras_v8),G);
 const g=G?fs.readFileSync(G,"utf8"):"",g6=G6?fs.readFileSync(G6,"utf8"):"",g7=G7?fs.readFileSync(G7,"utf8"):"",lin=n=>(g.match(new RegExp("^"+n.replace(".","\\.")+"\\. (.*)$","m"))||[])[1]||"";
 const S=D.santiago,GE=D.generica,C=Object.fromEntries(D.ciudades.map(c=>[c.id,c])),L=D.lyu;
 ok("Guion línea 1: «ochenta y cinco por ciento» = carga_2am_pct 85",/ochenta y cinco por ciento/.test(lin("1"))&&D.carga_2am_pct===85,lin("1"));
 ok("Guion v9 línea 2: «una capital de mil kilómetros cuadrados se divide en unos treinta» = ciudad de ejemplo 1.000 km², 30 polígonos (6–7 km de ancho en el archivo)",
  /una capital de mil kilómetros cuadrados se divide en unos treinta/.test(lin("2"))&&GE.km2===1000&&GE.poligonos===30&&C.generica.km2===1000&&C.generica.K===30&&GE.ancho_min_km===6&&GE.ancho_max_km===7,lin("2"));
 ok("Guion v9 línea 2: «cada carro se arma desde la tarde» (para qué sirven los polígonos)",/cada carro se arma desde la tarde/.test(lin("2")),lin("2"));
 ok("Guion v9 línea 2: «de diecisiete en Bogotá a más de cien en Buenos Aires» = Bogotá 17 y Buenos Aires 105",/diecisiete en Bogotá/.test(lin("2"))&&/más de cien en Buenos Aires/.test(lin("2"))&&C.bogota.K===17&&C.baires.K>100,lin("2"));
 ok("Guion línea 2: Santiago ya no es el ejemplo de la voz (no aparece en la línea 2)",!/Santiago/.test(lin("2")),lin("2"));
 ok("Guion v9 línea 3: «trescientas», «trescientas cuarenta» y «doscientas sesenta» = ejemplo 300 · 340 · 260",/furgones para trescientas paradas: hoy le tocan trescientas cuarenta, y al vecino, doscientas sesenta/.test(lin("3"))&&D.ejemplo.capacidad===300&&D.ejemplo.hoy===340&&D.ejemplo.vecino===260,lin("3"));
 ok(`Guion v9 línea 5: «los polígonos vecinos se prestan capacidad … eso ahorró veintidós de cada cien furgones» = Lyu 1 − 2.919/3.726 = ${((1-L.cadena/L.fija)*100).toFixed(1)} % → 22 de 100 (quedan ${Math.round(L.cadena/L.fija*100)})`,
  /^Es la cadena de Jordan y Graves: los polígonos vecinos se prestan capacidad\. En una simulación con datos de Singapur, eso ahorró veintidós de cada cien furgones\.$/.test(lin("5"))&&(L.cadena/L.fija).toFixed(4)==="0.7834"&&((1-L.cadena/L.fija)*100).toFixed(1)==="21.7"&&Math.round(L.cadena/L.fija*100)===78&&Math.round(100-L.cadena/L.fija*100)===22&&L.cadena_menos_que_fija_pct===21.66&&L.pais==="Singapur"&&L.furgones.de===100&&L.furgones.usa===78.3&&L.furgones.sobran===21.7&&L.furgones.voz==="veintidós",lin("5"));
 ok("Guion v9, cifra: «1 − 2.919 / 3.726 = **21,7 %**: ahorró 22 de cada 100 (quedan 78)», Lyu tabla 2, y el rótulo «CAPACIDAD EQUIVALENTE»",/1 − 2\.919 \/ 3\.726 = \*\*21,7 %\*\*: ahorró 22 de cada 100 \(quedan 78\)/.test(g)&&/Lyu et al\. 2019, tabla 2/.test(g)&&/CAPACIDAD EQUIVALENTE/.test(g));
 ok("Guion v9 línea 4 «La solución»: «las calles que tocan a cada vecino se cargan en un carro aparte, uno por vecino» (las franjas de borde)",/^La solución: las calles que tocan a cada vecino se cargan en un carro aparte, uno por vecino\./.test(lin("4"))&&/si ese también se llena, le pasa su franja al siguiente/.test(lin("4")),lin("4"));
 ok("Guion v9 línea 6: el cierre «Envíaselo a alguien a quien le sirva esto», sin pregunta",lin("6")==="Envíaselo a alguien a quien le sirva esto."&&!/\?/.test(lin("6")),lin("6"));
 ok("Guion v9: ninguna línea de la voz dice «sin fronteras», «treinta y seis» ni «siete por ciento»",[1,2,3,4,5,6].every(n=>!/sin fronteras|treinta y seis|siete por ciento/.test(lin(String(n)))),[4,5,6].map(n=>lin(String(n))));
 ok("Guion, cálculo de la línea 2 (v8 la deja igual que la v7, y la v7 «igual que en la v6»): «1.147 km² / 35 = 32,8 km²», «2·√(32,8/π) = 6,46 km», «1.000 / 32,8 = 30,5», «Bogotá: 562 / 32,8 = 17», «Buenos Aires: 3.437 / 32,8 = 105» = el archivo",
  lin("2")===(g7.match(/^2\. (.*)$/m)||[])[1]&&/igual que en la v6/.test(g7)&&/Bogotá: 562\/32,8 = 17/.test(g7)&&/Buenos Aires: 3\.437\/32,8 = 105/.test(g7)&&/1\.147 km² \/ 35 = 32,8 km²/.test(g6)&&/2·√\(32,8\/π\) = 6,46 km/.test(g6)&&/1\.000 \/ 32,8 = 30,5/.test(g6)&&/Bogotá: 562 \/ 32,8 = 17/.test(g6)&&/Buenos Aires: 3\.437 \/ 32,8 = 105/.test(g6)&&D.area_media_km2===32.8&&D.ancho_km===6.46&&S.poligonos_medio===35&&S.km2===1147&&C.bogota.km2===562&&C.baires.km2===3437);
 {const O=enc(D.orden_reel),o=O?fs.readFileSync(O,"utf8"):"";const N=D.grilla.n;
  ok("Orden v6 del reel, tarjeta 2×3: «Santiago 30–40, Bogotá ≈17, Lima ≈27, Madrid ≈42, Ciudad de México ≈77 y Buenos Aires ≈105» = la grilla del archivo y los K de cada ciudad",
   /Santiago 30–40, Bogotá ≈17, Lima ≈27, Madrid ≈42, Ciudad de México ≈77 y Buenos Aires ≈105/.test(o)&&N.santiago==="30–40"&&["bogota","lima","madrid","cdmx","baires"].every(k=>N[k]==="≈"+C[k].K)&&C.santiago.rango.join("–")==="30–40",N);
  ok("Orden v6 del reel: el rótulo único de la tarjeta = el del archivo",o.includes("«"+D.grilla.rotulo+"»"),D.grilla.rotulo);
  ok("Tarjeta 2×3 en el orden de la voz: Santiago y Bogotá / Lima y Madrid / Ciudad de México y Buenos Aires",D.grilla.orden.join()==="santiago,bogota,lima,madrid,cdmx,baires",D.grilla.orden)}
 /* las cuentas detrás de cada cifra */
 const am=S.km2/S.poligonos_medio,an=2*Math.sqrt(am/Math.PI),ag=GE.km2/GE.poligonos,wg=2*Math.sqrt(ag/Math.PI);
 ok(`Cuenta (dato de terreno): 1.147 ÷ 35 = ${am.toFixed(2)} km² → 32,8; ancho 2·√(A/π) = ${an.toFixed(3)} km → 6,46, dentro de «6–7 km»`,am.toFixed(1)==="32.8"&&an.toFixed(2)==="6.46"&&an>=6&&an<=7);
 ok(`Cuenta (ciudad de ejemplo): 1.000 ÷ 30 = ${ag.toFixed(2)} km² → «≈33»; ancho ${wg.toFixed(3)} km → «≈6,5», dentro de «6–7 km»; 1.000 ÷ 32,8 = ${(1000/32.8).toFixed(1)} → «unos treinta»`,Math.round(ag)===33&&wg.toFixed(1)==="6.5"&&Math.round(1000/32.8)===30&&GE.ancho_km===+wg.toFixed(2));
 const malK=D.ciudades.filter(c=>Math.round(c.km2/D.area_media_km2)!==c.K||Math.round(c.km2/(S.km2/S.poligonos_min))!==c.rango[0]||Math.round(c.km2/(S.km2/S.poligonos_max))!==c.rango[1]);
 ok("Cuenta: cada ciudad K = km² ÷ 32,8 y rango = km² ÷ (1.147/30) … km² ÷ (1.147/40), redondeados (ciudad de ejemplo 30, 26–35; Santiago 35, 30–40)",malK.length===0,malK.map(c=>c.id));
 ok("Lyu 2019, tabla 2: 3.726 / 2.919 / 2.739 → +36,04 %, +6,57 % y fija contra cadena +27,6 %; 28 distritos, objetivo 98 %",
  ((L.fija/L.libre-1)*100).toFixed(2)===L.fija_pct.toFixed(2)&&((L.cadena/L.libre-1)*100).toFixed(2)===L.cadena_pct.toFixed(2)&&((L.fija/L.cadena-1)*100).toFixed(1)===L.fija_vs_cadena_pct.toFixed(1)&&L.fija===3726&&L.cadena===2919&&L.libre===2739&&L.distritos===28&&L.objetivo_pct===98&&/Management Science 65\(11\)/.test(L.cita));
 ok("Simulación del laboratorio: semilla 22, 500 días, 98 %, media 300 paradas, variación 15 %",D.sim.semilla===22&&D.sim.dias===500&&D.sim.cobertura_pct===98&&D.sim.media===300&&D.sim.cv_pct===15);
 ok("Ciudad por defecto: la primera del selector es la «Ciudad de ejemplo» (1.000 km², 30); Santiago es una más (ni la primera ni la destacada)",D.ciudades[0].id==="generica"&&D.ciudades[0].es==="Ciudad de ejemplo"&&D.ciudades.findIndex(c=>c.id==="santiago")>0&&D.ciudades.length===7,D.ciudades.map(c=>c.id))}

/* ---------- 0b · paleta y geometría leídas de la fábrica; vecinos con colores distintos (sin navegador) ---------- */
const EC=require(path.join(RAIZ,"src","core.js"));
const fab1=fs_=>{for(const f of fs_){if(FAB&&fs.existsSync(path.join(FAB,f)))return[JSON.parse(fs.readFileSync(path.join(FAB,f),"utf8")),f]}return[null,null]};
{const[pj,pjF]=fab1(["paleta_R022_v6b.json","paleta_R022_v6.json"]),P=EC.PGPAL;
 const PARTIDA=["#3AA6A0","#D6A84E","#6F86D6","#B57CC4","#C27A5A"];
 ok(`Paleta leída del json: ${pj?pjF+" de la fábrica":"la de partida (el json todavía no existe)"} → ${P.hex.join(" ")}`,pj?(P.origen===pjF&&P.hex.join()===pj.hex.join()&&P.reservados.rojo_lleno===pj.reservados.rojo_lleno&&P.reservados.verde_espacio===pj.reservados.verde_espacio):P.hex.join()===PARTIDA.join(),{origen:P.origen,hex:P.hex});
 ok("Paleta definitiva: la v6b de la fábrica (ocre #C0A44A, ya no oliva; terracota #D79277)",pjF==="paleta_R022_v6b.json"&&P.origen==="paleta_R022_v6b.json"&&P.hex[1]==="#C0A44A"&&P.hex[4]==="#D79277",{origen:P.origen,ocre:P.hex[1],terracota:P.hex[4]});
 ok("Paleta: 5 tonos sobrios + reservados (rojo = lleno, verde = espacio); flechas en blanco con sombra; amarillo solo para texto; relleno al 85 %; calles al 15–20 %",P.hex.length===5&&P.opacidad_relleno===0.85&&P.calles.opacidad>=0.15&&P.calles.opacidad<=0.20&&/^#[0-9A-F]{6}$/i.test(P.reservados.rojo_lleno)&&/^#[0-9A-F]{6}$/i.test(P.reservados.verde_espacio)&&!("amarillo_flechas" in P.reservados)&&P.flechas&&/^#[0-9A-F]{6}$/i.test(P.flechas.sombra)&&/^#[0-9A-F]{6}$/i.test(P.amarillo_texto),{calles:P.calles,op:P.opacidad_relleno,flechas:P.flechas});
 ok("Flechas y números de la cadena en blanco #F2F4F8 (no en amarillo), como en la v6b",P.flechas.hex==="#F2F4F8"&&(!pj||pj.flechas.hex===P.flechas.hex)&&P.flechas.hex!==P.amarillo_texto,P.flechas);
 ok("Verde de «espacio»: #2BD46A (ya no el verde neón #33F24D); el rojo de «lleno» se mantiene #D90F0D",P.reservados.verde_espacio==="#2BD46A"&&P.reservados.rojo_lleno==="#D90F0D"&&(!pj||pj.reservados.verde_espacio==="#2BD46A"),P.reservados);
 /* los tonos del mapa no son saturados: croma CIELAB < 55 (el rojo y el verde reservados sí lo son, > 75) */
 const lab=h=>{const n=parseInt(h.slice(1),16),c=[n>>16,(n>>8)&255,n&255].map(v=>{v/=255;return v<=0.04045?v/12.92:Math.pow((v+0.055)/1.055,2.4)});const X=(c[0]*0.4124+c[1]*0.3576+c[2]*0.1805)/0.95047,Y=c[0]*0.2126+c[1]*0.7152+c[2]*0.0722,Z=(c[0]*0.0193+c[1]*0.1192+c[2]*0.9505)/1.08883;const f=t=>t>0.008856?Math.cbrt(t):7.787*t+16/116;return[116*f(Y)-16,500*(f(X)-f(Y)),200*(f(Y)-f(Z))]};
 const cro=h=>{const l=lab(h);return Math.hypot(l[1],l[2])};
 ok(`Solo el rojo y el verde son saturados: croma de los 5 tonos ${P.hex.map(h=>cro(h).toFixed(0)).join("/")} (< 55); rojo ${cro(P.reservados.rojo_lleno).toFixed(0)} y verde ${cro(P.reservados.verde_espacio).toFixed(0)} (> 75)`,P.hex.every(h=>cro(h)<55)&&cro(P.reservados.rojo_lleno)>75&&cro(P.reservados.verde_espacio)>75);
 const[gg,ggF]=fab1(["geo_generica_v6b.json","geo_generica_v6.json"]),GQ=EC.PGEO.ciudades.generica,M0=EC.pgMapa("generica",30);
 ok(`Geometría de la ciudad de ejemplo: ${gg?ggF+" de la fábrica (sintética, sin nombre)":"silueta sintética del laboratorio (el json todavía no existe)"}; silueta de ${GQ.km2_silueta} km² (±5 % de 1.000) escalada a 1.000; ${gg?"los 30 polígonos del reel":"Voronoi + Lloyd del laboratorio"}`,
  gg?(GQ.origen===ggF&&ggF==="geo_generica_v6b.json"&&GQ.poligonos.length===30&&M0.origen==="reel"&&gg.n===30):(GQ.origen.startsWith("sintética")&&M0.origen==="laboratorio"),{origen:GQ.origen,km2:GQ.km2_silueta,mapa:M0.origen});
 ok("La ciudad de ejemplo mide 1.000 km² (±5 % la silueta; el mapa suma 1.000 ±1 %), con 30 polígonos y río, autopista y calles como textura",Math.abs(GQ.km2_silueta-1000)<=50&&Math.abs(M0.areas.reduce((a,b)=>a+b,0)-1000)<=10&&M0.K===30&&(!gg||["rio","autopista","calles"].every(k=>M0.vias.some(v=>v.k===k))),{km2:GQ.km2_silueta,vias:M0.vias.map(v=>v.k+":"+v.lineas.length+"@"+v.op)});
 /* vecindad calculada aparte, desde la geometría: dos polígonos son vecinos si un vértice de uno queda a menos de 50 m de un borde del otro */
 const dSeg=(p,a,b)=>{const vx=b[0]-a[0],vy=b[1]-a[1],l=vx*vx+vy*vy||1e-12;let t=((p[0]-a[0])*vx+(p[1]-a[1])*vy)/l;t=Math.max(0,Math.min(1,t));return Math.hypot(p[0]-a[0]-t*vx,p[1]-a[1]-t*vy)};
 function vecGeo(cel){const bb=cel.map(c=>{let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;c.forEach(q=>{x0=Math.min(x0,q[0]);x1=Math.max(x1,q[0]);y0=Math.min(y0,q[1]);y1=Math.max(y1,q[1])});return[x0-0.06,y0-0.06,x1+0.06,y1+0.06]}),pares=[];
  for(let i=0;i<cel.length;i++)for(let j=i+1;j<cel.length;j++){const a=bb[i],b=bb[j];if(a[0]>b[2]||b[0]>a[2]||a[1]>b[3]||b[1]>a[3])continue;
   const toca=(A,B)=>A.some(p=>B.some((q,k)=>dSeg(p,q,B[(k+1)%B.length])<0.05));if(toca(cel[i],cel[j])||toca(cel[j],cel[i]))pares.push([i,j])}return pares}
 const casos=[];for(const c of EC.PG.CIU){casos.push([c,EC.pgCiu(c).K]);for(const K of [5,23,60,150])casos.push([c,K])}
 const res=casos.map(([c,K])=>{const M=EC.pgMapa(c,K),pr=vecGeo(M.celdas),mal=pr.filter(([i,j])=>M.col[i]===M.col[j]);return{c,K,o:M.origen,pares:pr.length,mal:mal.length,nc:Math.max(...M.col)+1}});
 ok(`Vecinos con colores distintos, con la vecindad calculada aparte desde la geometría: ${res.length} mapas (las 7 ciudades con sus polígonos del reel y con 5, 23, 60 y 150), ${res.reduce((s,x)=>s+x.pares,0)} pares de vecinos, 0 con el mismo color y ≤ 5 tonos`,
  res.every(x=>x.mal===0&&x.nc<=EC.PGPAL.hex.length),res.filter(x=>x.mal||x.nc>5));
 {const[gc,gcF]=fab1(["geo_capitales_v6b.json","geo_capitales_v6.json"]);const ids=["santiago","bogota","lima","madrid","cdmx","baires"];
  ok(`Geometría recoloreada de las capitales: ${gcF} (y sus colores son los de la fábrica)`,gcF==="geo_capitales_v6b.json"&&ids.every(k=>EC.PGEO.ciudades[k].origen===gcF&&JSON.stringify(EC.PGEO.ciudades[k].color)===JSON.stringify(gc.ciudades[k].color))&&EC.PGEO.grilla.origen===gcF,ids.map(k=>k+":"+EC.PGEO.ciudades[k].origen))}
 ok("Con el número de polígonos del reel, cada ciudad dibuja los polígonos del video (geo de la fábrica)",EC.PG.CIU.every(c=>EC.pgMapa(c,EC.pgCiu(c).K).origen==="reel"),EC.PG.CIU.map(c=>c+":"+EC.pgMapa(c,EC.pgCiu(c).K).origen))}

/* ---------- 0c · v4: las franjas de borde (guion v8, línea 4) y el pago en furgones (línea 5), sin navegador ---------- */
{const dSg=(p,a,b)=>{const vx=b[0]-a[0],vy=b[1]-a[1],l=vx*vx+vy*vy||1e-12;let t=((p[0]-a[0])*vx+(p[1]-a[1])*vy)/l;t=Math.max(0,Math.min(1,t));return Math.hypot(p[0]-a[0]-t*vx,p[1]-a[1]-t*vy)};
 const enB=(p,B)=>B.some((q,k)=>dSg(p,q,B[(k+1)%B.length])<0.06),dentro=(P,x,y)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])c=!c}return c};
 const bad=[];let nv=0,nf_=0,nq=0;
 for(const c of EC.PG.CIU){const M=EC.pgMapa(c,EC.pgCiu(c).K);for(let i=0;i<M.K;i++){const F=EC.pgFranjas(M,i);nv+=M.vec[i].length;nf_+=F.length;
   for(const f of F){nq+=f.q.length;if(f.col!==M.col[f.j]||f.col===M.col[i]||!M.vec[i].includes(f.j))bad.push([c,i,f.j,"color o vecino"]);
    for(const q of f.q){if(!(enB(q[0],M.celdas[f.j])&&enB(q[1],M.celdas[f.j])))bad.push([c,i,f.j,"no toca al vecino"]);const m=[(q[2][0]+q[3][0])/2,(q[2][1]+q[3][1])/2];if(!dentro(M.celdas[i],m[0],m[1]))bad.push([c,i,f.j,"fuera del polígono"])}}}}
 ok(`Franjas de borde (guion v9, línea 4): en las 7 ciudades, ${nf_} franjas de ${nv} pares de vecinos (${(nf_/nv*100).toFixed(1)} %), ${nq} tramos; cada una pegada al borde que comparte con el vecino, por dentro del polígono, y del color del vecino (distinto del suyo)`,bad.length===0&&nf_/nv>=0.98,bad.slice(0,4))}
{const casos=[];for(const c of EC.PG.CIU)for(const K of [5,17,30,60,105,150])for(const cv of [0,15,40])casos.push(EC.poligonos({city:c,K,cv,pol:"cadena"}));
 const mal=casos.filter(r=>!(r.furg.de===100&&r.furg.sobran===Math.round(r.menos*100)&&r.furg.usa+r.furg.sobran===100&&Math.abs(r.furg.sobran-r.menos*100)<=0.5));
 const r0=EC.poligonos({});
 ok(`Furgones (guion v9, línea 5): «ahorra X de cada 100» = round(100 · (1 − cadena/fija)), el mismo redondeo del «−X %», en ${casos.length} configuraciones; la ciudad de ejemplo: ${r0.cs.fija} → ${r0.cs.cadena}, sobran ${r0.furg.sobran} de 100 (${(r0.menos*100).toFixed(2)} %)`,mal.length===0&&r0.furg.sobran===Math.round(r0.menos*100),mal.slice(0,2).map(r=>[r.city,r.K,r.cv,r.menos,r.furg]));
 ok(`Furgones, referencia de Lyu: de cada 100 de capacidad con zona fija, la cadena usó ${r0.E.lyu.usa.toFixed(1)}: ahorró ${r0.E.lyu.sobran} (3.726 → 2.919)`,r0.E.lyu.sobran===22&&r0.E.lyu.usa.toFixed(1)==="78.3"&&r0.E.lyu.sobran===Math.round(r0.E.lyu.menos),r0.E.lyu)}

/* ---------- 2a · el motor en Node contra la réplica en Python, misma semilla ---------- */
const CASOS=[[30,15],[35,15],[17,15],[27,15],[42,15],[77,15],[105,15],[35,0],[35,40],[5,15],[150,25]];
let PY=null;try{PY=JSON.parse(execFileSync("python3",[path.join(__dirname,"sim_poligonos_lab.py"),...CASOS.map(([k,c])=>k+":"+c)],{encoding:"utf8",timeout:600000}))}catch(e){PY={error:String(e.message||e).slice(0,200)}}
ok("La réplica en Python corre (solo biblioteca estándar)",Array.isArray(PY),PY&&PY.error);
const JSPY=[];
if(Array.isArray(PY)){for(const q of PY){const s=EC.pgSim(q.K,q.cv),suma=Array.from(s.n).reduce((a,b)=>a+b,0),dif={};
  for(const m of ["fija","cadena","libre"])dif[m]=Math.abs(s.cs[m]-q.cs[m])/q.cs[m];
  JSPY.push({K:q.K,cv:q.cv,js:s.cs,py:q.cs,suma_js:suma,suma_py:q.suma_paradas,dmax:Math.max(...Object.values(dif)),exacto:suma===q.suma_paradas&&["fija","cadena","libre"].every(m=>s.cs[m]===q.cs[m])})}
 ok(`JS contra Python (${JSPY.length} configuraciones, semilla 22, 500 días): capacidad de los 3 modos dentro de ±1 %`,JSPY.length===CASOS.length&&JSPY.every(x=>x.dmax<=0.01),JSPY.map(x=>[x.K,x.cv,x.dmax]));
 ok("JS contra Python: además, las paradas simuladas y las capacidades salen idénticas (mismo generador)",JSPY.every(x=>x.exacto),JSPY.filter(x=>!x.exacto).map(x=>[x.K,x.cv]))}
fs.writeFileSync(path.join(CAP,"sim_js_vs_python.json"),JSON.stringify(JSPY,null,1));

(async()=>{const srv=await serve(8822);const b=await chromium.launch({args:["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
 const VIEW={viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2,locale:"es-CL"};const DESK={viewport:{width:1280,height:800},locale:"es-CL"};const U="http://127.0.0.1:8822/index.html";
 const HTML=fs.readFileSync(path.join(RAIZ,"index.html"),"utf8");
 const PPUB_RAMA=/const PPUB=true;/.test(HTML),DEST=(HTML.match(/const DESTACADO="([a-z]+)";/)||[])[1];
 ok(`Bandera en el index.html de la rama: PPUB=${PPUB_RAMA}, REELNUM poligonos:22, PUBLICADO poligonos:PPUB, DESTACADO="${DEST}"`,/const PPUB=(true|false);/.test(HTML)&&/crossdock:21,poligonos:22[,}]/.test(HTML)&&/crossdock:DPUB,poligonos:PPUB[,}]/.test(HTML));
 ok("Publicado en la rama (OK final del reel R022 v10): PPUB=true; DESTACADO=\"poligonos\" hasta el reel 23, y desde el reel 23 DESTACADO=\"frecuencia\" (polígonos pasa al segundo lugar)",PPUB_RAMA&&(DEST==="poligonos"||DEST==="frecuencia"||DEST==="navidad"),{PPUB_RAMA,DEST});
 ok("Las cifras, los mapas y la paleta entraron al index.html desde src/ (sin los marcadores del build)",!HTML.includes("@@DATOS_R022@@")&&!HTML.includes("@@GEO_R022@@")&&!HTML.includes("@@PAL_R022@@")&&HTML.includes(JSON.stringify(D.lyu))&&HTML.includes(JSON.stringify(EC.PGPAL.hex)));
 const SOLO22=["lyu2019","jordangraves1995","demographia2025","encamino_r022"];

 /* 1 · sin publicar (PPUB=false, forzado si la rama ya la encendió) */
 {const ctx=await b.newContext(VIEW);await ctx.route("**/index.html*",async r=>{const x=await r.fetch();await r.fulfill({response:x,body:(await x.text()).replace("const PPUB=true;","const PPUB=false;").replace('const DESTACADO="poligonos";','const DESTACADO="crossdock";')})});const p=await ctx.newPage();await env(p);const errs=vigila(p);
  await p.goto(U);await p.waitForTimeout(2500);const home=await p.evaluate(()=>document.body.innerText);
  await p.goto(U+"?reel=22");await p.waitForTimeout(2000);const h22=await p.evaluate(()=>location.hash);
  await p.evaluate(()=>{location.hash="biblioteca"});await p.waitForTimeout(900);
  const bib=await p.evaluate(ids=>ids.filter(id=>!!document.querySelector(`#v-biblioteca [data-book="${id}"]`)),SOLO22);
  ok("Sin publicar: no sale en la portada, ?reel=22 no lo abre y sus 4 fichas propias no salen en la biblioteca",!/Polígonos de reparto/i.test(home)&&h22!=="#poligonos"&&bib.length===0,{h22,bib});
  ok("Sin publicar: ninguna sección de la biblioteca es del reel 22",!(await p.evaluate(()=>ECAPP.dev.libSections().some(s=>s.labs.includes("poligonos")))));
  await p.goto(U+"?caso=poligonos");await p.waitForSelector("#play");await p.waitForTimeout(1200);
  ok("Sin publicar, el enlace directo ?caso=poligonos abre el laboratorio",await p.evaluate(()=>location.hash)==="#poligonos");
  await p.evaluate(()=>ECAPP.openSheet("poligonos","reels"));await p.waitForTimeout(600);
  ok("Sin publicar: no aparece en «Cambiar de reel» y el título no dice «Reel #22»",!(await p.evaluate(()=>[...document.querySelectorAll("#sheet-body .mrow")].some(e=>/Polígonos de reparto/.test(e.textContent))))&&!/Reel #22/.test(await p.textContent("#reels")));
  ok("Sin errores de página ni de consola (sin publicar)",errs.length===0,errs.slice(0,3));await ctx.close()}

 /* 2 · el motor en el navegador: el mismo que en Node, las cifras del archivo y los rótulos que no se mezclan */
 const ctx=await b.newContext(VIEW);const p=await ctx.newPage();await env(p);const errs=vigila(p);
 await p.goto(U+"?caso=poligonos");await p.waitForSelector("#play");await p.waitForTimeout(1500);
 const R=await p.evaluate(()=>{const d=ECAPP.LAB.poligonos.def,r=EC.poligonos(d);return{def:d,cs:r.cs,K:r.K,km2:r.km2,ancho:r.ancho,apol:r.apol,E:r.E,city:r.city,pend:EC.PGEO.pendientes,real:EC.PG.CIU.map(c=>EC.pgMapa(c,EC.pgCiu(c).K).real),pal:EC.PGPAL.hex}});
 ok("Valores por defecto: «Ciudad de ejemplo» de 1.000 km², 30 polígonos, variación 15 %, zona fija y capacidad 340 (el «hoy» del reel)",R.def.ci===0&&R.def.K===30&&R.def.cv===15&&R.def.pol==="fija"&&R.def.cap===340&&R.city==="generica"&&R.km2===1000,R.def);
 ok("La paleta del navegador es la del json",R.pal.join()===EC.PGPAL.hex.join(),R.pal);
 {const n=EC.pgSim(30,15).cs;ok(`El navegador da lo mismo que Node y Python: ciudad de ejemplo 30 · 15 % → fija ${R.cs.fija}, cadena ${R.cs.cadena}, sin fronteras ${R.cs.libre}`,R.cs.fija===n.fija&&R.cs.cadena===n.cadena&&R.cs.libre===n.libre&&(!JSPY[0]||JSPY[0].py.fija===R.cs.fija),[R.cs,n])}
 ok("Siluetas: las 7 ciudades tienen silueta (ciudad de ejemplo sintética; capitales de OpenStreetMap), sin pendientes",R.pend.length===0&&R.real.every(Boolean)&&R.real.length===7,{pend:R.pend,real:R.real});
 ok("Núcleo = archivo: ciudad de ejemplo 1.000 km² ÷ 30 = 33,3 km² y 6,51 km; dato de terreno 1.147 km², 30–40 y 35, 32,8 km², 6,46 km; Lyu 3.726/2.919/2.739; ejemplo 300/340/260; 85 %",
  R.E.km2===1000&&R.E.K===30&&Math.abs(R.E.area-33.333)<0.01&&Math.abs(R.E.ancho-6.515)<0.01&&R.E.stgo.km2===D.santiago.km2&&R.E.stgo.Kmin===30&&R.E.stgo.Kmax===40&&R.E.stgo.K===35&&R.E.stgo.area===D.area_media_km2&&R.E.stgo.ancho===D.ancho_km&&R.E.lyu.fija===3726&&R.E.lyu.cadena===2919&&R.E.lyu.libre===2739&&R.E.ej.capacidad===300&&R.E.ej.hoy===340&&R.E.ej.vecino===260&&R.E.dos===85&&Math.abs(R.ancho-6.515)<0.01);
 {const e=await p.evaluate(()=>EC.pgEjemplo());ok("Ejemplo del reel: con zona fija 340 − 300 = 40 sin furgón; con cadena pasan 40 al vecino (260 + 40 = 300) y no queda nada",e.fijaFalta===40&&e.pasa===40&&e.cadenaFalta===0&&e.b+e.pasa===300,e)}
 /* cada capacidad es la mínima que cubre el 98 %: con una parada menos ya no alcanza */
 {const c=await p.evaluate(()=>{const bad=[];for(const[K,cv]of[[30,15],[35,15],[17,15],[105,15],[35,0],[35,40],[5,15],[150,40]]){const s=EC.pgSim(K,cv);for(const m of EC.PG.MODOS){const a=Array.from(s.req[m]),cob=c=>a.filter(x=>x<=c).length/a.length;if(!(cob(s.cs[m])>=0.98&&cob(s.cs[m]-1)<0.98))bad.push([K,cv,m])}
   if(!(s.cs.libre<=s.cs.cadena&&s.cs.cadena<=s.cs.fija))bad.push([K,cv,"orden"])}return bad});
  ok("La capacidad de cada modo es la MÍNIMA que cubre el 98 % de los días (con una menos ya no) y sin fronteras ≤ cadena ≤ zona fija",c.length===0,c)}
 /* la cadena del motor (búsqueda binaria + Kadane) contra la cascada del día: con la capacidad de la cadena del día, nada queda sin atender */
 {const c=await p.evaluate(()=>{const bad=[];for(const[K,cv]of[[30,15],[17,40],[105,15],[5,0]]){const s=EC.pgSim(K,cv);for(let d=0;d<s.n.length/K;d+=7){const x=Array.from(s.n.subarray(d*K,d*K+K)),q=s.req.cadena[d],c0=EC.pgCascada(x,q);
    const tot=x.reduce((a,b)=>a+b,0),sc=c0.carga.reduce((a,b)=>a+b,0);if(c0.sinAtender!==0||sc!==tot||c0.t.some((t,i)=>t>x[i]||t<0))bad.push([K,cv,d]);if(q>0&&EC.pgCadenaOk(x,K,q-1))bad.push([K,cv,d,"no es la mínima"])}}return bad});
  ok("La cascada del día por la cadena: con la capacidad que pide la cadena nada queda sin atender, cada borde pasa a lo más sus propias paradas y no se pierde ninguna",c.length===0,c.slice(0,3))}
 /* v3: el resultado principal es cadena contra mapa fijo; sin «sin fronteras», sin +36 / +7 y Lyu aparte */
 {const m=await p.evaluate(()=>{const r=[];for(const pol of ["fija","cadena"])r.push(ECAPP.LAB.poligonos.game.metrics(Object.assign({},ECAPP.LAB.poligonos.def,{pol})));return r}),r=EC.poligonos(R.def),X=Math.round(r.menos*100);
  const lc=m[1][0].l.replace(/<[^>]+>/g,""),lf=m[0][0].l.replace(/<[^>]+>/g,"");
  ok(`Resultado principal con cadena, en furgones: número grande «${X}» («de cada 100 furgones ahorra») y «Los polígonos vecinos se prestan capacidad: la cadena ahorra ${X} de cada 100 furgones de la zona fija» (guion v9) = round(100 · (1 − ${r.cs.cadena}/${r.cs.fija})) del modelo; el % queda al lado («−${X} %»), rotulado «simulación del laboratorio · capacidad equivalente»`,
   m[1].length===1&&m[1][0].v===String(X)&&r.furg.sobran===X&&m[1][0].u==="de cada 100 furgones ahorra"&&lc.includes(`Los polígonos vecinos se prestan capacidad: la cadena ahorra ${X} de cada 100 furgones de la zona fija`)&&Math.abs(r.menos-(1-r.cs.cadena/r.cs.fija))<1e-12&&lc.includes(`Zona fija ${nfES(r.cs.fija)} · cadena ${nfES(r.cs.cadena)}`)&&lc.includes(`−${X}\u00a0%`)&&/simulación del laboratorio · capacidad equivalente/.test(lc),[m[1][0].v,m[1][0].u,lc]);
  {const pv=h=>{const t=h.match(/<i class="pgv[^"]*"/g)||[];return[t.length,t.filter(x=>/ off/.test(x)).length]};const a=pv(m[0][0].l),c=pv(m[1][0].l);
   ok(`Patio de 100 furgones (10 × 10) en el panel: con zona fija los 100 encendidos; con cadena se apagan los ${X} que ahorra (${c[1]} apagados)`,a[0]===100&&a[1]===0&&c[0]===100&&c[1]===X,{fija:a,cadena:c})}
  ok("Con zona fija, el número grande son sus paradas por polígono (invita a probar la cadena)",m[0].length===1&&m[0][0].v===nfES(r.cs.fija)&&/paradas por polígono con zona fija/.test(m[0][0].u),[m[0][0].v,m[0][0].u]);
  const TXT=lc+lf+m[1][0].u+m[0][0].u;
  ok("El resultado principal no muestra «sin fronteras», +36, +7, Lyu ni Singapur",!/sin fronteras|no borders|\+36|\+7 %|\+ ?7\b|Lyu|Singapur/i.test(TXT),TXT);
  const ops=await p.evaluate(()=>ECAPP.LAB.poligonos.game.rule.opts.map(o=>o[0]));
  ok("Modos del selector: solo ZONA FIJA y CADENA (sin fronteras sale de los botones)",ops.join()==="fija,cadena"&&EC.PG.SEL.join()==="fija,cadena",ops);
  const bt=await p.evaluate(()=>[...document.querySelectorAll("#rulepick button")].map(b=>b.textContent.trim()));
  ok("En pantalla, el selector trae 2 botones («Zona fija» y «Cadena») y ninguno dice «sin fronteras»",bt.length===2&&/Zona fija/.test(bt[0])&&/Cadena/.test(bt[1])&&!bt.some(t=>/fronteras/i.test(t)),bt);
  const pan=await p.evaluate(()=>document.getElementById("panel").innerText);
  ok("Antes de simular, el panel muestra «Con polígonos, cada carro se arma desde la tarde»",pan.includes("Con polígonos, cada carro se arma desde la tarde."),pan.slice(0,160));
  const tx0=await p.evaluate(()=>{const L=ECAPP.LAB.poligonos,G=L.game,st=Object.assign({},L.def,{pol:"cadena"}),r=EC.poligonos(st);return L.lede.es+" "+L.chip+" "+G.share(st)+" "+G.aha(st)+" "+JSON.stringify(L.story(r,st))+" "+G.ouch(st)});
  ok("Texto principal (entrada, chip, relato, «¡Ajá!», compartir): sin +36 / +7 y sin «sin fronteras»; el chip dice «−22 %»",!/\+36|\+ ?7 %|sin fronteras/.test(tx0)&&/^−22 %$/.test(await p.evaluate(()=>ECAPP.LAB.poligonos.chip)),tx0.match(/\+36|\+ ?7 %|sin fronteras/));}
 /* 3 · barrido de TODAS las combinaciones: 7 ciudades × 5–150 polígonos × 0–40 % de variación, los 3 modos y la capacidad, en ES y EN */
 const sw=await p.evaluate(()=>{const bad=[];let n=0,nt=0;const L=ECAPP.LAB.poligonos,G=L.game;const RX=/NaN|undefined|Infinity|∞|−-|--|\[object|null/;const ciu=EC.PG.CIU;
  for(const lg of ["es","en"]){document.getElementById("lang-"+lg).click();
   for(let ci=0;ci<ciu.length;ci++)for(let K=5;K<=150;K++)for(let cv=0;cv<=40;cv++){const pol=EC.PG.SEL[(ci+K+cv)%2],cap=200+((K*7+cv*13+ci*31)%401),st={ci,K,cv,pol,cap};const r=EC.poligonos(st);n++;
    if(r.city!==ciu[ci]||r.K!==K||r.cv!==cv||r.pol!==pol||r.cap!==cap)bad.push(["estado",st]);
    if(!(r.cs.libre<=r.cs.cadena&&r.cs.cadena<=r.cs.fija&&r.cs.libre>0))bad.push(["orden de los modos",st,r.cs]);
    if(!(isFinite(r.ancho)&&r.ancho>0&&Math.abs(r.ancho-2*Math.sqrt(r.km2/K/Math.PI))<1e-9&&Math.abs(r.apol*K-r.km2)<1e-6))bad.push(["ancho",st]);
    if(!(r.score>=0&&r.score<=100+1e-9)||(r.ok!==(r.cob.cadena>=0.98-1e-12))||(!r.ok&&r.score!==0))bad.push(["puntaje",st,r.score]);
    if(r.dia.x.length!==K||r.dia.cadena.carga.reduce((a,b)=>a+b,0)!==r.dia.tot||r.dia.fija.rojos!==r.dia.x.filter(q=>q>cap).length)bad.push(["día",st]);
    if(!(Math.abs(r.menos-(1-r.cs.cadena/r.cs.fija))<1e-12&&r.menos>=0&&r.menos<1))bad.push(["menos",st,r.menos]);
    if(lg==="es"?(cv%2===0||K%3===0):(cv%10===0&&K%5===0)){nt++;const txt=JSON.stringify(G.metrics(st))+G.share(st)+G.aha(st)+G.ouch(st)+JSON.stringify(G.score(st))+JSON.stringify(L.story(r,st))+L.math.map(x=>x.s(st)).join("")+JSON.stringify(L.aha.t(st))+L.refLine(r)+L.extraSheet.html(st).replace(/<[^>]*>/g," ");if(RX.test(txt))bad.push([st,txt.match(RX)[0]]);const prin=JSON.stringify(G.metrics(st))+G.share(st)+G.aha(st)+JSON.stringify(L.story(r,st));if(/sin fronteras|no borders|\+36|\+7 %/.test(prin))bad.push(["texto principal",st,prin.match(/sin fronteras|no borders|\+36|\+7 %/)[0]])}}}
  document.getElementById("lang-es").click();return{n,nt,nb:bad.length,bad:bad.slice(0,6)}});
 ok(`Barrido: ${sw.n} configuraciones (7 ciudades × polígonos 5–150 × variación 0–40 %, con los 2 modos y capacidades 200–600 repartidos, en ES y EN): estado fiel, sin fronteras ≤ cadena ≤ fija (calculado aparte), «menos» = 1 − cadena/fija, ancho 2·√(A/π), puntaje 0–100 y 0 si no cubre, el día cuadra; ${sw.nt} juegos de textos sin NaN ni textos rotos y sin «sin fronteras» ni +36 / +7 en el texto principal`,sw.nb===0&&sw.n===2*7*146*41,sw.bad);
 const mp=await p.evaluate(()=>{const bad=[];let n=0,cn=0,cl=0;const NC=EC.PGPAL.hex.length;for(const c of EC.PG.CIU){const Ks=[];for(let K=5;K<=150;K+=5)Ks.push(K);Ks.push(EC.pgCiu(c).K);
   for(const K of Ks){const M=EC.pgMapa(c,K),A=M.areas.reduce((a,b)=>a+b,0);n++;cn+=M.cadena.length;cl+=M.vecinosEnCadena;
    if(M.celdas.length!==K||M.areas.some(a=>!(a>0)))bad.push([c,K,"celdas"]);
    if(Math.abs(A-EC.pgCiu(c).km2)/EC.pgCiu(c).km2>0.01)bad.push([c,K,"área",A]);
    if(M.choques!==0||M.ncol>NC)bad.push([c,K,"colores",M.choques,M.ncol]);
    if(new Set(M.cadena).size!==K||M.cadena.length!==K)bad.push([c,K,"la cadena no pasa una vez por cada polígono"]);
    if(!M.real)bad.push([c,K,"sin silueta"])}}
  const st={};for(const c of EC.PG.CIU){const M=EC.pgMapa(c,EC.pgCiu(c).K);st[c]=[M.vecinosEnCadena,M.K,M.ncol]}return{n,bad,st,frac:cl/cn}});
 ok(`Mapas: ${mp.n} (7 ciudades × 5–150 polígonos de 5 en 5, más el de cada ciudad): K celdas, áreas que suman los km² (±1 %), sin dos vecinos del mismo color (≤ 5 tonos de la paleta), la cadena pasa una vez por cada polígono`,mp.bad.length===0,mp.bad.slice(0,4));
 ok(`La cadena va casi siempre de vecino en vecino: ${(mp.frac*100).toFixed(1)} % de los eslabones en el barrido; en las ciudades del reel ${Object.entries(mp.st).map(([k,v])=>k+" "+v[0]+"/"+v[1]).join(", ")}`,mp.frac>0.85&&Object.values(mp.st).every(v=>v[0]/v[1]>0.85),mp.st);

 /* 4 · entradas inválidas: por la URL y directo al motor */
 await p.goto(U+"?caso=poligonos&ciudad=narnia&poligonos=999&variacion=-5&capacidad=abc&regla=libre");await p.waitForSelector("#play");await p.waitForTimeout(1200);
 {const st=await p.evaluate(()=>{const r=EC.poligonos(ECAPP.STATE.poligonos);return{city:r.city,K:r.K,cv:r.cv,cap:r.cap,pol:r.pol,t:document.body.innerText}});
  ok("Entradas inválidas por la URL (ciudad «narnia», 999 polígonos, −5 % de variación, capacidad «abc», regla «libre», que ya no existe): ciudad de ejemplo, 150, 0 %, 340, zona fija y sin NaN",st.city==="generica"&&st.K===150&&st.cv===0&&st.cap===340&&st.pol==="fija"&&!/NaN|undefined|Infinity/.test(st.t),{city:st.city,K:st.K,cv:st.cv,cap:st.cap,pol:st.pol})}
 await p.goto(U+"?caso=poligonos&ciudad=9&poligonos=0&variacion=99&capacidad=5000");await p.waitForSelector("#play");await p.waitForTimeout(1200);
 {const st=await p.evaluate(()=>{const r=EC.poligonos(ECAPP.STATE.poligonos);return{city:r.city,K:r.K,cv:r.cv,cap:r.cap,t:document.body.innerText}});
  ok("Fuera de rango por la URL (ciudad 9, 0 polígonos, 99 %, capacidad 5.000): se acotan a 5 polígonos, 40 % y 600, sin NaN",st.K===5&&st.cv===40&&st.cap===600&&!/NaN|undefined|Infinity/.test(st.t),{city:st.city,K:st.K,cv:st.cv,cap:st.cap})}
 {const v=await p.evaluate(()=>[{K:NaN,cv:"x",cap:null,pol:7,city:"?"},{ci:-3,K:-1,cv:1e9,cap:-50},{ci:"2",K:"42",cv:"15",cap:"300",pol:"cadena"},{K:Infinity,cv:-Infinity,cap:Infinity},{}].map(o=>{const r=EC.poligonos(o);return{city:r.city,K:r.K,cv:r.cv,cap:r.cap,pol:r.pol,f:[r.cs.fija,r.cs.cadena,r.cs.libre,r.ancho,r.score].every(isFinite)}}));
  ok("Entradas inválidas directo al motor (NaN, texto, negativos, infinitos, vacío): valores acotados, números finitos; «2», «42», «15», «300» como texto se leen bien; vacío = ciudad de ejemplo con 30",v.every(x=>x.f&&x.K>=5&&x.K<=150&&x.cv>=0&&x.cv<=40&&x.cap>=200&&x.cap<=600&&["fija","cadena"].includes(x.pol))&&v[2].city==="lima"&&v[2].K===42&&v[2].cv===15&&v[2].cap===300&&v[2].pol==="cadena"&&v[4].city==="generica"&&v[4].K===30,v)}

 /* 5 · el teléfono (390 px): el mapa arriba, a todo el ancho y con ≥ 55 % del alto; el panel debajo, sin taparlo; cada ciudad a su silueta */
 const geom=async pg=>pg.evaluate(()=>{const st=document.getElementById("stage").getBoundingClientRect(),pn=document.getElementById("panel").getBoundingClientRect(),h=ECAPP.S.huella(),
   top=document.querySelector(".g-top").getBoundingClientRect().bottom,hx=[st.left+(h.x0+1)/2*st.width,st.left+(h.x1+1)/2*st.width],hy=[st.top+(1-h.y1)/2*st.height,st.top+(1-h.y0)/2*st.height];
  const tapas=ECAPP.S.tapas?ECAPP.S.tapas().map(([x,y])=>[st.left+(x+1)/2*st.width,st.top+(1-y)/2*st.height]):[];const L=[...document.querySelectorAll(".labels .lbl")],pie=L[1]&&L[1].getBoundingClientRect();
  return{vw:innerWidth,vh:innerHeight,st:{t:st.top,b:st.bottom,l:st.left,r:st.right,w:st.width,h:st.height},pn:{t:pn.top,b:pn.bottom,l:pn.left,r:pn.right},top,hx,hy,libre:st.bottom-top,tapas,
   pie:pie&&{t:pie.top,b:pie.bottom,l:pie.left,r:pie.right},maxTapa:Math.max(...tapas.map(t=>t[1])),bajoPie:pie?tapas.filter(t=>t[0]>=pie.left-6&&t[0]<=pie.right+6&&t[1]>=pie.top-6&&t[1]<=pie.bottom+6).length:0}});
 const corre=async(q,pg,ciudad,pref,shots)=>{await pg.goto(U+"?caso=poligonos&ciudad="+ciudad);await pg.waitForSelector("#play");await pg.waitForTimeout(2400);
  const antes=await pg.evaluate(()=>({pan:document.getElementById("panel").innerText,lbl:[...document.querySelectorAll(".labels .lbl")].map(e=>e.textContent).join(" | "),r:EC.poligonos(ECAPP.STATE.poligonos)}));antes.g=await geom(pg);
  if(shots.antes)await pg.screenshot({path:path.join(CAP,`${pref}_${ciudad}_1_antes.png`)});
  await (q?pg.tap("#play"):pg.click("#play"));await pg.waitForFunction(()=>ECAPP.mode==="done",null,{timeout:90000});await pg.waitForTimeout(1300);
  if(shots.fija)await pg.screenshot({path:path.join(CAP,`${pref}_${ciudad}_2_fija.png`)});
  const fija=await pg.evaluate(()=>({rv:document.getElementById("rv").textContent,lbl:[...document.querySelectorAll(".labels .lbl")].map(e=>e.textContent),cap:document.body.innerText,franjas:ECAPP.S.franjas().l.length,patio:[document.querySelectorAll("#panel .pgpatio .pgv").length,document.querySelectorAll("#panel .pgpatio .pgv.off").length]}));fija.g=await geom(pg);
  await pg.evaluate(()=>ECAPP.set("poligonos",{pol:"cadena"}));await pg.waitForTimeout(300);await (q?pg.tap("#play"):pg.click("#play"));await pg.waitForFunction(()=>ECAPP.mode==="done",null,{timeout:90000});await pg.waitForTimeout(1300);
  await pg.screenshot({path:path.join(CAP,`${pref}_${ciudad}_3_cadena.png`)});
  const cad=await pg.evaluate(()=>({rv:document.getElementById("rv").textContent,lbl:[...document.querySelectorAll(".labels .lbl")].map(e=>e.textContent),r:EC.poligonos(ECAPP.STATE.poligonos),
   patio:[document.querySelectorAll("#panel .pgpatio .pgv").length,document.querySelectorAll("#panel .pgpatio .pgv.off").length],rl:document.querySelector("#panel .rl").innerText,fr:ECAPP.S.franjas(),carros:ECAPP.S.carros(),tit:(()=>{const e=[...document.querySelectorAll(".labels .lbl")].find(e=>/un carro por vecino/.test(e.textContent));if(!e)return false;const r=e.getBoundingClientRect();return !e.classList.contains("hid")&&getComputedStyle(e).visibility!=="hidden"&&r.top>=0&&r.bottom<=innerHeight})()}));cad.g=await geom(pg);

  return{antes,fija,cad}};
 for(const ciudad of ["generica","baires"]){const x=await corre(true,p,ciudad,"poligonos_390",{antes:ciudad==="generica",fija:ciudad==="generica"});const r=x.antes.r,G=x.antes.g;
  ok(`Teléfono, ${ciudad}, antes de ▶: el panel trae la situación (${nfES(r.km2)} km² en ${r.K} polígonos de ≈${nfES(Math.round(r.apol))} km²) y no revela capacidades ni rojos en el mapa`,x.antes.pan.includes(`${nfES(r.km2)} km² en ${r.K} polígonos de ≈${nfES(Math.round(r.apol))} km²`)&&!x.antes.pan.includes(nfES(r.cs.fija))&&!/\+\d/.test(x.antes.lbl),[x.antes.pan.slice(0,100),x.antes.lbl]);
  ok(`Teléfono, ${ciudad}, antes de ▶: el mapa usa todo el ancho (${G.st.w} de ${G.vw} px) y ${(G.st.h/G.vh*100).toFixed(0)} % del alto visible (≥ 55 %)`,G.st.l<=0.5&&G.st.w>=G.vw-1&&G.st.h>=0.55*G.vh,G.st);
  ok(`Teléfono, ${ciudad}: el panel queda debajo del mapa y nunca lo tapa (antes, con zona fija y con cadena)`,[x.antes.g,x.fija.g,x.cad.g].every(g=>g.pn.t>=g.st.b-0.5),[x.antes.g.pn.t,x.antes.g.st.b,x.cad.g.pn.t,x.cad.g.st.b]);
  {const w=G.hx[1]-G.hx[0],h=G.hy[1]-G.hy[0];ok(`Teléfono, ${ciudad}: la ciudad se encuadra a su propia silueta (no queda como estampilla): ${w.toFixed(0)} × ${h.toFixed(0)} px, ${(w/G.vw*100).toFixed(0)} % del ancho o ${(h/G.libre*100).toFixed(0)} % del alto libre (≥ 80 %), y entra completa`,
   (w>=0.8*G.vw||h>=0.8*G.libre)&&G.hx[0]>=-1&&G.hx[1]<=G.vw+1&&G.hy[0]>=G.top-1&&G.hy[1]<=G.st.b+1,{hx:G.hx,hy:G.hy,top:G.top,b:G.st.b})}
  ok(`Teléfono, ${ciudad}: con el resultado, ni el panel ni el pie del mapa tapan las tapas de capacidad de la última fila (tapa más baja a ${(x.cad.g.pn.t-x.cad.g.maxTapa).toFixed(0)} px del panel)`,[x.fija.g,x.cad.g].every(g=>g.tapas.length===r.K&&g.maxTapa<=g.pn.t-12&&g.maxTapa<=g.st.b-12&&g.bajoPie===0),[x.fija.g,x.cad.g].map(g=>({maxTapa:g.maxTapa,panel:g.pn.t,pie:g.pie&&g.pie.t,bajoPie:g.bajoPie})));
  {const c=await p.evaluate(()=>({sc:ECAPP.S.colores(),lb:[...document.querySelectorAll(".labels .lbl.c span")].map(s=>[s.className,getComputedStyle(s).color,getComputedStyle(s).textShadow])}));const cad=c.lb.filter(l=>/w/.test(l[0]));
   ok(`Teléfono, ${ciudad}, con cadena: flechas en blanco #F2F4F8 con sombra oscura (${c.sc.sombra} al ${Math.round(c.sc.sombra_op*100)} %), números de la cadena en blanco con sombra (no amarillos) y el verde de «espacio» #2BD46A`,
    c.sc.flecha==="#F2F4F8"&&c.sc.sombra==="#05060C"&&c.sc.sombra_op>0.3&&c.sc.verde==="#2BD46A"&&c.sc.rojo==="#D90F0D"&&cad.length>=2&&cad.every(l=>l[1]==="rgb(242, 244, 248)"&&/rgba\(5, 6, 12/.test(l[2]))&&!c.lb.some(l=>/\by\b/.test(l[0])),{sc:c.sc,lb:c.lb.slice(0,3)})}
  ok(`Teléfono, ${ciudad}: después de simular el mapa no se achica (la misma huella antes y con cadena)`,Math.abs((x.cad.g.hx[1]-x.cad.g.hx[0])-(G.hx[1]-G.hx[0]))<2&&Math.abs(x.cad.g.st.h-G.st.h)<1,[G.hx,x.cad.g.hx]);
  ok(`Teléfono, ${ciudad}, después de ▶ con zona fija: el número grande = el modelo (${nfES(r.cs.fija)}) y el mapa marca los polígonos que revientan (+N)`,x.fija.rv===nfES(r.cs.fija)&&(r.dia.fija.rojos===0||x.fija.lbl.some(l=>/^\+\d/.test(l))),[x.fija.rv,x.fija.lbl.slice(2,5)]);
  ok(`Teléfono, ${ciudad}, con cadena: el número grande = los ${x.cad.r.furg.sobran} furgones que ahorra de cada 100 (${nfES(x.cad.r.cs.fija)} → ${nfES(x.cad.r.cs.cadena)}, −${Math.round(x.cad.r.menos*100)} %), el patio apaga ${x.cad.patio[1]} de ${x.cad.patio[0]} y el mapa muestra la cascada 1 → 2 → 3`,x.cad.rv===String(Math.round(x.cad.r.menos*100))&&x.cad.patio[0]===100&&x.cad.patio[1]===x.cad.r.furg.sobran&&x.cad.lbl.some(l=>/^1 →/.test(l))&&x.cad.lbl.some(l=>/^2( →)?$/.test(l)),[x.cad.rv,x.cad.lbl.slice(2,6)]);
  {const f=x.cad.fr,c=x.cad.carros,zbF=f.l.filter(o=>o.z===f.zb),conBorde=EC.pgFranjas(EC.pgMapa(ciudad,x.cad.r.K),f.celdaZB).map(o=>o.j);
   ok(`Teléfono, ${ciudad}, con cadena: el polígono que revienta (celda ${f.celdaZB}) marca una franja por vecino (${zbF.length} de ${f.vecinosZB.length} vecinos; ${conBorde.length} comparten borde), cada una del color de ese vecino; ${f.l.length} franjas en total, visibles`,
    f.zb>=0&&zbF.length===conBorde.length&&zbF.length>=2&&conBorde.every(j=>zbF.some(o=>o.vecino===j))&&f.l.every(o=>o.color===o.colorVecino&&o.color!==o.colorCelda&&o.op>0.5&&o.visible),{zb:f.zb,zbF:zbF.map(o=>[o.vecino,o.color,o.colorVecino]),mal:f.l.filter(o=>o.color!==o.colorVecino).slice(0,2)});
   ok(`Teléfono, ${ciudad}, con cadena: cada carro que pasa al vecino lleva el color de ese vecino (${c.length} carros) y las flechas siguen blancas`,c.length>0&&c.every(o=>o.color===o.colorVecino),c.filter(o=>o.color!==o.colorVecino).slice(0,3));
   ok(`Teléfono, ${ciudad}, con cadena: el rótulo «Calles que tocan a cada vecino → un carro por vecino» está en el mapa y se ve (no lo oculta el ordenador de rótulos ni queda fuera de la pantalla); con zona fija no hay franjas (${x.fija.franjas}) y el patio tiene los 100 encendidos`,x.cad.tit&&x.cad.lbl.some(l=>/Calles que tocan a cada vecino → un carro por vecino/.test(l))&&!x.fija.lbl.some(l=>/un carro por vecino/.test(l))&&x.fija.franjas===0&&x.fija.patio[0]===100&&x.fija.patio[1]===0,[x.cad.lbl[0],x.fija.franjas,x.fija.patio]);
   ok(`Teléfono, ${ciudad}, con cadena: el panel dice «Los polígonos vecinos se prestan capacidad: la cadena ahorra ${x.cad.r.furg.sobran} de cada 100 furgones de la zona fija» y «simulación del laboratorio · capacidad equivalente»`,x.cad.rl.includes(`Los polígonos vecinos se prestan capacidad: la cadena ahorra ${x.cad.r.furg.sobran} de cada 100 furgones de la zona fija`)&&/simulación del laboratorio · capacidad equivalente/.test(x.cad.rl),x.cad.rl.slice(0,200))}}
 ok("Sin desborde horizontal a 390 px",await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&document.getElementById("app").scrollWidth<=innerWidth));
 /* teléfono más bajo (barras del navegador): ni el panel ni el pie tapan las tapas de la última fila en ninguna ciudad */
 {const cx=await b.newContext(Object.assign({},VIEW,{viewport:{width:390,height:664},deviceScaleFactor:1}));const q=await cx.newPage();await env(q);const bad=[];
  for(const ciudad of ["generica","santiago","bogota","lima","madrid","cdmx","baires"]){await q.goto(U+"?caso=poligonos&ciudad="+ciudad);await q.waitForSelector("#play");await q.waitForTimeout(900);await q.evaluate(()=>ECAPP.set("poligonos",{pol:"cadena"}));
   await q.tap("#play");await q.waitForFunction(()=>ECAPP.mode==="done",null,{timeout:90000});await q.waitForTimeout(600);const g=await geom(q),vis=await q.evaluate(()=>({tit:(()=>{const e=[...document.querySelectorAll(".labels .lbl")].find(e=>/un carro por vecino/.test(e.textContent));if(!e)return false;const r=e.getBoundingClientRect();return !e.classList.contains("hid")&&getComputedStyle(e).visibility!=="hidden"&&r.top>=0&&r.bottom<=innerHeight})()}));if(!(g.maxTapa<=g.pn.t-12&&g.bajoPie===0&&vis.tit))bad.push({ciudad,maxTapa:g.maxTapa,panel:g.pn.t,bajoPie:g.bajoPie,titulo:vis.tit})}
  ok("Teléfono 390 × 664 (7 ciudades, con cadena): el panel de resultado y el pie no tapan ninguna tapa de capacidad, y el título con «… un carro por vecino» se ve",bad.length===0,bad);await cx.close()}
 ok("Rótulos del mapa a 390 px: letra ≥ 11 px y dentro de la pantalla",await p.evaluate(()=>[...document.querySelectorAll(".labels .lbl")].every(e=>{const r=e.getBoundingClientRect();return r.left>=-1&&r.right<=innerWidth+1&&[...e.querySelectorAll("span")].every(s=>parseFloat(getComputedStyle(s).fontSize)>=11)})));
 /* controles en la hoja «Cambiar los números» */
 await p.goto(U+"?caso=poligonos");await p.waitForSelector("#play");await p.waitForTimeout(1500);
 await p.evaluate(()=>ECAPP.openSheet("poligonos","ajustar"));await p.waitForTimeout(700);
 {const t=(await p.textContent("#sheet")).replace(/\s+/g," ");const rg=await p.evaluate(()=>[...document.querySelectorAll("#sheet input[type=range]")].map(e=>[e.id,e.min,e.max]));const ch=await p.evaluate(()=>[...document.querySelectorAll("#chips .chip")].map(e=>e.textContent.trim()));
  ok("«Cambiar los números» trae ciudad (7: la de ejemplo y las 6 capitales), polígonos 5–150 y variación diaria 0–40 %",["Ciudad","Polígonos","Variación diaria de la demanda"].every(x=>t.includes(x))&&rg.some(r=>/-ci$/.test(r[0])&&r[1]==="0"&&r[2]==="6")&&rg.some(r=>/-K$/.test(r[0])&&r[1]==="5"&&r[2]==="150")&&rg.some(r=>/-cv$/.test(r[0])&&r[1]==="0"&&r[2]==="40"),rg);
  ok("Santiago no es la destacada: el atajo del reel es la ciudad de ejemplo y ningún atajo ni la portada del laboratorio nombran Santiago",/^El reel: ciudad de ejemplo, 30/.test(ch[0])&&!ch.some(c=>/Santiago/.test(c))&&!(await p.evaluate(()=>/Santiago/.test(ECAPP.LAB.poligonos.lede.es+document.getElementById("panel").innerText))),ch)}
 await p.evaluate(()=>ECAPP.closeSheet());await p.waitForTimeout(300);
 /* cambiar de ciudad pone su estimación de polígonos; después se puede mover */
 {const k=await p.evaluate(()=>{const o=[];for(let ci=0;ci<7;ci++){ECAPP.set("poligonos",{ci});o.push(EC.PG.CIU[ci]+":"+ECAPP.STATE.poligonos.K)}ECAPP.set("poligonos",{K:60});o.push(ECAPP.STATE.poligonos.K);ECAPP.set("poligonos",{ci:0});o.push(ECAPP.STATE.poligonos.K);return o});
  ok("Al elegir ciudad, los polígonos arrancan con su estimación (ejemplo 30, Bogotá 17, Lima 27, Santiago 35, Madrid 42, Ciudad de México 77, Buenos Aires 105) y se pueden mover (60)",k.slice(0,7).join()==="generica:30,bogota:17,lima:27,santiago:35,madrid:42,cdmx:77,baires:105"&&k[7]===60&&k[8]===30,k)}
 /* el desafío */
 {const d=await p.evaluate(()=>{const r0=EC.poligonos(ECAPP.STATE.poligonos),min=r0.ref;ECAPP.set("poligonos",{cap:min});const a=ECAPP.LAB.poligonos.game.score(ECAPP.STATE.poligonos);ECAPP.set("poligonos",{cap:min-1});const b=ECAPP.LAB.poligonos.game.score(ECAPP.STATE.poligonos);ECAPP.set("poligonos",{cap:340});return{min,a:a.score,b:b.score,intro:ECAPP.LAB.poligonos.reto.intro.es}});
  ok(`Desafío «capacidad mínima que cubre el 98 % con cadena»: con ${d.min} vale 100; con una menos, 0`,d.a===100&&d.b===0&&/capacidad mínima por polígono que cubre el 98 % de los días con cadena/.test(d.intro),d)}
 /* 5c · la vista «las 6 capitales»: grilla 2×3 igual a la tarjeta del reel */
 {const bt=await p.evaluate(()=>[...document.querySelectorAll("#panel [data-sheet]")].map(e=>[e.dataset.sheet,e.textContent]));ok("El panel trae el botón «Las 6 capitales»",bt.some(x=>x[0]==="capitales"&&x[1]==="Las 6 capitales"),bt)}
 await p.click('#panel [data-sheet="capitales"]');await p.waitForTimeout(900);
 {const gr=await p.evaluate(()=>{const cs=[...document.querySelectorAll("#sheet .pgc")];return{ids:cs.map(c=>c.dataset.id),esc:cs.map(c=>c.dataset.esc),txt:cs.map(c=>[...c.querySelectorAll("text")].map(t=>t.textContent).join(" ")),
   pos:cs.map(c=>{const r=c.querySelector("rect");return[+r.getAttribute("x"),+r.getAttribute("y")]}),np:cs.map(c=>c.querySelectorAll("path").length),
   area:cs.map(c=>{let s=0;c.querySelectorAll("path").forEach(pa=>{const pts=pa.getAttribute("d").slice(1,-1).split("L").map(q=>q.split(",").map(Number));for(let i=0;i<pts.length;i++){const a=pts[i],b=pts[(i+1)%pts.length];s+=a[0]*b[1]-b[0]*a[1]}});return Math.abs(s/2)}),
   cols:[...new Set([...document.querySelectorAll("#sheet .pgc path")].map(pa=>pa.getAttribute("fill")))],sheet:document.getElementById("sheet").innerText}});
  const N=D.grilla.n,osm=gr.ids.map(id=>EC.PGEO.ciudades[id].km2_silueta),k2=gr.area.map((a,i)=>a/osm[i]);
  ok("Vista 2×3: las 6 capitales en el orden de la tarjeta (Santiago y Bogotá / Lima y Madrid / Ciudad de México y Buenos Aires), en 2 columnas y 3 filas",gr.ids.join()==="santiago,bogota,lima,madrid,cdmx,baires"&&new Set(gr.pos.map(q=>q[0])).size===2&&new Set(gr.pos.map(q=>q[1])).size===3,gr.ids);
  ok("Vista 2×3: cada una con su nombre y su ≈N: Santiago 30–40, Bogotá ≈17, Lima ≈27, Madrid ≈42, Ciudad de México ≈77 y Buenos Aires ≈105",gr.txt.join("|")==="SANTIAGO 30–40|BOGOTÁ ≈17|LIMA ≈27|MADRID ≈42|CIUDAD DE MÉXICO ≈77|BUENOS AIRES ≈105",gr.txt);
  ok(`Vista 2×3: las 6 ya divididas (${gr.np.join("/")} polígonos, los del reel) y A LA MISMA ESCALA: una sola escala (${[...new Set(gr.esc)].join()} px/km) y el área dibujada ∝ km² (Buenos Aires ${(gr.area[5]/gr.area[1]).toFixed(1)} × Bogotá)`,
   gr.np.join()==="35,17,27,42,77,105"&&new Set(gr.esc).size===1&&Math.max(...k2)/Math.min(...k2)<1.01&&gr.area[5]>4*gr.area[1],{k2:k2.map(x=>x.toFixed(2))});
  ok("Vista 2×3: colores de la paleta del json y el rótulo único de la tarjeta",gr.cols.every(c=>EC.PGPAL.hex.includes(c))&&gr.sheet.includes(D.grilla.rotulo),gr.cols);
  await p.screenshot({path:path.join(CAP,"poligonos_390_6_capitales.png")});
  await p.click('#sheet .pgc[data-id="baires"]');await p.waitForTimeout(900);const s=await p.evaluate(()=>({st:ECAPP.STATE.poligonos,open:!!document.querySelector("#sheet.up")}));
  ok("Vista 2×3: tocar Buenos Aires la abre en el mapa con sus 105 polígonos",s.st.ci===EC.PG.CIU.indexOf("baires")&&s.st.K===105&&!s.open,s)}
 await p.goto(U+"?caso=poligonos");await p.waitForSelector("#play");await p.waitForTimeout(1200);
 /* la matemática paso a paso: el detalle, la fórmula y Lyu van en «Por qué pasa» */
 await p.evaluate(()=>ECAPP.openSheet("poligonos","ciencia"));await p.waitForTimeout(800);
 {const sh=(await p.textContent("#sheet")).replace(/ /g," ");
  ok("Por qué pasa, paso 1: «1.000 km² ÷ 30 ≈ 33 km² cada uno · ≈6,5 km de ancho (estimación propia; tamaño de polígono: dato de terreno de un operador grande)», y de dónde sale el tamaño: 1.147 ÷ 35 = 32,8 km²",/El ancho de un polígono/.test(sh)&&sh.includes(ANCHO_TXT)&&/1\.147 km² ÷ 35 = 32,8 km²/.test(sh)&&/6,46 km/.test(sh),sh.match(/El ancho de un polígono.{0,260}/)?.[0]);
  ok("Por qué pasa, paso 2: BHH, la distancia por parada escala con √(A/n), k = 0,765",/Beardwood, Halton y Hammersley/.test(sh)&&/0,765/.test(sh)&&/√/.test(sh));
  ok("Por qué pasa, paso 3: la idea de la cadena (Jordan y Graves) con 300 · 340 · 260",/La idea de la cadena \(Jordan y Graves\)/.test(sh)&&/340 − 300 = 40 paradas sin furgón/.test(sh)&&/260 \+ 40 = 300/.test(sh));
  ok("Por qué pasa: la objeción visible «Con más densidad, los polígonos son más chicos», con Bogotá de ejemplo",/Con más densidad, los polígonos son más chicos/.test(sh)&&/Bogotá: 562 ÷ 32,8 = 17 polígonos/.test(sh));
  ok("Por qué pasa: la simulación del laboratorio (cadena contra fija) y, aparte, Lyu: «Lyu et al. 2019 · Singapur · objetivo 98 %: ahorró 22 de cada 100 furgones (3.726 → 2.919)», con 21,66 % y 78,3 / 21,7 en furgones",/Capacidad para cubrir el 98 % de los días \(simulación del laboratorio\)/.test(sh)&&/La referencia publicada \(Lyu y otros, 2019\)/.test(sh)&&sh.includes("Lyu et al. 2019 · Singapur · objetivo 98 %: ahorró 22 de cada 100 furgones (3.726 → 2.919)")&&/21,66 % menos/.test(sh)&&/la cadena usa 78,3: ahorró 21,7 → 22 de cada 100 furgones \(capacidad equivalente/.test(sh)&&/la cadena ahorra \d+ de cada 100 furgones \(capacidad equivalente\)/.test(sh)&&/los polígonos vecinos se prestan capacidad/.test(sh));
  ok("Por qué pasa: las tres cifras de Lyu quedan con su explicación (+36,04 %, +6,57 % y +27,6 % contra el mínimo sin fronteras)",/Las tres cifras de la tabla 2/.test(sh)&&/\+36,04 %/.test(sh)&&/\+6,57 %/.test(sh)&&/\+27,6 %/.test(sh));
  ok("Por qué pasa: «sin fronteras» solo como nota técnica: «el mínimo teórico sería rutear toda la ciudad cada día sin polígonos, pero obliga a esperar la carga y no deja armar los carros desde la tarde»",sh.includes("el mínimo teórico sería rutear toda la ciudad cada día sin polígonos, pero obliga a esperar la carga y no deja armar los carros desde la tarde")&&/Nota técnica/.test(sh));
  ok("Por qué pasa: las 6 capitales con su punto medio y su rango",["Santiago 1.147 → 35 (30–40)","Bogotá 562 → 17 (15–20)","Lima 891 → 27 (23–31)","Madrid 1.365 → 42 (36–48)","Ciudad de México 2.530 → 77 (66–88)","Buenos Aires 3.437 → 105 (90–120)"].every(x=>sh.includes(x)));
  ok("«Por qué pasa» trae las 6 fichas: Lyu, Jordan y Graves, Daganzo, BHH, Demographia y el cálculo propio",await p.evaluate(()=>["lyu2019","jordangraves1995","daganzo1984","bhh1959","demographia2025","encamino_r022"].every(id=>!!document.querySelector(`#sheet [data-book="${id}"]`))))}
 await p.screenshot({path:path.join(CAP,"poligonos_390_por_que_pasa.png")});
 await p.evaluate(()=>{const s=document.getElementById("sheet-body")||document.getElementById("sheet");s.scrollTop=s.scrollHeight*0.45});await p.waitForTimeout(300);await p.screenshot({path:path.join(CAP,"poligonos_390_por_que_pasa_2.png")});
 ok("Sin desborde horizontal a 390 px con «Por qué pasa» abierto",await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 await p.evaluate(()=>ECAPP.closeSheet());await p.waitForTimeout(300);
 /* inglés */
 await p.evaluate(()=>document.getElementById("lang-en").click());await p.waitForTimeout(500);
 {const m=await p.evaluate(()=>ECAPP.metrics("poligonos"));const mc=await p.evaluate(()=>ECAPP.LAB.poligonos.game.metrics(Object.assign({},ECAPP.LAB.poligonos.def,{pol:"cadena"})));
  ok("En inglés: «stops per polygon with a fixed zone», «Fixed zone … · chain …», «lab simulation» y con cadena «Neighbouring polygons lend each other capacity: the chain saves X out of every 100 vans of the fixed zone» («equivalent capacity»), sin Lyu ni «no borders»",/^stops per polygon with a fixed zone/.test(m[0].u)&&/Fixed zone \d/.test(m[0].l.replace(/<[^>]+>/g,""))&&/lab simulation/.test(m[0].l)&&!/Lyu|no borders/.test(m[0].l+mc[0].l)&&mc[0].u==="of every 100 vans saved"&&/Neighbouring polygons lend each other capacity: the chain saves \d+ out of every 100 vans of the fixed zone/.test(mc[0].l.replace(/<[^>]+>/g,""))&&/lab simulation · equivalent capacity/.test(mc[0].l),[m[0].u,mc[0].u])}
 await p.evaluate(()=>document.getElementById("lang-es").click());await p.waitForTimeout(300);
 /* 6 · enlaces: compartir → abrir da el mismo estado; las fuentes enlazan bien */
 {await p.evaluate(()=>ECAPP.set("poligonos",{ci:EC.PG.CIU.indexOf("cdmx"),K:70,cv:22,cap:410,pol:"cadena"}));const u=await p.evaluate(()=>ECAPP.shareURL("poligonos"));
  await p.goto(u.replace(/^https?:\/\/[^/]+\/[^?]*/,U));await p.waitForSelector("#play");await p.waitForTimeout(1200);const st=await p.evaluate(()=>ECAPP.STATE.poligonos);
  ok("Enlace para compartir: Ciudad de México, 70 polígonos, 22 %, 410 y cadena → al abrirlo vuelve el mismo estado",/caso=poligonos/.test(u)&&/ciudad=cdmx/.test(u)&&st.ci===5&&st.K===70&&st.cv===22&&st.cap===410&&st.pol==="cadena",[u,st])}
 {await p.goto(U+"?caso=poligonos&ciudad=bogota");await p.waitForSelector("#play");await p.waitForTimeout(900);ok("Enlace ?ciudad=bogota abre Bogotá con sus 17 polígonos",await p.evaluate(()=>{const s=ECAPP.STATE.poligonos;return s.ci===1&&s.K===17}))}
 {await p.goto(U+"?caso=poligonos&ciudad=generica");await p.waitForSelector("#play");await p.waitForTimeout(900);ok("Enlace ?ciudad=generica abre la ciudad de ejemplo con sus 30 polígonos",await p.evaluate(()=>{const s=ECAPP.STATE.poligonos;return s.ci===0&&s.K===30}))}
 {const src=await p.evaluate(()=>ECAPP.SOURCES.filter(s=>s.labs.includes("poligonos")).map(s=>({id:s.id,url:s.url})));
  const DOI={lyu2019:"https://doi.org/10.1287/mnsc.2018.3169",jordangraves1995:"https://doi.org/10.1287/mnsc.41.4.577"};
  ok("Enlaces de las fuentes: 6 fichas, todas con URL http(s) válida; Lyu y Jordan y Graves a su DOI; Demographia a su informe",src.length===6&&src.every(s=>{try{const u=new URL(s.url);return /^https?:$/.test(u.protocol)}catch(e){return false}})&&Object.entries(DOI).every(([k,v])=>src.find(s=>s.id===k).url===v)&&/demographia\.com\/db-worldua\.pdf$/.test(src.find(s=>s.id==="demographia2025").url),src)}
 /* textos: sin empresas chilenas, español neutro */
 const marcas=await p.evaluate(()=>{const L=ECAPP.LAB.poligonos,G=L.game,st=ECAPP.STATE.poligonos,B=ECAPP.dev.BIB;const SRC=ECAPP.SOURCES.filter(x=>x.labs.includes("poligonos"));return JSON.stringify([L.lede,L.aha.h,L.notApply,L.q,L.short,L.kicker,L.reto.intro,L.reto.cost,G.rule,G.chips,G.cta,G.sliders.map(x=>[x.es,x.en]),SRC.map(x=>[x.idea,x.ti,x.ve,x.sp,x.spEn,x.au]),SRC.map(x=>B[x.id])])+JSON.stringify(L.aha.t(st))+L.math.map(m=>m.p()+m.s(st)).join("")+G.aha(st)+G.share(st)+JSON.stringify(G.metrics(st))+L.extraSheet.html(st)});
 const CL=/chilexpress|correos de chile|starken|blue ?express|falabella|ripley|cencosud|sodimac|\blider\b|paris\.cl|mercado ?libre|copec|\bruck\b|\bchile\b|chilen/i;
 ok("Sin empresas chilenas en el laboratorio, sus fuentes ni sus fichas («un operador grande», «dato de terreno»)",!CL.test(marcas)&&/un operador grande/i.test(marcas)&&/dato de terreno/.test(marcas),(marcas.match(CL)||[])[0]);
 const VOS=/(?<![a-záéíóúñ])(probá|mirá|tenés|podés|querés|sabés|cambiá|elegí|sumá|pasá|apostá|adiviná|compará|fijate|vos)(?![a-záéíóúñ])/i;
 ok("Español neutro: sin voseo",!VOS.test(marcas.replace(/"en":"[^"]*"|en:"[^"]*"/g,"")),(marcas.match(VOS)||[])[0]);
 ok("Sin errores de página ni de consola en el teléfono",errs.length===0,errs.slice(0,3));await ctx.close();

 /* 5b · escritorio 1280 px: ciudad de ejemplo y Buenos Aires; el panel no tapa el mapa */
 {const cx=await b.newContext(DESK);const q=await cx.newPage();await env(q);const er=vigila(q);
  for(const ciudad of ["generica","baires"]){const x=await corre(false,q,ciudad,"poligonos_1280",{antes:ciudad==="generica",fija:ciudad==="generica"});
   ok(`Escritorio, ${ciudad}: zona fija ${x.fija.rv} y cadena ${x.cad.rv} = el modelo`,x.fija.rv===nfES(x.cad.r.cs.fija)&&x.cad.rv===String(x.cad.r.furg.sobran)&&x.cad.r.furg.sobran===Math.round(x.cad.r.menos*100)&&x.cad.patio[1]===x.cad.r.furg.sobran,[x.fija.rv,x.cad.rv,x.cad.patio]);
   {const f=x.cad.fr,c=x.cad.carros;ok(`Escritorio, ${ciudad}, franjas de borde: ${f.l.length} franjas del color de su vecino, ${c.length} carros del color del vecino que los recibe y el rótulo «… un carro por vecino» visible`,x.cad.tit&&f.l.length>0&&f.l.every(o=>o.color===o.colorVecino&&o.color!==o.colorCelda&&o.op>0.5)&&c.length>0&&c.every(o=>o.color===o.colorVecino),{n:f.l.length,mal:f.l.filter(o=>o.color!==o.colorVecino).slice(0,2)})}
   const g=x.cad.g;ok(`Escritorio, ${ciudad}: el panel de resultado (a la derecha) no tapa la silueta de la ciudad`,g.hx[1]<=g.pn.l+2,{mapa:g.hx,panel:g.pn.l})}
  const tapa=await q.evaluate(()=>{const P=document.getElementById("panel").getBoundingClientRect(),L=[...document.querySelectorAll(".labels .lbl")].map(e=>e.getBoundingClientRect());return{tapados:L.filter(a=>a.left<P.right&&P.left<a.right&&a.top<P.bottom&&P.top<a.bottom).length,n:L.length}});
  ok("Escritorio 1280 × 800: el panel de resultado no tapa ningún rótulo del mapa",tapa.tapados===0,tapa);
  await q.evaluate(()=>ECAPP.openSheet("poligonos","capitales"));await q.waitForTimeout(900);await q.screenshot({path:path.join(CAP,"poligonos_1280_6_capitales.png")});await q.evaluate(()=>ECAPP.closeSheet());await q.waitForTimeout(400);
  await q.evaluate(()=>ECAPP.openSheet("poligonos","ciencia"));await q.waitForTimeout(800);await q.screenshot({path:path.join(CAP,"poligonos_1280_por_que_pasa.png")});
  ok("Escritorio: sin errores de página ni de consola y sin desborde horizontal",er.length===0&&await q.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),er.slice(0,3));await cx.close()}

 /* 7 · publicado (forzando PPUB=true, como hará Christian el día del reel) */
 for(const[vista,nm]of[[VIEW,"390"],[DESK,"1280"]]){const cx=await b.newContext(vista);await cx.route("**/index.html*",async r=>{const x=await r.fetch();await r.fulfill({response:x,body:(await x.text()).replace("const PPUB=false;","const PPUB=true;")})});
  const q=await cx.newPage();await env(q);const er=vigila(q);
  await q.goto(U+"?reel=22");await q.waitForTimeout(2000);
  if(nm==="390"){ok("Publicado: ?reel=22 abre #poligonos y el título dice «Reel #22»",await q.evaluate(()=>location.hash)==="#poligonos"&&/Reel #22/.test(await q.textContent("#reels")));
   await q.evaluate(()=>ECAPP.openSheet("poligonos","reels"));await q.waitForTimeout(600);
   const lst=await q.evaluate(()=>[...document.querySelectorAll("#sheet-body .mrow")].map(e=>e.textContent.replace(/\s+/g," ").trim()));
   if(DEST==="poligonos")ok("Publicado y destacado (DESTACADO=\"poligonos\"): el reel 22 sale primero en «Cambiar de reel» y el 21 segundo",/^#22 ?Polígonos de reparto/.test(lst[0]||"")&&/^#21/.test(lst[1]||""),lst.slice(0,3));
   else ok(`Publicado sin destacar: el destacado (${DEST}) sigue primero y el reel 22 aparece en «Cambiar de reel»`,(DEST!=="crossdock"||/^#21/.test(lst[0]||""))&&lst.some(x=>/^#22 ?Polígonos de reparto/.test(x)),lst.slice(0,3));
   await q.evaluate(()=>ECAPP.closeSheet());await q.waitForTimeout(300);
   await q.evaluate(()=>{location.hash="biblioteca"});await q.waitForTimeout(900);
   ok("Publicado: la biblioteca trae las fichas del reel 22, en una sección «Reel #22»",await q.evaluate(ids=>ids.every(id=>!!document.querySelector(`#v-biblioteca [data-book="${id}"]`)),SOLO22)&&await q.evaluate(()=>ECAPP.dev.libSections().some(s=>s.labs.includes("poligonos"))));
   const home=await q.evaluate(()=>ECAPP.dev.DESTACADO);ok(`Publicado: la portada destaca el reel de la rama (DESTACADO="${DEST}")`,home===DEST&&(DEST==="poligonos"||DEST==="frecuencia"||DEST==="navidad"),home)}
  await q.evaluate(()=>{location.hash="biblioteca"});await q.waitForTimeout(700);
  await q.evaluate(()=>ECAPP.openBook("encamino_r022"));await q.waitForTimeout(800);
  {const bk=await q.evaluate(()=>{const pg=document.querySelector(".bk-page");return{t:pg.textContent.replace(/ /g," ")}});
   if(nm==="390")ok("Ficha encamino_r022: 1.147 km², 30 a 40 polígonos (datos de terreno), 32,8 km², 6,46 km y las 5 capitales (17/27/42/77/105), con Lyu, Jordan y Graves, Daganzo, BHH y Demographia",
    ["1.147 km²","30 a 40 polígonos","datos de terreno","32,8 km²","6,46 km","17","27","42","77","105","Lyu","Jordan y Graves","Daganzo","Beardwood, Halton y Hammersley","Demographia"].every(x=>bk.t.includes(x)),bk.t.slice(0,900))}
  await q.screenshot({path:path.join(CAP,`poligonos_${nm}_ficha_encamino_r022.png`)});
  if(nm==="390"){await q.evaluate(()=>{const x=document.querySelector(".bk-x");x&&x.click()});await q.waitForTimeout(300);
   const cit=await q.evaluate(()=>{const o={};for(const id of ["lyu2019","jordangraves1995","daganzo1984","bhh1959","demographia2025"]){ECAPP.openBook(id);const pg=document.querySelector(".bk-page");o[id]=pg?pg.textContent.replace(/ /g," "):"";const x=document.querySelector(".bk-x");x&&x.click()}return o});
   ok("Las 5 fuentes con cita completa: Lyu Management Science 65(11) 5091–5109; Jordan y Graves 41(4) 577–594; Daganzo Transportation Science 18(4) 331–350; BHH Proc. Cambridge 55(4) 299–327; Demographia 2025, 20.ª edición",
    /Management Science 65\(11\), 5091–5109/.test(cit.lyu2019)&&/3\.726/.test(cit.lyu2019)&&/Management Science 41\(4\), 577–594/.test(cit.jordangraves1995)&&/Transportation Science 18\(4\), 331–350/.test(cit.daganzo1984)&&/55\(4\), 299–327/.test(cit.bhh1959)&&/20\.ª edición/.test(cit.demographia2025)&&/1\.147 km²/.test(cit.demographia2025),Object.fromEntries(Object.entries(cit).map(([k,v])=>[k,v.slice(0,70)])))}
  ok(`Publicado (${nm} px): sin errores de página ni de consola`,er.length===0,er.slice(0,3));await cx.close()}
 console.log(`${checks.filter(Boolean).length}/${checks.length}`);await b.close();srv.close&&srv.close();process.exit(checks.every(Boolean)?0:1)})().catch(e=>{console.error(e);process.exit(1)});
