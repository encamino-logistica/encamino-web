// Reel 22 · Polígonos de reparto: ¿mapa fijo o cadena? Mismo estándar que tests/gps.js y tests/crossdock.js.
// Prueba: (0) las cifras de src/datos_r022.json contra el guion vigente del reel (fabrica/R022/236_GUION_v5…) y contra las cuentas;
// (1) bandera sin publicar (PPUB=false: no sale en la portada, ni en «Cambiar de reel», ni en la biblioteca; el enlace directo funciona);
// (2) el motor: JS contra la réplica en Python (tests/sim_poligonos_lab.py) con la misma semilla, ±1 %; (3) barrido de TODAS las
// combinaciones de controles (6 ciudades × 5–150 polígonos × 0–40 % de variación × 3 modos) y de los mapas; (4) entradas inválidas;
// (5) el teléfono (390 px) y el escritorio (1280 px), antes y después de simular, con Santiago y Buenos Aires, la matemática y la ficha,
// con capturas en capturas/r022/; (6) enlaces; (7) la versión publicada (forzando PPUB=true); 0 errores de JavaScript en todo.
// Uso: node tests/poligonos.js   (PW=<ruta al paquete playwright> si no está instalado como módulo; python3 en el PATH)
const {chromium}=require(process.env.PW||"playwright");const serve=require("./serve.js"),env=require("./env.js");
const fs=require("fs"),path=require("path"),{execFileSync}=require("child_process");
const checks=[];const ok=(n,c,g)=>{checks.push(!!c);console.log((c?"PASS ":"FAIL ")+n+(g!==undefined?"  → "+JSON.stringify(g):""))};
const RAIZ=path.join(__dirname,"..");const CAP=path.join(RAIZ,"capturas","r022");fs.mkdirSync(CAP,{recursive:true});
const D=JSON.parse(fs.readFileSync(path.join(RAIZ,"src","datos_r022.json"),"utf8"));
/* errores de consola: se cuentan todos, menos las fuentes de Google, que env.js corta a propósito cuando no hay copia local (FONTS_DIR) */
const vigila=p=>{const e=[];const fuente=u=>/fonts\.(googleapis|gstatic)\.com/.test(u);p.on("pageerror",x=>e.push("página: "+x.message));
 p.on("requestfailed",q=>{if(!fuente(q.url()))e.push("recurso: "+q.url())});p.on("console",m=>{if(m.type()==="error"&&!/Failed to load resource/.test(m.text()))e.push("consola: "+m.text())});return e};
const nfES=(x,d=0)=>x.toLocaleString("es-CL",{minimumFractionDigits:d,maximumFractionDigits:d});

/* ---------- 0 · cifras: archivo de datos contra el guion y contra las cuentas (sin navegador) ---------- */
{const G=[path.join(RAIZ,"..",D.guion),path.join(process.env.HOME||"",".","encamino",D.guion)].find(f=>fs.existsSync(f));
 ok("El guion vigente existe: "+D.guion,!!G,G);
 const g=G?fs.readFileSync(G,"utf8"):"",lin=n=>(g.match(new RegExp("^"+n.replace(".","\\.")+"\\. (.*)$","m"))||[])[1]||"";
 const S=D.santiago,C=Object.fromEntries(D.ciudades.map(c=>[c.id,c])),L=D.lyu;
 ok("Guion línea 1: «ochenta y cinco por ciento» = carga_2am_pct 85",/ochenta y cinco por ciento/.test(lin("1"))&&D.carga_2am_pct===85,lin("1"));
 ok("Guion línea 2: «mil ciento cincuenta» km², «treinta o cuarenta» polígonos, «seis a siete» km = 1.147 km² (voz), 30–40, 6–7",
  /mil ciento cincuenta kilómetros cuadrados/.test(lin("2"))&&/treinta o cuarenta polígonos/.test(lin("2"))&&/seis a siete kilómetros/.test(lin("2"))&&S.km2===1147&&S.voz==="mil ciento cincuenta"&&S.poligonos_min===30&&S.poligonos_max===40&&S.ancho_min_km===6&&S.ancho_max_km===7,lin("2"));
 {const l=lin("2b"),voz={bogota:"Bogotá necesitaría unos diecisiete",lima:"Lima, veintisiete",madrid:"Madrid, cuarenta y dos",cdmx:"Ciudad de México, setenta y siete",baires:"Buenos Aires, más de cien"};
  ok("Guion línea 2b: Bogotá diecisiete, Lima veintisiete, Madrid cuarenta y dos, Ciudad de México setenta y siete, Buenos Aires más de cien = la voz de cada ciudad en el archivo",
   Object.entries(voz).every(([k,v])=>l.includes(v)&&v.endsWith(C[k].voz))&&C.baires.K>100,l)}
 ok("Guion línea 3: «trescientas», «trescientas cuarenta» y «doscientas sesenta» = ejemplo 300 · 340 · 260",/furgones para trescientas paradas: hoy le tocan trescientas cuarenta, y al vecino, doscientas sesenta/.test(lin("3"))&&D.ejemplo.capacidad===300&&D.ejemplo.hoy===340&&D.ejemplo.vecino===260,lin("3"));
 ok("Guion línea 4: «treinta y seis por ciento» con datos de Singapur = Lyu, fija contra sin fronteras, redondeado",/Singapur, eso costó treinta y seis por ciento más capacidad que sin fronteras/.test(lin("4"))&&Math.round((L.fija/L.libre-1)*100)===36&&L.pais==="Singapur",lin("4"));
 ok("Guion línea 6: «de treinta y seis a siete por ciento», Jordan y Graves = Lyu, cadena contra sin fronteras, redondeado",/Jordan y Graves: con ella, la capacidad extra bajó de treinta y seis a siete por ciento/.test(lin("6"))&&Math.round((L.cadena/L.libre-1)*100)===7,lin("6"));
 {const filas={};for(const m of g.matchAll(/^\| (Bogotá|Lima|Madrid|Ciudad de México|Buenos Aires) \| ([\d.]+) \| (\d+) \| (\d+)–(\d+) \|$/gm))filas[m[1]]=[+m[2].replace(/\./g,""),+m[3],+m[4],+m[5]];
  const dif=D.ciudades.filter(c=>c.id!=="santiago").filter(c=>{const f=filas[c.es];return!f||f[0]!==c.km2||f[1]!==c.K||f[2]!==c.rango[0]||f[3]!==c.rango[1]});
  ok("Guion, tabla de la línea 2b: km², punto medio y rango de las 5 capitales = el archivo (562/891/1.365/2.530/3.437 → 17/27/42/77/105)",Object.keys(filas).length===5&&dif.length===0,{filas,dif:dif.map(c=>c.id)})}
 ok("Guion, cálculo: «1.147 / 35 = 32,8 km²» y «2·√(32,8/π) = 6,46 km» = el archivo",/1\.147 \/ 35 = 32,8 km²/.test(g)&&/2·√\(32,8\/π\) = 6,46 km/.test(g)&&D.area_media_km2===32.8&&D.ancho_km===6.46&&S.poligonos_medio===35);
 /* las cuentas detrás de cada cifra */
 const am=S.km2/S.poligonos_medio,an=2*Math.sqrt(am/Math.PI);
 ok(`Cuenta: 1.147 ÷ 35 = ${am.toFixed(2)} km² → 32,8; ancho 2·√(A/π) = ${an.toFixed(3)} km → 6,46, dentro de «6–7 km»`,am.toFixed(1)==="32.8"&&an.toFixed(2)==="6.46"&&an>=6&&an<=7);
 const malK=D.ciudades.filter(c=>Math.round(c.km2/D.area_media_km2)!==c.K||Math.round(c.km2/(S.km2/S.poligonos_min))!==c.rango[0]||Math.round(c.km2/(S.km2/S.poligonos_max))!==c.rango[1]);
 ok("Cuenta: cada ciudad K = km² ÷ 32,8 y rango = km² ÷ (1.147/30) … km² ÷ (1.147/40), redondeados (Santiago 35, 30–40)",malK.length===0,malK.map(c=>c.id));
 ok("Lyu 2019, tabla 2: 3.726 / 2.919 / 2.739 → +36,04 %, +6,57 % y fija contra cadena +27,6 %; 28 distritos, objetivo 98 %",
  ((L.fija/L.libre-1)*100).toFixed(2)===L.fija_pct.toFixed(2)&&((L.cadena/L.libre-1)*100).toFixed(2)===L.cadena_pct.toFixed(2)&&((L.fija/L.cadena-1)*100).toFixed(1)===L.fija_vs_cadena_pct.toFixed(1)&&L.fija===3726&&L.cadena===2919&&L.libre===2739&&L.distritos===28&&L.objetivo_pct===98&&/Management Science 65\(11\)/.test(L.cita));
 ok("Simulación del laboratorio: semilla 22, 500 días, 98 %, media 300 paradas, variación 15 %",D.sim.semilla===22&&D.sim.dias===500&&D.sim.cobertura_pct===98&&D.sim.media===300&&D.sim.cv_pct===15);}

/* ---------- 2a · el motor en Node contra la réplica en Python, misma semilla ---------- */
const EC=require(path.join(RAIZ,"src","core.js"));
const CASOS=[[35,15],[17,15],[27,15],[42,15],[77,15],[105,15],[35,0],[35,40],[5,15],[150,25]];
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
 ok("Sin publicar en la rama: PPUB=false y la portada sigue destacando el reel 21 (DESTACADO=\"crossdock\")",!PPUB_RAMA&&DEST==="crossdock",{PPUB_RAMA,DEST});
 ok("Las cifras entraron al index.html desde src/datos_r022.json (sin el marcador del build)",!HTML.includes("@@DATOS_R022@@")&&!HTML.includes("@@GEO_R022@@")&&HTML.includes(JSON.stringify(D.lyu)));
 const SOLO22=["lyu2019","jordangraves1995","demographia2025","encamino_r022"];

 /* 1 · sin publicar (PPUB=false, forzado si la rama ya la encendió) */
 {const ctx=await b.newContext(VIEW);await ctx.route("**/index.html*",async r=>{const x=await r.fetch();await r.fulfill({response:x,body:(await x.text()).replace("const PPUB=true;","const PPUB=false;")})});const p=await ctx.newPage();await env(p);const errs=vigila(p);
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
 const R=await p.evaluate(()=>{const d=ECAPP.LAB.poligonos.def,r=EC.poligonos(d);return{def:d,cs:r.cs,K:r.K,km2:r.km2,ancho:r.ancho,E:r.E,city:r.city,pend:EC.PGEO.pendientes,real:EC.PG.CIU.map(c=>EC.pgMapa(c,EC.pgCiu(c).K).real)}});
 ok("Valores por defecto: Santiago, 35 polígonos, variación 15 %, zona fija y capacidad 340 (el «hoy» del reel)",R.def.ci===0&&R.def.K===35&&R.def.cv===15&&R.def.pol==="fija"&&R.def.cap===340&&R.city==="santiago",R.def);
 {const n=EC.pgSim(35,15).cs;ok(`El navegador da lo mismo que Node y Python: Santiago 35 · 15 % → fija ${R.cs.fija}, cadena ${R.cs.cadena}, sin fronteras ${R.cs.libre}`,R.cs.fija===n.fija&&R.cs.cadena===n.cadena&&R.cs.libre===n.libre&&(!JSPY[0]||JSPY[0].py.fija===R.cs.fija),[R.cs,n])}
 ok("Siluetas: las 6 ciudades vienen de OpenStreetMap (geo_santiago.json y geo_capitales.json), sin pendientes",R.pend.length===0&&R.real.every(Boolean),{pend:R.pend,real:R.real});
 ok("Núcleo = archivo: 1.147 km², 30–40 y 35 polígonos, 32,8 km², 6,46 km, Lyu 3.726/2.919/2.739, ejemplo 300/340/260, 85 %",R.E.km2===D.santiago.km2&&R.E.Kmin===30&&R.E.Kmax===40&&R.E.K===35&&R.E.area===D.area_media_km2&&R.E.ancho===D.ancho_km&&R.E.lyu.fija===3726&&R.E.lyu.cadena===2919&&R.E.lyu.libre===2739&&R.E.ej.capacidad===300&&R.E.ej.hoy===340&&R.E.ej.vecino===260&&R.E.dos===85&&Math.abs(R.ancho-6.459)<0.01);
 {const e=await p.evaluate(()=>EC.pgEjemplo());ok("Ejemplo del reel: con zona fija 340 − 300 = 40 sin furgón; con cadena pasan 40 al vecino (260 + 40 = 300) y no queda nada",e.fijaFalta===40&&e.pasa===40&&e.cadenaFalta===0&&e.b+e.pasa===300,e)}
 /* cada capacidad es la mínima que cubre el 98 %: con una parada menos ya no alcanza */
 {const c=await p.evaluate(()=>{const bad=[];for(const[K,cv]of[[35,15],[17,15],[105,15],[35,0],[35,40],[5,15],[150,40]]){const s=EC.pgSim(K,cv);for(const m of EC.PG.MODOS){const a=Array.from(s.req[m]),cob=c=>a.filter(x=>x<=c).length/a.length;if(!(cob(s.cs[m])>=0.98&&cob(s.cs[m]-1)<0.98))bad.push([K,cv,m])}
   if(!(s.cs.libre<=s.cs.cadena&&s.cs.cadena<=s.cs.fija))bad.push([K,cv,"orden"])}return bad});
  ok("La capacidad de cada modo es la MÍNIMA que cubre el 98 % de los días (con una menos ya no) y sin fronteras ≤ cadena ≤ zona fija",c.length===0,c)}
 /* la cadena del motor (búsqueda binaria + Kadane) contra la cascada del día: con la capacidad de la cadena del día, nada queda sin atender */
 {const c=await p.evaluate(()=>{const bad=[];for(const[K,cv]of[[35,15],[17,40],[105,15],[5,0]]){const s=EC.pgSim(K,cv);for(let d=0;d<s.n.length/K;d+=7){const x=Array.from(s.n.subarray(d*K,d*K+K)),q=s.req.cadena[d],c0=EC.pgCascada(x,q);
    const tot=x.reduce((a,b)=>a+b,0),sc=c0.carga.reduce((a,b)=>a+b,0);if(c0.sinAtender!==0||sc!==tot||c0.t.some((t,i)=>t>x[i]||t<0))bad.push([K,cv,d]);if(q>0&&EC.pgCadenaOk(x,K,q-1))bad.push([K,cv,d,"no es la mínima"])}}return bad});
  ok("La cascada del día por la cadena: con la capacidad que pide la cadena nada queda sin atender, cada borde pasa a lo más sus propias paradas y no se pierde ninguna",c.length===0,c.slice(0,3))}
 /* la simulación del laboratorio y Lyu se rotulan aparte */
 {const m=await p.evaluate(()=>ECAPP.metrics("poligonos"));
  ok("Rótulos: el número grande dice «simulación del laboratorio» y no trae el 36 % ni el 7 % de Lyu; Lyu va aparte como «Referencia publicada»",/simulación del laboratorio/.test(m[0].l)&&!/Lyu|Singapur|\+36|\+7 %/.test(m[0].l)&&/^Referencia publicada, aparte: Lyu y otros \(2019\), Singapur, 28 distritos, objetivo 98 %: zona fija 3\.726, cadena 2\.919, sin fronteras 2\.739 → \+36 % y \+7 %\.$/.test(m[0].note)&&!/simulación/.test(m[0].note),[m[0].l,m[0].note])}

 /* 3 · barrido de TODAS las combinaciones: 6 ciudades × 5–150 polígonos × 0–40 % de variación, los 3 modos y la capacidad, en ES y EN */
 const sw=await p.evaluate(()=>{const bad=[];let n=0,nt=0;const L=ECAPP.LAB.poligonos,G=L.game;const RX=/NaN|undefined|Infinity|∞|−-|--|\[object|null/;const ciu=EC.PG.CIU;
  for(const lg of ["es","en"]){document.getElementById("lang-"+lg).click();
   for(let ci=0;ci<6;ci++)for(let K=5;K<=150;K++)for(let cv=0;cv<=40;cv++){const pol=EC.PG.MODOS[(ci+K+cv)%3],cap=200+((K*7+cv*13+ci*31)%401),st={ci,K,cv,pol,cap};const r=EC.poligonos(st);n++;
    if(r.city!==ciu[ci]||r.K!==K||r.cv!==cv||r.pol!==pol||r.cap!==cap)bad.push(["estado",st]);
    if(!(r.cs.libre<=r.cs.cadena&&r.cs.cadena<=r.cs.fija&&r.cs.libre>0))bad.push(["orden de los modos",st,r.cs]);
    if(!(isFinite(r.ancho)&&r.ancho>0&&Math.abs(r.ancho-2*Math.sqrt(r.km2/K/Math.PI))<1e-9&&Math.abs(r.apol*K-r.km2)<1e-6))bad.push(["ancho",st]);
    if(!(r.score>=0&&r.score<=100+1e-9)||(r.ok!==(r.cob.cadena>=0.98-1e-12))||(!r.ok&&r.score!==0))bad.push(["puntaje",st,r.score]);
    if(r.dia.x.length!==K||r.dia.cadena.carga.reduce((a,b)=>a+b,0)!==r.dia.tot||r.dia.fija.rojos!==r.dia.x.filter(q=>q>cap).length)bad.push(["día",st]);
    if(lg==="es"?(cv%2===0||K%3===0):(cv%10===0&&K%5===0)){nt++;const txt=JSON.stringify(G.metrics(st))+G.share(st)+G.aha(st)+G.ouch(st)+JSON.stringify(G.score(st))+JSON.stringify(L.story(r,st))+L.math.map(x=>x.s(st)).join("")+JSON.stringify(L.aha.t(st))+L.refLine(r);if(RX.test(txt))bad.push([st,txt.match(RX)[0]])}}}
  document.getElementById("lang-es").click();return{n,nt,nb:bad.length,bad:bad.slice(0,6)}});
 ok(`Barrido: ${sw.n} configuraciones (6 ciudades × polígonos 5–150 × variación 0–40 %, con los 3 modos y capacidades 200–600 repartidos, en ES y EN): estado fiel, sin fronteras ≤ cadena ≤ fija, ancho 2·√(A/π), puntaje 0–100 y 0 si no cubre, el día cuadra; ${sw.nt} juegos de textos sin NaN ni textos rotos`,sw.nb===0,sw.bad);
 const mp=await p.evaluate(()=>{const bad=[];let n=0,cn=0,cl=0;for(const c of EC.PG.CIU){const Ks=[];for(let K=5;K<=150;K+=5)Ks.push(K);Ks.push(EC.pgCiu(c).K);
   for(const K of Ks){const M=EC.pgMapa(c,K),A=M.areas.reduce((a,b)=>a+b,0);n++;cn+=M.cadena.length;cl+=M.vecinosEnCadena;
    if(M.celdas.length!==K||M.areas.some(a=>!(a>0)))bad.push([c,K,"celdas"]);
    if(Math.abs(A-EC.pgCiu(c).km2)/EC.pgCiu(c).km2>0.01)bad.push([c,K,"área",A]);
    if(M.choques!==0||M.ncol>6)bad.push([c,K,"colores",M.choques,M.ncol]);
    if(new Set(M.cadena).size!==K||M.cadena.length!==K)bad.push([c,K,"la cadena no pasa una vez por cada polígono"]);
    if(!M.real)bad.push([c,K,"sin silueta"])}}
  const st={};for(const c of EC.PG.CIU){const M=EC.pgMapa(c,EC.pgCiu(c).K);st[c]=[M.vecinosEnCadena,M.K,M.ncol]}return{n,bad,st,frac:cl/cn}});
 ok(`Mapas: ${mp.n} (6 ciudades × 5–150 polígonos de 5 en 5, más el de cada ciudad): K celdas, áreas que suman los km² de Demographia (±1 %), sin dos vecinos del mismo color (≤ 6 colores de la paleta R022), la cadena pasa una vez por cada polígono`,mp.bad.length===0,mp.bad.slice(0,4));
 ok(`La cadena va casi siempre de vecino en vecino: ${(mp.frac*100).toFixed(1)} % de los eslabones en el barrido; en las ciudades del reel ${Object.entries(mp.st).map(([k,v])=>k+" "+v[0]+"/"+v[1]).join(", ")}`,mp.frac>0.85&&Object.values(mp.st).every(v=>v[0]/v[1]>0.85),mp.st);

 /* 4 · entradas inválidas: por la URL y directo al motor */
 await p.goto(U+"?caso=poligonos&ciudad=narnia&poligonos=999&variacion=-5&capacidad=abc&regla=todas");await p.waitForSelector("#play");await p.waitForTimeout(1200);
 {const st=await p.evaluate(()=>{const r=EC.poligonos(ECAPP.STATE.poligonos);return{city:r.city,K:r.K,cv:r.cv,cap:r.cap,pol:r.pol,t:document.body.innerText}});
  ok("Entradas inválidas por la URL (ciudad «narnia», 999 polígonos, −5 % de variación, capacidad «abc», regla «todas»): Santiago, 150, 0 %, 340, zona fija y sin NaN",st.city==="santiago"&&st.K===150&&st.cv===0&&st.cap===340&&st.pol==="fija"&&!/NaN|undefined|Infinity/.test(st.t),{city:st.city,K:st.K,cv:st.cv,cap:st.cap,pol:st.pol})}
 await p.goto(U+"?caso=poligonos&ciudad=9&poligonos=0&variacion=99&capacidad=5000");await p.waitForSelector("#play");await p.waitForTimeout(1200);
 {const st=await p.evaluate(()=>{const r=EC.poligonos(ECAPP.STATE.poligonos);return{city:r.city,K:r.K,cv:r.cv,cap:r.cap,t:document.body.innerText}});
  ok("Fuera de rango por la URL (ciudad 9, 0 polígonos, 99 %, capacidad 5.000): se acotan a 5 polígonos, 40 % y 600, sin NaN",st.K===5&&st.cv===40&&st.cap===600&&!/NaN|undefined|Infinity/.test(st.t),{city:st.city,K:st.K,cv:st.cv,cap:st.cap})}
 {const v=await p.evaluate(()=>[{K:NaN,cv:"x",cap:null,pol:7,city:"?"},{ci:-3,K:-1,cv:1e9,cap:-50},{ci:"2",K:"42",cv:"15",cap:"300",pol:"cadena"},{K:Infinity,cv:-Infinity,cap:Infinity},{}].map(o=>{const r=EC.poligonos(o);return{city:r.city,K:r.K,cv:r.cv,cap:r.cap,pol:r.pol,f:[r.cs.fija,r.cs.cadena,r.cs.libre,r.ancho,r.score].every(isFinite)}}));
  ok("Entradas inválidas directo al motor (NaN, texto, negativos, infinitos, vacío): valores acotados, números finitos; «2», «42», «15», «300» como texto se leen bien",v.every(x=>x.f&&x.K>=5&&x.K<=150&&x.cv>=0&&x.cv<=40&&x.cap>=200&&x.cap<=600&&["fija","cadena","libre"].includes(x.pol))&&v[2].city==="lima"&&v[2].K===42&&v[2].cv===15&&v[2].cap===300&&v[2].pol==="cadena"&&v[4].city==="santiago"&&v[4].K===35,v)}

 /* 5 · el teléfono (390 px): antes y después de simular, Santiago y Buenos Aires; matemática */
 const corre=async(q,pg,ciudad,pref)=>{await pg.goto(U+"?caso=poligonos&ciudad="+ciudad);await pg.waitForSelector("#play");await pg.waitForTimeout(2200);
  const antes=await pg.evaluate(()=>({pan:document.getElementById("panel").innerText,lbl:[...document.querySelectorAll(".labels .lbl")].map(e=>e.textContent).join(" | "),r:EC.poligonos(ECAPP.STATE.poligonos)}));
  await pg.screenshot({path:path.join(CAP,`${pref}_${ciudad}_1_antes.png`)});
  await (q?pg.tap("#play"):pg.click("#play"));await pg.waitForFunction(()=>ECAPP.mode==="done",null,{timeout:90000});await pg.waitForTimeout(1300);
  await pg.screenshot({path:path.join(CAP,`${pref}_${ciudad}_2_despues_fija.png`)});
  const fija=await pg.evaluate(()=>({rv:document.getElementById("rv").textContent,lbl:[...document.querySelectorAll(".labels .lbl")].map(e=>e.textContent),cap:document.body.innerText}));
  await pg.evaluate(()=>ECAPP.set("poligonos",{pol:"cadena"}));await pg.waitForTimeout(300);await (q?pg.tap("#play"):pg.click("#play"));await pg.waitForFunction(()=>ECAPP.mode==="done",null,{timeout:90000});await pg.waitForTimeout(1300);
  await pg.screenshot({path:path.join(CAP,`${pref}_${ciudad}_3_despues_cadena.png`)});
  const cad=await pg.evaluate(()=>({rv:document.getElementById("rv").textContent,lbl:[...document.querySelectorAll(".labels .lbl")].map(e=>e.textContent),r:EC.poligonos(ECAPP.STATE.poligonos)}));
  return{antes,fija,cad}};
 for(const ciudad of ["santiago","baires"]){const x=await corre(true,p,ciudad,"poligonos_390");const r=x.antes.r;
  ok(`Teléfono, ${ciudad}, antes de ▶: el panel trae la situación (${r.K} polígonos, ${nfES(r.apol,1)} km², ± 15 %) y no revela capacidades ni rojos en el mapa`,x.antes.pan.includes(`${r.K} polígonos de ${nfES(r.apol,1)} km²`)&&!x.antes.pan.includes(nfES(r.cs.fija))&&!/\+\d/.test(x.antes.lbl),[x.antes.pan.slice(0,90),x.antes.lbl]);
  ok(`Teléfono, ${ciudad}, después de ▶ con zona fija: el número grande = el modelo (${nfES(r.cs.fija)}) y el mapa marca los polígonos que revientan (+N)`,x.fija.rv===nfES(r.cs.fija)&&(r.dia.fija.rojos===0||x.fija.lbl.some(l=>/^\+\d/.test(l))),[x.fija.rv,x.fija.lbl.slice(2,5)]);
  ok(`Teléfono, ${ciudad}, con cadena: el número grande = el modelo (${nfES(x.cad.r.cs.cadena)}) y el mapa muestra la cascada 1 → 2 → 3`,x.cad.rv===nfES(x.cad.r.cs.cadena)&&x.cad.lbl.some(l=>/^1 →/.test(l))&&x.cad.lbl.some(l=>/^2( →)?$/.test(l)),[x.cad.rv,x.cad.lbl.slice(2,6)])}
 ok("Sin desborde horizontal a 390 px",await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 ok("Rótulos del mapa a 390 px: letra ≥ 11 px y dentro de la pantalla",await p.evaluate(()=>[...document.querySelectorAll(".labels .lbl")].every(e=>{const r=e.getBoundingClientRect();return r.left>=-1&&r.right<=innerWidth+1&&[...e.querySelectorAll("span")].every(s=>parseFloat(getComputedStyle(s).fontSize)>=11)})));
 /* controles en la hoja «Cambiar los números» */
 await p.goto(U+"?caso=poligonos");await p.waitForSelector("#play");await p.waitForTimeout(1500);
 await p.evaluate(()=>ECAPP.openSheet("poligonos","ajustar"));await p.waitForTimeout(700);
 {const t=(await p.textContent("#sheet")).replace(/\s+/g," ");const rg=await p.evaluate(()=>[...document.querySelectorAll("#sheet input[type=range]")].map(e=>[e.id,e.min,e.max]));
  ok("«Cambiar los números» trae ciudad (6), polígonos 5–150 y variación diaria 0–40 %",["Ciudad","Polígonos","Variación diaria de la demanda"].every(x=>t.includes(x))&&rg.some(r=>/-ci$/.test(r[0])&&r[1]==="0"&&r[2]==="5")&&rg.some(r=>/-K$/.test(r[0])&&r[1]==="5"&&r[2]==="150")&&rg.some(r=>/-cv$/.test(r[0])&&r[1]==="0"&&r[2]==="40"),rg)}
 await p.evaluate(()=>ECAPP.closeSheet());await p.waitForTimeout(300);
 /* cambiar de ciudad pone su estimación de polígonos; después se puede mover */
 {const k=await p.evaluate(()=>{const o=[];for(let ci=0;ci<6;ci++){ECAPP.set("poligonos",{ci});o.push(ECAPP.STATE.poligonos.K)}ECAPP.set("poligonos",{K:60});o.push(ECAPP.STATE.poligonos.K);ECAPP.set("poligonos",{ci:0});o.push(ECAPP.STATE.poligonos.K);return o});
  ok("Al elegir ciudad, los polígonos arrancan con su estimación (35/17/27/42/77/105) y se pueden mover (60)",k.slice(0,6).join()==="35,17,27,42,77,105"&&k[6]===60&&k[7]===35,k)}
 /* el desafío */
 {const d=await p.evaluate(()=>{const r0=EC.poligonos(ECAPP.STATE.poligonos),min=r0.ref;ECAPP.set("poligonos",{cap:min});const a=ECAPP.LAB.poligonos.game.score(ECAPP.STATE.poligonos);ECAPP.set("poligonos",{cap:min-1});const b=ECAPP.LAB.poligonos.game.score(ECAPP.STATE.poligonos);ECAPP.set("poligonos",{cap:340});return{min,a:a.score,b:b.score,intro:ECAPP.LAB.poligonos.reto.intro.es}});
  ok(`Desafío «capacidad mínima que cubre el 98 % con cadena»: con ${d.min} vale 100; con una menos, 0`,d.a===100&&d.b===0&&/capacidad mínima por polígono que cubre el 98 % de los días con cadena/.test(d.intro),d)}
 /* la matemática paso a paso */
 await p.evaluate(()=>ECAPP.openSheet("poligonos","ciencia"));await p.waitForTimeout(800);
 {const sh=(await p.textContent("#sheet")).replace(/ /g," ");
  ok("Matemática, paso 1: ancho = 2 · √(A/π), Santiago 1.147 ÷ 35 = 32,8 km² → 6,46 km",/El ancho de un polígono/.test(sh)&&/1\.147 km² ÷ 35 = 32,8 km²/.test(sh)&&/6,46 km/.test(sh),sh.match(/El ancho de un polígono.{0,160}/)?.[0]);
  ok("Matemática, paso 2: BHH, la distancia por parada escala con √(A/n), k = 0,765",/Beardwood, Halton y Hammersley/.test(sh)&&/0,765/.test(sh)&&/√/.test(sh));
  ok("Matemática, paso 3: la idea de la cadena (Jordan y Graves) con 300 · 340 · 260",/La idea de la cadena \(Jordan y Graves\)/.test(sh)&&/340 − 300 = 40 paradas sin furgón/.test(sh)&&/260 \+ 40 = 300/.test(sh));
  ok("Matemática: la objeción visible «Con más densidad, los polígonos son más chicos», con Bogotá de ejemplo",/Con más densidad, los polígonos son más chicos/.test(sh)&&/Bogotá: 562 ÷ 32,8 = 17 polígonos/.test(sh));
  ok("Matemática: la simulación del laboratorio y la referencia publicada de Lyu en pasos separados, con +36,04 %, +6,57 % y +27,6 %",/Capacidad para cubrir el 98 % de los días \(simulación del laboratorio\)/.test(sh)&&/La referencia publicada \(Lyu y otros, 2019\)/.test(sh)&&/\+36,04 %/.test(sh)&&/\+6,57 %/.test(sh)&&/\+27,6 %/.test(sh));
  ok("Matemática: las 5 capitales con su punto medio y su rango",["Bogotá 562 → 17 (15–20)","Lima 891 → 27 (23–31)","Madrid 1.365 → 42 (36–48)","Ciudad de México 2.530 → 77 (66–88)","Buenos Aires 3.437 → 105 (90–120)"].every(x=>sh.includes(x)));
  ok("«Por qué pasa» trae las 6 fichas: Lyu, Jordan y Graves, Daganzo, BHH, Demographia y el cálculo propio",await p.evaluate(()=>["lyu2019","jordangraves1995","daganzo1984","bhh1959","demographia2025","encamino_r022"].every(id=>!!document.querySelector(`#sheet [data-book="${id}"]`))))}
 await p.screenshot({path:path.join(CAP,"poligonos_390_matematica.png")});
 await p.evaluate(()=>{const s=document.getElementById("sheet-body")||document.getElementById("sheet");s.scrollTop=s.scrollHeight*0.45});await p.waitForTimeout(300);await p.screenshot({path:path.join(CAP,"poligonos_390_matematica_2.png")});
 ok("Sin desborde horizontal a 390 px con la matemática abierta",await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 await p.evaluate(()=>ECAPP.closeSheet());await p.waitForTimeout(300);
 /* inglés */
 await p.evaluate(()=>document.getElementById("lang-en").click());await p.waitForTimeout(500);
 {const m=await p.evaluate(()=>ECAPP.metrics("poligonos"));ok("En inglés: «stops per polygon», «lab simulation» y la referencia «Published reference, separately: Lyu et al. (2019)»",m[0].u==="stops per polygon"&&/lab simulation/.test(m[0].l)&&/^Published reference, separately: Lyu et al\. \(2019\), Singapore/.test(m[0].note),[m[0].u,m[0].note.slice(0,60)])}
 await p.evaluate(()=>document.getElementById("lang-es").click());await p.waitForTimeout(300);
 /* 6 · enlaces: compartir → abrir da el mismo estado; las fuentes enlazan bien */
 {await p.evaluate(()=>ECAPP.set("poligonos",{ci:4,K:70,cv:22,cap:410,pol:"cadena"}));const u=await p.evaluate(()=>ECAPP.shareURL("poligonos"));
  await p.goto(u.replace(/^https?:\/\/[^/]+\/[^?]*/,U));await p.waitForSelector("#play");await p.waitForTimeout(1200);const st=await p.evaluate(()=>ECAPP.STATE.poligonos);
  ok("Enlace para compartir: Ciudad de México, 70 polígonos, 22 %, 410 y cadena → al abrirlo vuelve el mismo estado",/caso=poligonos/.test(u)&&/ciudad=cdmx/.test(u)&&st.ci===4&&st.K===70&&st.cv===22&&st.cap===410&&st.pol==="cadena",[u,st])}
 {await p.goto(U+"?caso=poligonos&ciudad=bogota");await p.waitForSelector("#play");await p.waitForTimeout(900);ok("Enlace ?ciudad=bogota abre Bogotá con sus 17 polígonos",await p.evaluate(()=>{const s=ECAPP.STATE.poligonos;return s.ci===1&&s.K===17}))}
 {const src=await p.evaluate(()=>ECAPP.SOURCES.filter(s=>s.labs.includes("poligonos")).map(s=>({id:s.id,url:s.url})));
  const DOI={lyu2019:"https://doi.org/10.1287/mnsc.2018.3169",jordangraves1995:"https://doi.org/10.1287/mnsc.41.4.577"};
  ok("Enlaces de las fuentes: 6 fichas, todas con URL http(s) válida; Lyu y Jordan y Graves a su DOI; Demographia a su informe",src.length===6&&src.every(s=>{try{const u=new URL(s.url);return /^https?:$/.test(u.protocol)}catch(e){return false}})&&Object.entries(DOI).every(([k,v])=>src.find(s=>s.id===k).url===v)&&/demographia\.com\/db-worldua\.pdf$/.test(src.find(s=>s.id==="demographia2025").url),src)}
 /* textos: sin empresas chilenas, español neutro */
 const marcas=await p.evaluate(()=>{const L=ECAPP.LAB.poligonos,G=L.game,st=ECAPP.STATE.poligonos,B=ECAPP.dev.BIB;const SRC=ECAPP.SOURCES.filter(x=>x.labs.includes("poligonos"));return JSON.stringify([L.lede,L.aha.h,L.notApply,L.q,L.short,L.kicker,L.reto.intro,L.reto.cost,G.rule,G.chips,G.cta,G.sliders.map(x=>[x.es,x.en]),SRC.map(x=>[x.idea,x.ti,x.ve,x.sp,x.spEn,x.au]),SRC.map(x=>B[x.id])])+JSON.stringify(L.aha.t(st))+L.math.map(m=>m.p()+m.s(st)).join("")+G.aha(st)+G.share(st)+JSON.stringify(G.metrics(st))});
 const CL=/chilexpress|correos de chile|starken|blue ?express|falabella|ripley|cencosud|sodimac|\blider\b|paris\.cl|mercado ?libre|copec|\bruck\b|\bchile\b|chilen/i;
 ok("Sin empresas chilenas en el laboratorio, sus fuentes ni sus fichas («un operador grande», «dato de terreno»)",!CL.test(marcas)&&/un operador grande/i.test(marcas)&&/dato de terreno/.test(marcas),(marcas.match(CL)||[])[0]);
 const VOS=/(?<![a-záéíóúñ])(probá|mirá|tenés|podés|querés|sabés|cambiá|elegí|sumá|pasá|apostá|adiviná|compará|fijate|vos)(?![a-záéíóúñ])/i;
 ok("Español neutro: sin voseo",!VOS.test(marcas.replace(/"en":"[^"]*"|en:"[^"]*"/g,"")),(marcas.match(VOS)||[])[0]);
 ok("Sin errores de página ni de consola en el teléfono",errs.length===0,errs.slice(0,3));await ctx.close();

 /* 5b · escritorio 1280 px: Santiago y Buenos Aires, el panel no tapa el mapa */
 {const cx=await b.newContext(DESK);const q=await cx.newPage();await env(q);const er=vigila(q);
  for(const ciudad of ["santiago","baires"]){const x=await corre(false,q,ciudad,"poligonos_1280");
   ok(`Escritorio, ${ciudad}: zona fija ${x.fija.rv} y cadena ${x.cad.rv} = el modelo`,x.fija.rv===nfES(x.cad.r.cs.fija)&&x.cad.rv===nfES(x.cad.r.cs.cadena),[x.fija.rv,x.cad.rv])}
  const tapa=await q.evaluate(()=>{const P=document.getElementById("panel").getBoundingClientRect(),L=[...document.querySelectorAll(".labels .lbl")].map(e=>e.getBoundingClientRect());return{tapados:L.filter(a=>a.left<P.right&&P.left<a.right&&a.top<P.bottom&&P.top<a.bottom).length,n:L.length}});
  ok("Escritorio 1280 × 800: el panel de resultado no tapa ningún rótulo del mapa",tapa.tapados===0,tapa);
  await q.evaluate(()=>ECAPP.openSheet("poligonos","ciencia"));await q.waitForTimeout(800);await q.screenshot({path:path.join(CAP,"poligonos_1280_matematica.png")});
  ok("Escritorio: sin errores de página ni de consola y sin desborde horizontal",er.length===0&&await q.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),er.slice(0,3));await cx.close()}

 /* 7 · publicado (forzando PPUB=true, como hará Christian el día del reel) */
 for(const[vista,nm]of[[VIEW,"390"],[DESK,"1280"]]){const cx=await b.newContext(vista);await cx.route("**/index.html*",async r=>{const x=await r.fetch();await r.fulfill({response:x,body:(await x.text()).replace("const PPUB=false;","const PPUB=true;")})});
  const q=await cx.newPage();await env(q);const er=vigila(q);
  await q.goto(U+"?reel=22");await q.waitForTimeout(2000);
  if(nm==="390"){ok("Publicado: ?reel=22 abre #poligonos y el título dice «Reel #22»",await q.evaluate(()=>location.hash)==="#poligonos"&&/Reel #22/.test(await q.textContent("#reels")));
   await q.evaluate(()=>ECAPP.openSheet("poligonos","reels"));await q.waitForTimeout(600);
   const lst=await q.evaluate(()=>[...document.querySelectorAll("#sheet-body .mrow")].map(e=>e.textContent.replace(/\s+/g," ").trim()));
   ok(`Publicado sin destacar: el destacado (${DEST}) sigue primero y el reel 22 aparece en «Cambiar de reel»`,(DEST!=="crossdock"||/^#21/.test(lst[0]||""))&&lst.some(x=>/^#22 ?Polígonos de reparto/.test(x)),lst.slice(0,3));
   await q.evaluate(()=>ECAPP.closeSheet());await q.waitForTimeout(300);
   await q.evaluate(()=>{location.hash="biblioteca"});await q.waitForTimeout(900);
   ok("Publicado: la biblioteca trae las fichas del reel 22, en una sección «Reel #22»",await q.evaluate(ids=>ids.every(id=>!!document.querySelector(`#v-biblioteca [data-book="${id}"]`)),SOLO22)&&await q.evaluate(()=>ECAPP.dev.libSections().some(s=>s.labs.includes("poligonos"))));
   const home=await q.evaluate(()=>ECAPP.dev.DESTACADO);ok("Publicado: la portada sigue destacando el mismo reel (el 22 no pasa a destacado)",home===DEST,home)}
  await q.evaluate(()=>{location.hash="biblioteca"});await q.waitForTimeout(700);
  await q.evaluate(()=>ECAPP.openBook("encamino_r022"));await q.waitForTimeout(800);
  {const bk=await q.evaluate(()=>{const pg=document.querySelector(".bk-page");return{t:pg.textContent.replace(/ /g," ")}});
   if(nm==="390")ok("Ficha encamino_r022: 1.147 km², 30 a 40 polígonos (datos de terreno), 32,8 km², 6,46 km y las 5 capitales (17/27/42/77/105), con Lyu, Jordan y Graves, Daganzo, BHH y Demographia",
    ["1.147 km²","30 a 40 polígonos de Santiago","datos de terreno","32,8 km²","6,46 km","17","27","42","77","105","Lyu","Jordan y Graves","Daganzo","Beardwood, Halton y Hammersley","Demographia"].every(x=>bk.t.includes(x)),bk.t.slice(0,900))}
  await q.screenshot({path:path.join(CAP,`poligonos_${nm}_ficha_encamino_r022.png`)});
  if(nm==="390"){await q.evaluate(()=>{const x=document.querySelector(".bk-x");x&&x.click()});await q.waitForTimeout(300);
   const cit=await q.evaluate(()=>{const o={};for(const id of ["lyu2019","jordangraves1995","daganzo1984","bhh1959","demographia2025"]){ECAPP.openBook(id);const pg=document.querySelector(".bk-page");o[id]=pg?pg.textContent.replace(/ /g," "):"";const x=document.querySelector(".bk-x");x&&x.click()}return o});
   ok("Las 5 fuentes con cita completa: Lyu Management Science 65(11) 5091–5109; Jordan y Graves 41(4) 577–594; Daganzo Transportation Science 18(4) 331–350; BHH Proc. Cambridge 55(4) 299–327; Demographia 2025, 20.ª edición",
    /Management Science 65\(11\), 5091–5109/.test(cit.lyu2019)&&/3\.726/.test(cit.lyu2019)&&/Management Science 41\(4\), 577–594/.test(cit.jordangraves1995)&&/Transportation Science 18\(4\), 331–350/.test(cit.daganzo1984)&&/55\(4\), 299–327/.test(cit.bhh1959)&&/20\.ª edición/.test(cit.demographia2025)&&/1\.147 km²/.test(cit.demographia2025),Object.fromEntries(Object.entries(cit).map(([k,v])=>[k,v.slice(0,70)])))}
  ok(`Publicado (${nm} px): sin errores de página ni de consola`,er.length===0,er.slice(0,3));await cx.close()}
 console.log(`${checks.filter(Boolean).length}/${checks.length}`);await b.close();srv.close&&srv.close();process.exit(checks.every(Boolean)?0:1)})().catch(e=>{console.error(e);process.exit(1)});
