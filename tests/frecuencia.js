// Reel 23 · Frecuencia contra costo: ¿juntar dos zonas lejanas? · PUBLICADO (OK final del reel R023, 09-12-2026; FPUB23=true y DESTACADO="frecuencia"; polígonos pasa al segundo).
// Prueba: (0) las cifras de src/datos_r023.json y del motor contra el guion v2 del reel (fabrica/R023/241_GUION_R023_v2…, DALE 08-12-2026 16:45):
// 150 km, «lunes y jueves» / «martes y viernes», cuatro camiones a medio llenar (60 %), 4 → 3 salidas (lun, mié, vie), 2 → 3 visitas, un cuarto
// menos (−25 %), 4 salidas juntas: el doble de visitas por el mismo costo, km 1.280 → 1.065 (−16,8 %), ocupación 60 → 80 %; los ejemplos de la base
// (aparte) y la lista «No decir»; (0b) la paleta v6b de la fábrica (la del lab 22) con flechas blancas; (1) bandera sin publicar; (2) el motor contra
// el cálculo independiente en Python (tests/frecuencia_lab.py, fracciones exactas, el quiebre por bisección) en toda su rejilla, y el quiebre contra la
// desigualdad de la orden (2d·c + F > c·(reparto extra)); (3) barrido: todas las combinaciones de los controles principales y una muestra grande de
// todos los controles, con invariantes y textos sin NaN en ES y EN; (4) entradas inválidas por la URL y directo al motor; (5) el teléfono (390 px):
// los 3 esquemas, la escena (calendario, zonas, flechas blancas), el desafío, «Por qué pasa» en 5 pasos, el punto de quiebre; (5b) escritorio 1280 px;
// (6) enlaces; (7) la versión publicada (forzando FPUB23=true); 0 errores de JavaScript. El escenario «sin publicar» fuerza FPUB23=false y DESTACADO="poligonos".
// Capturas en capturas/r023/. Uso: node tests/frecuencia.js   (PW=<ruta al paquete playwright> si no está instalado; python3 en el PATH)
const {chromium}=require(process.env.PW||"playwright");const serve=require("./serve.js"),env=require("./env.js");
const fs=require("fs"),path=require("path"),{execFileSync}=require("child_process");
const checks=[];const ok=(n,c,g)=>{checks.push(!!c);console.log((c?"PASS ":"FAIL ")+n+(g!==undefined?"  → "+JSON.stringify(g):""))};
const RAIZ=path.join(__dirname,"..");const CAP=path.join(RAIZ,"capturas","r023");fs.mkdirSync(CAP,{recursive:true});
const D=JSON.parse(fs.readFileSync(path.join(RAIZ,"src","datos_r023.json"),"utf8"));
const enc=f=>[path.join(RAIZ,"..",f),path.join(process.env.HOME||"","encamino",f)].find(x=>fs.existsSync(x));
const vigila=p=>{const e=[];const fuente=u=>/fonts\.(googleapis|gstatic)\.com/.test(u);p.on("pageerror",x=>e.push("página: "+x.message));
 p.on("requestfailed",q=>{if(!fuente(q.url()))e.push("recurso: "+q.url())});p.on("console",m=>{if(m.type()==="error"&&!/Failed to load resource/.test(m.text()))e.push("consola: "+m.text())});return e};
const nfES=(x,d=0)=>x.toLocaleString("es-CL",{minimumFractionDigits:d,maximumFractionDigits:d});
const EC=require(path.join(RAIZ,"src","core.js"));
const sin=h=>String(h).replace(/<[^>]+>/g,"").replace(/\u00a0/g," ");

/* ---------- 0 · cifras: archivo y motor contra el guion v2 (sin navegador) ---------- */
{const G=enc(D.guion),g=G?fs.readFileSync(G,"utf8"):"",lin=n=>(g.match(new RegExp("^"+n+"\\. (.*)$","m"))||[])[1]||"";
 ok("El guion vigente existe: "+D.guion+" (v2, con el DALE de Christian)",!!G&&/241_GUION_R023_v2/.test(D.guion)&&/DALE de Christian/.test(g),D.guion);
 const E=D.ejemplo,r=EC.frecuencia({}),rk=EC.frecuencia({tar:"km"});
 ok("Valores por defecto = el ejemplo del archivo: 2 zonas, 150 km, 12 pallets, camión de 10, mínimo 2 visitas, 20 km de reparto, 15 km de enlace, F = 0, 9 h, tarifa por viaje",
  r.N===2&&r.d===150&&r.V===12&&r.Q===10&&r.f===2&&r.l===20&&r.e===15&&r.F===0&&r.H===9&&r.tar==="viaje"&&E.d_km===150&&E.volumen_pallets===12&&E.capacidad_pallets===10,{N:r.N,d:r.d,V:r.V,Q:r.Q,f:r.f});
 ok("Guion línea 1: «a ciento cincuenta kilómetros de la bodega» = d 150 (rotulado «ejemplo»); «lunes y jueves» / «martes y viernes» = el calendario separado del motor (A lun y jue, B mar y vie)",
  /a ciento cincuenta kilómetros de la bodega/.test(lin(1))&&/lunes y jueves/.test(lin(1))&&/martes y viernes/.test(lin(1))&&r.d===E.d_km
  &&JSON.stringify(r.sep.plan.filter(p=>p.zonas[0]===0).map(p=>p.dia))==="[0,3]"&&JSON.stringify(r.sep.plan.filter(p=>p.zonas[0]===1).map(p=>p.dia))==="[1,4]",lin(1));
 ok("Guion línea 2: «cuatro camiones a medio llenar» = 4 salidas al 60 % (tabla: 12 pallets por zona, camión de 10 → 6 por viaje = 60 %)",
  /cuatro camiones a medio llenar/.test(lin(2))&&r.S===4&&r.sep.carga===6&&Math.abs(r.sep.ocup-0.6)<1e-12&&/12 pallets\/semana por zona, camión de 10 → 6 por viaje = 60 %/.test(g),lin(2));
 ok("Guion línea 4: «Con tres salidas, lunes, miércoles y viernes, cada zona pasa de dos a tres visitas, y pagas un cuarto menos» = 4 → 3 salidas, días [lun, mié, vie], 2 → 3 visitas, −25 % (1 − 3/4) con tarifa por viaje",
  /Con tres salidas, lunes, miércoles y viernes, cada zona pasa de dos a tres visitas, y pagas un cuarto menos/.test(lin(4))&&r.n===3&&r.nMin===3&&JSON.stringify(r.men.plan.map(p=>p.dia))==="[0,2,4]"&&r.men.plan.every(p=>p.zonas.join()==="0,1")
  &&r.fSep===2&&r.men.visitas===3&&Math.abs(r.men.costoPct+25)<1e-12&&r.men.ok,{n:r.n,costo:r.men.costoPct});
 ok("Guion línea 5: «mantienes las cuatro salidas: pagas lo mismo, y cada zona recibe el doble» = 4 salidas juntas, 2 → 4 visitas (+100 %), 0 % con tarifa por viaje",
  /mantienes las cuatro salidas: pagas lo mismo, y cada zona recibe el doble/.test(lin(5))&&r.mis.salidas===4&&r.mis.visitas===4&&r.mis.visPct===100&&Math.abs(r.mis.costoPct)<1e-12,lin(5));
 ok("Guion, tabla: «4 × (300 + 20) = 1.280 → 3 × (300 + 20 + 20 + 15) = 1.065 → −16,8 %» = km del motor y costo con tarifa por km (F = 0)",
  /4 × \(300 \+ 20\) = 1\.280 → 3 × \(300 \+ 20 \+ 20 \+ 15\) = 1\.065 → −16,8 %/.test(g)&&r.sep.km===1280&&r.men.km===1065&&(rk.men.costoPct).toFixed(1)==="-16.8"&&E.menos.km_pct===-16.8,[r.sep.km,r.men.km,rk.men.costoPct]);
 ok("Guion, tabla: «ocupación 60 % → 80 % (24 pallets / 3 = 8 de 10)» = motor",/60 % → 80 % \(24 pallets \/ 3 = 8 de 10\)/.test(g)&&r.men.carga===8&&Math.abs(r.men.ocup-0.8)<1e-12,[r.sep.ocup,r.men.ocup]);
 ok("Guion, tabla: «Opción 4 salidas conjuntas: 2 → 4 visitas, mismo costo», y en km el laboratorio da +10,9 % con 150 km (la base: ≈ +9 % con d = 120, su propio modelo; aparte)",
  /2 → 4 visitas, mismo costo/.test(g)&&(rk.mis.costoPct).toFixed(1)==="10.9"&&D.base.d120_4_salidas_pct===8.7,rk.mis.costoPct);
 ok("Guion línea 6: «Lo caro no es la visita: es el tramo largo, que se paga una vez por salida» y «Francis, Smilowitz y Tzur»; el archivo trae su revista, DOI, la figura 1 (5 → 3) y la cita del documento de trabajo",
  /Lo caro no es la visita: es el tramo largo, que se paga una vez por salida/.test(lin(6))&&/Francis, Smilowitz y Tzur/.test(lin(6))&&g.includes(D.fst2006.doi)&&/40\(4\):439–454/.test(g)&&D.fst2006.viajes_antes===5&&D.fst2006.viajes_despues===3&&g.includes(D.fst2006.cita_dt),lin(6));
 {const cerca=EC.frecuencia({d:20,tar:"km"}),lleno=EC.frecuencia({V:20});
  ok(`Guion línea 7: «si la zona está cerca o el camión ya va lleno, juntarlas no ahorra» = con 20 km y tarifa por km juntar cuesta ${cerca.men.costoPct.toFixed(1)} % más; con 20 pallets por zona (camión lleno) juntas no caben en menos salidas (${lleno.nMin} = ${lleno.S}) y el costo por viaje no baja`,
   /si la zona está cerca o el camión ya va lleno, juntarlas no ahorra/.test(lin(7))&&cerca.men.costoPct>0&&lleno.lleno&&lleno.nMin===lleno.S&&lleno.men.costoPct===0,lin(7))}
 ok("Guion línea 8: «Envíaselo a alguien a quien le sirva esto»",lin(8)==="Envíaselo a alguien a quien le sirva esto.",lin(8));
 {const O=enc(D.orden),o=O?fs.readFileSync(O,"utf8"):"";
  ok("Ejemplos de la base (respuesta del 08-12) = la orden: d = 120 km → 3 salidas −17,3 %, 4 salidas +8,7 %; d = 20 km → 3 salidas +9,1 % (van aparte, rotulados como de la base)",
   /d = 120 km → 3 salidas −17,3 %, 4 salidas \+8,7 %/.test(o)&&/Con d = 20 km, 3 salidas \+9,1 %/.test(o)&&D.base.d120_3_salidas_pct===-17.3&&D.base.d120_4_salidas_pct===8.7&&D.base.d20_3_salidas_pct===9.1)}
 {let py=null;try{py=JSON.parse(execFileSync("python3",[path.join(__dirname,"frecuencia_lab.py"),"guion"],{encoding:"utf8"}))}catch(e){py={error:String(e.message||e).slice(0,200)}}
  ok("Python (cálculo independiente) da las mismas cifras del guion: 4 → 3, 2 → 3, 60 → 80 %, −25 %, 1.280 → 1.065 (−16,8 %), 4 juntas: 2 → 4 y 0 %; quiebre por km 42,5 km",
   py&&py.separadas&&py.separadas.salidas===4&&py.menos.salidas===3&&py.menos.visitas===3&&py.menos.ocup===0.8&&py.menos.costo_viaje_pct===-25&&py.menos.km===1065&&py.menos.km_pct.toFixed(1)==="-16.8"&&py.mismas.visitas===4&&py.mismas.costo_viaje_pct===0&&py.quiebre_km===42.5&&rk.quiebre.d===42.5,py)}}

/* ---------- 0b · paleta: la v6b de la fábrica (la del laboratorio 22), flechas blancas ---------- */
{const F=enc(D.paleta),pj=F?JSON.parse(fs.readFileSync(F,"utf8")):null,P=EC.PGPAL;
 ok("Paleta del laboratorio = paleta_R022_v6b.json de la fábrica (teal, ocre, pervinca, malva, terracota; relleno 85 %)",!!pj&&P.hex.join()===pj.hex.join()&&P.origen==="paleta_R022_v6b.json"&&P.opacidad_relleno===0.85,P.hex);
 ok("Flechas blancas #F2F4F8 con sombra (no amarillas)",P.flechas.hex==="#F2F4F8"&&pj.flechas.hex==="#F2F4F8"&&P.flechas.hex!==P.amarillo_texto,P.flechas)}

/* ---------- 2 · el motor contra el cálculo independiente en Python, en toda su rejilla ---------- */
const CMP=["salidas","visitas","carga","ocup","km","horas","costo","visPct","costoPct","kmPct"],BL=["cabe","freqOk","jornadaOk","ok"];
let PY=null;try{PY=JSON.parse(execFileSync("python3",[path.join(__dirname,"frecuencia_lab.py")],{encoding:"utf8",maxBuffer:64*1024*1024,timeout:600000}))}catch(e){PY={error:String(e.message||e).slice(0,200)}}
ok("La réplica en Python corre (solo biblioteca estándar)",PY&&Array.isArray(PY.casos),PY&&PY.error);
const JSPY={casos:0,malos:0,maxrel:0,quiebres:0,ej:[]};
if(PY&&Array.isArray(PY.casos)){const ks=Object.keys(PY.rejilla);let i=0;
 const rec=(k,acc)=>{if(k===ks.length){const o=Object.assign({},acc);if(o.n===null)delete o.n;const r=EC.frecuencia(o),p=PY.casos[i++];JSPY.casos++;
   const js=[r.N,r.n,r.nMin,r.fSep,r.S,r.score,r.quiebre.hay?r.quiebre.d:-1];for(const s of ["sep","men","mis"])js.push(...CMP.map(m=>r[s][m]),...BL.map(b=>r[s][b]?1:0));
   let mal=false;for(let j=0;j<js.length;j++){if(j===6){if((js[j]<0)!==(p[j]<0)||Math.abs(js[j]-p[j])>1e-6)mal=true;else if(js[j]>=0)JSPY.quiebres++;continue}const e=Math.abs(js[j]-p[j])/Math.max(1,Math.abs(p[j]));JSPY.maxrel=Math.max(JSPY.maxrel,e);if(e>1e-9)mal=true}
   if(mal){JSPY.malos++;if(JSPY.ej.length<3)JSPY.ej.push(o)}return}
  for(const v of PY.rejilla[ks[k]]){acc[ks[k]]=v;rec(k+1,acc)}};rec(0,{});
 ok(`JS contra Python: ${JSPY.casos} combinaciones (2–3 zonas × d × V × Q × f × l × e × F × jornada × tarifa × salidas): salidas, visitas, carga, ocupación, km, horas, costo, %, cabe/frecuencia/jornada, puntaje y mínimo iguales (error relativo máx. ${JSPY.maxrel.toExponential(1)}); ${JSPY.quiebres} puntos de quiebre iguales a la bisección de Python (±1e-6 km)`,
  JSPY.casos===PY.casos.length&&JSPY.casos>20000&&JSPY.malos===0,JSPY.ej)}
fs.writeFileSync(path.join(CAP,"js_vs_python.json"),JSON.stringify({casos:JSPY.casos,malos:JSPY.malos,maxrel:JSPY.maxrel,quiebres:JSPY.quiebres,rejilla:PY&&PY.rejilla},null,1));
/* el quiebre contra la desigualdad de la orden: juntar conviene ⇔ 2d·c + F > c·(reparto extra), con c = 1 (F en km equivalentes) */
{let n=0;const bad=[];for(const z of ["2","3"])for(let d=10;d<=400;d+=10)for(const l of [0,10,20,45,120])for(const e of [0,5,15,60,150])for(const F of [0,30,250])for(const V of [3,12,25]){const r=EC.frecuencia({z,d,l,e,F,V,tar:"km"});if(r.n>=r.S)continue;n++;
  const extra=(r.n*(r.N*r.l+(r.N-1)*r.e)-r.S*r.l)/(r.S-r.n),orden=2*r.d+r.F>extra+1e-9,motor=r.men.costo<r.sep.costo-1e-9;if(orden!==motor||(motor!==(r.d>r.quiebre.d+1e-9)&&Math.abs(r.d-r.quiebre.d)>1e-9))bad.push({z,d,l,e,F,V})}
 ok(`Punto de quiebre = la desigualdad de la orden «2d·c + F > c·(reparto extra)» en ${n} casos con tarifa por km (y conviene ⇔ d > d*)`,bad.length===0&&n>5000,bad.slice(0,3))}

(async()=>{const srv=await serve(8823);const b=await chromium.launch({args:["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
 const VIEW={viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2,locale:"es-CL"};const DESK={viewport:{width:1280,height:800},locale:"es-CL"};const U="http://127.0.0.1:8823/index.html";
 const HTML=fs.readFileSync(path.join(RAIZ,"index.html"),"utf8");const DEST=(HTML.match(/const DESTACADO="([a-z]+)";/)||[])[1];
 ok(`Bandera en el index.html de la rama (publicado): FPUB23=true, REELNUM frecuencia:23, PUBLICADO frecuencia:FPUB23 y DESTACADO="${DEST}"`,/const FPUB23=true;/.test(HTML)&&/poligonos:22,frecuencia:23[,}]/.test(HTML)&&/poligonos:PPUB,frecuencia:FPUB23[,}]/.test(HTML)&&(DEST==="frecuencia"||DEST==="navidad"));
 ok("Las cifras entraron al index.html desde src/datos_r023.json (sin el marcador del build)",!HTML.includes("@@DATOS_R023@@")&&HTML.includes(JSON.stringify(D.base))&&HTML.includes(JSON.stringify(D.fst2006.cita_dt)));
 const SOLO23=["fst2006","burns1985","encamino_r023"];
 /* 1 · sin publicar (forzando FPUB23=false y DESTACADO="poligonos", como estaba antes del OK) */
 {const ctx=await b.newContext(VIEW);await ctx.route("**/index.html*",async r=>{const x=await r.fetch();await r.fulfill({response:x,body:(await x.text()).replace("const FPUB23=true;","const FPUB23=false;").replace("const NPUB=true;","const NPUB=false;").replace(/const DESTACADO="(frecuencia|navidad)";/,'const DESTACADO="poligonos";')})});const p=await ctx.newPage();await env(p);const errs=vigila(p);
  await p.goto(U);await p.waitForTimeout(2500);const home=await p.evaluate(()=>document.body.innerText);
  await p.goto(U+"?reel=23");await p.waitForTimeout(2000);const h23=await p.evaluate(()=>location.hash);
  await p.evaluate(()=>{location.hash="biblioteca"});await p.waitForTimeout(900);
  const bib=await p.evaluate(ids=>ids.filter(id=>!!document.querySelector(`#v-biblioteca [data-book="${id}"]`)),SOLO23);
  ok("Sin publicar: no sale en la portada, ?reel=23 no lo abre y sus 3 fichas propias no salen en la biblioteca",!/Frecuencia contra costo/i.test(home)&&h23!=="#frecuencia"&&bib.length===0,{h23,bib});
  ok("Sin publicar: ninguna sección de la biblioteca es del reel 23 y la ficha de Daganzo no lo nombra en «La usamos en»",!(await p.evaluate(()=>ECAPP.dev.libSections().some(s=>s.labs.includes("frecuencia")))));
  await p.goto(U+"?caso=frecuencia");await p.waitForSelector("#play");await p.waitForTimeout(1200);
  ok("Sin publicar, el enlace directo ?caso=frecuencia abre el laboratorio",await p.evaluate(()=>location.hash)==="#frecuencia");
  await p.evaluate(()=>ECAPP.openSheet("frecuencia","reels"));await p.waitForTimeout(600);
  ok("Sin publicar: no aparece en «Cambiar de reel» y el título no dice «Reel #23»",!(await p.evaluate(()=>[...document.querySelectorAll("#sheet-body .mrow")].some(e=>/Frecuencia contra costo/.test(e.textContent))))&&!/Reel #23/.test(await p.textContent("#reels")));
  ok("Sin errores de página ni de consola (sin publicar)",errs.length===0,errs.slice(0,3));await ctx.close()}

 /* 2b · el motor del navegador = el de Node */
 const ctx=await b.newContext(VIEW);const p=await ctx.newPage();await env(p);const errs=vigila(p);
 await p.goto(U+"?caso=frecuencia");await p.waitForSelector("#play");await p.waitForTimeout(1500);
 {const R=await p.evaluate(()=>{const d=ECAPP.LAB.frecuencia.def,r=EC.frecuencia(d);return{def:d,S:r.S,n:r.n,men:[r.men.salidas,r.men.visitas,r.men.costoPct,r.men.km],q:r.quiebre.d}}),n=EC.frecuencia({});
  ok("Valores por defecto del laboratorio = el ejemplo (separadas, tarifa por viaje, 3 salidas juntas) y el navegador da lo mismo que Node",R.def.pol==="separadas"&&R.def.tar==="viaje"&&R.def.n===3&&R.def.d===150&&R.S===n.S&&R.n===n.n&&JSON.stringify(R.men)===JSON.stringify([n.men.salidas,n.men.visitas,n.men.costoPct,n.men.km])&&R.q===n.quiebre.d,R)}
 /* 3 · barrido: todas las combinaciones de los controles principales y una muestra grande de todos */
 const sw=await p.evaluate(()=>{const bad=[];let n=0,nt=0,nr=0;const L=ECAPP.LAB.frecuencia,G=L.game,RX=/NaN|undefined|Infinity|∞|−-|--|\[object|null/;
  const chk=(st,txt)=>{const r=EC.frecuencia(st);n++;const N=r.N,C=[r.sep,r.men,r.mis];
   if(r.d!==st.d&&st.d!=null)bad.push(["d",st]);
   if(!(r.fSep>=r.f&&r.fSep*r.Q>=r.V-1e-9&&(r.fSep===r.f||(r.fSep-1)*r.Q<r.V)))bad.push(["visitas separadas",st]);
   if(r.S!==N*r.fSep||r.sep.salidas!==r.S||r.mis.salidas!==r.S||r.men.salidas!==r.n)bad.push(["salidas",st]);
   if(!(r.nMin>=r.f&&N*r.V/r.nMin<=r.Q+1e-9&&(r.nMin===1||r.nMin-1<r.f||N*r.V/(r.nMin-1)>r.Q)))bad.push(["mínimo",st]);
   if(Math.abs(r.sep.costoIdx-100)>1e-9||Math.abs(r.mis.carga-r.sep.carga)>1e-9||r.mis.visitas!==r.S)bad.push(["mismas",st]);
   if(r.tar==="viaje"?Math.abs(r.men.costoPct-(r.n/r.S-1)*100)>1e-9:Math.abs(r.men.costo-(r.men.km+r.F*r.n))>1e-9)bad.push(["costo",st]);
   for(const c of C){const vz=Array.from({length:N},(_,z)=>c.plan.filter(p=>p.zonas.includes(z)).length);if(c.plan.length!==c.salidas||c.plan.some(p=>p.dia<0||p.dia>4)||vz.some(v=>Math.abs(v-c.visitas)>1e-9))bad.push(["plan",st,c.tipo]);
    if(!isFinite(c.km)||!isFinite(c.costo)||!isFinite(c.horas)||c.km<0)bad.push(["finito",st])}
   if(!(r.score>=0&&r.score<=100)||(r.score===100)!==(r.n===r.nMin&&r.men.ok&&r.refOk))bad.push(["puntaje",st,r.score]);
   if(txt){nt++;const t=JSON.stringify(G.metrics(st))+G.share(st)+G.aha(st)+G.ouch(st,"separadas",st.pol)+JSON.stringify(G.score(st))+JSON.stringify(L.story(r,st))+L.math.map(x=>x.f(st)+x.s(st)).join("")+JSON.stringify(L.aha.t(st))+L.refLine(r)+L.extraSheet.html(st)+G.sliders[0].fmt(st.d||150,st);if(RX.test(t.replace(/<[^>]*>/g," ")))bad.push(["texto",st,(t.match(RX)||[])[0]])}};
  for(const lg of ["es","en"]){document.getElementById("lang-"+lg).click();
   for(const z of ["2","3"])for(let d=10;d<=400;d+=10)for(let V=1;V<=40;V++)for(const tar of ["viaje","km"])for(const pol of ["separadas","menos","mismas"]){const st={z,d,V,tar,pol,Q:10,f:2,l:20,e:15,F:0,H:9};st.n=EC.frecuencia(st).nMin;
    chk(st,lg==="es"?(d%30===0&&V%3===0):(d%90===0&&V%7===0))}
   /* muestra de todos los controles (semilla fija) */
   const rnd=EC.rngFrom(23),pick=a=>a[Math.floor(rnd()*a.length)],rg=(a,b,s)=>a+s*Math.floor(rnd()*(Math.round((b-a)/s)+1));
   for(let k=0;k<(lg==="es"?25000:6000);k++){nr++;const st={z:pick(["2","3"]),d:rg(10,400,10),V:rg(1,40,1),Q:rg(4,34,1),f:rg(1,5,1),l:rg(0,120,5),e:rg(0,150,5),F:rg(0,600,10),H:rg(4,12,0.5),tar:pick(["viaje","km"]),n:rg(1,20,1),pol:pick(["separadas","menos","mismas"])};chk(st,k%40===0)}}
  document.getElementById("lang-es").click();return{n,nt,nr,nb:bad.length,bad:bad.slice(0,6)}});
 ok(`Barrido: ${sw.n} configuraciones (todas las de zonas × distancia 10–400 × volumen 1–40 × tarifa × esquema, más ${sw.nr} al azar sobre todos los controles, en ES y EN): visitas separadas = máx(f, ⌈V/Q⌉), salidas, mínimo de salidas juntas (con una menos ya no cabe o no cumple), mismas salidas, costo, calendario (cada zona con sus visitas, lun–vie), números finitos y puntaje 0–100; ${sw.nt} juegos de textos (resultado, compartir, ¡Ajá!, puntaje, relato, «Por qué pasa», punto de quiebre) sin NaN/undefined`,sw.nb===0&&sw.n>60000,sw.bad);
 /* 4 · entradas inválidas */
 await p.goto(U+"?caso=frecuencia&zonas=7&distancia=-5&volumen=abc&capacidad=999&frecuencia=0&local=-3&enlace=1e9&fijo=x&jornada=99&tarifa=gratis&salidas=0&regla=otra");await p.waitForSelector("#play");await p.waitForTimeout(1200);
 {const st=await p.evaluate(()=>{const r=EC.frecuencia(ECAPP.STATE.frecuencia);return{N:r.N,d:r.d,V:r.V,Q:r.Q,f:r.f,l:r.l,e:r.e,F:r.F,H:r.H,tar:r.tar,n:r.n,pol:r.pol,t:document.body.innerText}});
  ok("Entradas inválidas por la URL (7 zonas, −5 km, volumen «abc», capacidad 999, frecuencia 0, reparto −3, enlace 1e9, fijo «x», jornada 99, tarifa «gratis», 0 salidas, regla «otra»): 2 zonas, 10 km, 12, 34, 1, 0, 150, 0, 12 h, por viaje, 1 salida, separadas y sin NaN",
   st.N===2&&st.d===10&&st.V===12&&st.Q===34&&st.f===1&&st.l===0&&st.e===150&&st.F===0&&st.H===12&&st.tar==="viaje"&&st.n===1&&st.pol==="separadas"&&!/NaN|undefined|Infinity/.test(st.t),Object.assign({},st,{t:undefined}))}
 {const v=await p.evaluate(()=>[{d:NaN,V:"x",Q:null,f:Infinity,pol:7,tar:{}},{z:3,d:-1e9,V:1e9,Q:-4,f:-2,l:-1,e:-1,F:-1,H:-1,n:-1},{z:"3",d:"120",V:"12",Q:"10",f:"2",tar:"km",pol:"menos",n:"4"},{d:Infinity,V:-Infinity,n:Infinity},{},{d:true,V:false}].map(o=>{const r=EC.frecuencia(o);
   return{N:r.N,d:r.d,V:r.V,Q:r.Q,f:r.f,n:r.n,tar:r.tar,pol:r.pol,fin:[r.sep.costo,r.men.costo,r.mis.costo,r.men.km,r.score,r.quiebre.hay?r.quiebre.d:0].every(isFinite)}}));
  ok("Entradas inválidas directo al motor (NaN, texto, null, infinitos, negativos, booleanos, vacío): valores acotados o por defecto, números finitos; «120», «12», «4» como texto se leen bien; vacío = el ejemplo",
   v.every(x=>x.fin&&x.d>=10&&x.d<=400&&x.V>=1&&x.V<=40&&x.Q>=4&&x.Q<=34&&x.f>=1&&x.f<=5&&x.n>=1&&x.n<=20&&["viaje","km"].includes(x.tar)&&["separadas","menos","mismas"].includes(x.pol))
   &&v[1].N===3&&v[1].d===10&&v[1].V===40&&v[1].Q===4&&v[2].N===3&&v[2].d===120&&v[2].n===4&&v[2].tar==="km"&&v[4].d===150&&v[4].V===12&&v[5].d===150&&v[5].V===12,v)}

 /* 5 · el teléfono (390 px) */
 const geom=async pg=>pg.evaluate(()=>{const st=document.getElementById("stage").getBoundingClientRect(),pn=document.getElementById("panel").getBoundingClientRect(),P=ECAPP.S.puntos(),sc=([x,y])=>[st.left+(x+1)/2*st.width,st.top+(1-y)/2*st.height];
  const cal=[...document.querySelectorAll(".labels .lbl.frc")].map(e=>e.getBoundingClientRect()),lb=[...document.querySelectorAll(".labels .lbl:not(.frc)")].map(e=>e.getBoundingClientRect());
  const cruza=(a,c)=>a.left<c.right-1&&c.left<a.right-1&&a.top<c.bottom-1&&c.top<a.bottom-1;
  return{vw:innerWidth,vh:innerHeight,st:{t:st.top,b:st.bottom,l:st.left,r:st.right,w:st.width,h:st.height},pn:{t:pn.top,l:pn.left},rot:P.rot,bodega:sc(P.bodega),zonas:P.zonas.map(sc),
   cal:cal.map(r=>({l:r.left,r:r.right,t:r.top,b:r.bottom})),calCruces:cal.some((a,i)=>cal.some((c,j)=>j>i&&cruza(a,c))),fuera:[...cal,...lb].filter(r=>r.left<-1||r.right>innerWidth+1).length,ancho:document.documentElement.scrollWidth}});
 const corre=async(pg,q,pol,pref,tap)=>{await pg.evaluate(o=>ECAPP.set("frecuencia",o),Object.assign({pol},q||{}));await pg.waitForTimeout(400);
  const antes=await geom(pg);await (tap?pg.tap("#play"):pg.click("#play"));await pg.waitForTimeout(1050);
  const medio=await pg.evaluate(()=>({flechas:ECAPP.S.colores(),cap:document.querySelector(".caption")?document.querySelector(".caption").innerText:""}));
  if(pref)await pg.screenshot({path:path.join(CAP,`${pref}_2_corriendo.png`)});
  await pg.waitForFunction(()=>ECAPP.mode==="done",null,{timeout:90000});await pg.waitForTimeout(1300);
  const fin=await pg.evaluate(()=>({rv:document.getElementById("rv").textContent.replace(/\u00a0/g," "),u:document.querySelector("#panel .rbig span").textContent,rl:document.querySelector("#panel .rl").innerText.replace(/\u00a0/g," "),
   th:[...document.querySelectorAll("#panel .frtab thead th")].map(e=>e.textContent),cur:[...document.querySelectorAll("#panel .frtab thead th.cur")].map(e=>e.textContent),filas:document.querySelectorAll("#panel .frtab tbody tr").length,
   cal:[...document.querySelectorAll(".labels .lbl.frc")].map(e=>e.querySelectorAll(".frtk:not(.vac)").length),semana:ECAPP.S.semana(),cap:(ECAPP.S.cap||"").replace(/<[^>]+>/g,""),r:EC.frecuencia(ECAPP.STATE.frecuencia)}));
  fin.g=await geom(pg);if(pref){await pg.screenshot({path:path.join(CAP,`${pref}_3_resultado.png`)});
   /* en el teléfono la página se desliza dentro del laboratorio: la segunda captura muestra el panel completo (la tabla de los 3 esquemas) */
   if(tap){await pg.evaluate(()=>{const a=document.getElementById("app");a.scrollTop=document.getElementById("panel").offsetTop-8});await pg.waitForTimeout(400);await pg.screenshot({path:path.join(CAP,`${pref}_4_panel.png`)});await pg.evaluate(()=>{document.getElementById("app").scrollTop=0});await pg.waitForTimeout(200)}}return{antes,medio,fin}};
 await p.goto(U+"?caso=frecuencia");await p.waitForSelector("#play");await p.waitForTimeout(2400);
 await p.screenshot({path:path.join(CAP,"frecuencia_390_1_antes.png")});
 {const pan=await p.evaluate(()=>document.getElementById("panel").innerText),G=await geom(p);
  ok("Teléfono, antes de ▶: el panel trae la situación («Dos zonas vecinas a 150 km de la bodega (ejemplo) · 12 pallets por semana cada una · camión de 10 pallets · mínimo 2 visitas por semana · tarifa por viaje») y los 3 botones",
   pan.includes("Dos zonas vecinas a 150 km de la bodega (ejemplo) · 12 pallets por semana cada una · camión de 10 pallets · mínimo 2 visitas por semana · tarifa por viaje")&&/Separadas \(hoy\)/.test(pan)&&/Juntas, menos salidas/.test(pan)&&/Juntas, mismas salidas/.test(pan),pan.slice(0,260));
  ok(`Teléfono, antes de ▶: la escena usa todo el ancho (${G.st.w} px) y ${(G.st.h/G.vh*100).toFixed(0)} % del alto; el panel va debajo y no la tapa; el diorama está girado (la carretera sube: bodega abajo, zonas arriba)`,G.st.w>=G.vw-1&&G.st.h>=0.55*G.vh&&G.pn.t>=G.st.b-0.5&&G.rot&&G.bodega[1]>Math.max(...G.zonas.map(z=>z[1])),{st:G.st,pn:G.pn,bodega:G.bodega,zonas:G.zonas});
  ok("Teléfono, antes de ▶: el calendario (LUN…VIE) va dentro de la escena, en una fila, sin cruzarse ni salirse de la pantalla; la bodega y las zonas, dentro",G.cal.length===5&&!G.calCruces&&G.cal.every(c=>c.t>=G.st.t-1&&c.b<=G.st.b+1)&&G.fuera===0&&[G.bodega,...G.zonas].every(([x,y])=>x>0&&x<G.vw&&y>G.st.t&&y<G.st.b),G.cal)}
 const X={};
 X.sep=await corre(p,null,"separadas","frecuencia_390_separadas",true);
 X.men=await corre(p,null,"menos","frecuencia_390_menos",true);
 X.mis=await corre(p,null,"mismas","frecuencia_390_mismas",true);
 {const s=X.sep.fin,m=X.men.fin,q=X.mis.fin;
  ok(`Separadas (hoy): número grande «${s.rv}» = 4 salidas por semana; «Camiones al 60 %: 6 de 10 pallets»; el calendario de la escena = el del motor (A lun y jue, B mar y vie) y se llena con 4 camiones`,s.rv==="4"&&/salidas por semana, hoy/.test(s.u)&&/Camiones al 60 %: 6 de 10 pallets/.test(s.rl)&&JSON.stringify(s.semana)==="[[[0]],[[1]],[],[[0]],[[1]]]"&&s.cal.join()==="1,1,0,1,1",[s.rv,s.semana,s.cal]);
  ok(`Juntas, menos salidas: número grande «${m.rv} visitas por zona» y «y −25 % de costo · cada zona 2 → 3 visitas · 4 salidas → 3» (guion líneas 3–4); calendario lun, mié y vie con un camión a A y B`,m.rv==="+50 %"&&/^visitas por zona/.test(m.u)&&/y −25 % de costo · cada zona 2 → 3 visitas · 4 salidas → 3/.test(m.rl)&&JSON.stringify(m.semana)==="[[[0,1]],[],[[0,1]],[],[[0,1]]]"&&m.cal.join()==="1,0,1,0,1",[m.rv,m.rl.slice(0,90)]);
  ok(`Juntas, mismas salidas: número grande «${q.rv}» y «y el mismo costo · cada zona 2 → 4 visitas · 4 salidas → 4» (guion línea 5)`,q.rv==="+100 %"&&/y el mismo costo · cada zona 2 → 4 visitas · 4 salidas → 4/.test(q.rl),[q.rv,q.rl.slice(0,90)]);
  const T3=m.th.slice(1).join("|");ok(`Los 3 esquemas lado a lado en una tabla de 6 filas (salidas, visitas por zona, km, costo, camión lleno, manejo), con la columna elegida marcada: ${T3}`,m.th.length===4&&/Separadas/.test(m.th[1])&&/Juntas, menos/.test(m.th[2])&&/Juntas, mismas/.test(m.th[3])&&m.filas===6&&/Juntas, menos/.test(m.cur[0]||"")&&/Separadas/.test(s.cur[0]||"")&&/Juntas, mismas/.test(q.cur[0]||""),m.th);
  ok("La tabla trae las cifras del ejemplo: 4/3/4 salidas, 2/3/4 visitas (+50 %, +100 %), 1.280/1.065/1.420 km, costo 100/75/100, camión 60/80/60 %",["4","3","4","2","+50 %","+100 %","1.280","1.065","1.420","75","−25 %","60 %","80 %"].every(x=>m.rl.replace(/\u00a0/g," ").includes(x)),m.rl.slice(0,400));
  ok("Bajo la tabla, el punto de quiebre y el rótulo: «Por km, conviene juntar desde 42,5 km de la bodega» · «ejemplo ilustrativo · tu caso depende de tu tarifa»",/conviene juntar desde 42,5 km de la bodega/.test(m.rl)&&/ejemplo ilustrativo · tu caso depende de tu tarifa/.test(m.rl),m.rl.slice(-260));
  const fl=X.men.medio.flechas;ok(`Escena: flechas blancas ${fl.flecha} con sombra ${fl.sombra}; zona A ${fl.zonas[0]} y B ${fl.zonas[1]} (teal y pervinca de la paleta v6b, como el reel); el camión que atiende a las dos, malva ${fl.junto}`,fl.flecha==="#F2F4F8"&&fl.sombra==="#05060C"&&fl.zonas[0]===EC.PGPAL.hex[0]&&fl.zonas[1]===EC.PGPAL.hex[2]&&fl.junto===EC.PGPAL.hex[3],fl);
  ok(`Escena, mientras corre: el subtítulo dice el día, a qué zonas va y la carga («${X.men.medio.cap}» · «${X.sep.medio.cap}»); al terminar, el resultado queda en el panel`,/^Lunes: 1 camión a A y B · 8\/10 pallets \(80 %\)/.test(X.men.medio.cap)&&/^Lunes: 1 camión a la zona A · 6\/10 pallets \(60 %\)/.test(X.sep.medio.cap)&&/^Lunes: 1 camión a A y B · 6\/10 pallets \(60 %\)/.test(X.mis.medio.cap),[X.men.medio.cap,X.sep.medio.cap,X.mis.medio.cap]);
  ok("Teléfono: en los 3 esquemas el panel queda debajo de la escena, sin desborde horizontal, y el calendario no se cruza ni se sale",[X.sep,X.men,X.mis].every(x=>x.fin.g.pn.t>=x.fin.g.st.b-0.5&&x.fin.g.ancho<=x.fin.g.vw&&!x.fin.g.calCruces&&x.fin.g.fuera===0),[X.men.fin.g.pn.t,X.men.fin.g.st.b,X.men.fin.g.ancho])}
 /* el desafío: ¿cuántas salidas juntas bastan? */
 {const sc=await p.evaluate(()=>[2,3,4,6].map(n=>{const st=Object.assign({},ECAPP.STATE.frecuencia,{n,pol:"menos"}),s=ECAPP.LAB.frecuencia.game.score(st),m=ECAPP.LAB.frecuencia.game.metrics(st)[0];return{n,score:Math.round(s.score),you:s.you,v:m.v,u:m.u,l:m.l.replace(/<[^>]+>/g,"")}}));
  ok(`Desafío: con 2 salidas juntas no cabe (12 de 10 pallets) → puntaje 0 y el número grande en rojo «2 · salidas juntas: no sirven»; con 3 (el mínimo) 100; con 4, 75; con 6, 50`,sc[0].score===0&&sc[0].v==="2"&&/no sirven/.test(sc[0].u)&&/no cabe en el camión \(12 de 10 pallets\)/.test(sc[0].l)&&sc[1].score===100&&sc[2].score===75&&sc[3].score===50,sc.map(x=>[x.n,x.score,x.v]));
  await p.evaluate(()=>ECAPP.set("frecuencia",{pol:"menos",n:2}));await p.waitForTimeout(400);await p.tap("#play");await p.waitForTimeout(1050);const capNo=(await p.evaluate(()=>ECAPP.S.cap||"")).replace(/<[^>]+>/g,"").replace(/\u00a0/g," ");await p.waitForFunction(()=>ECAPP.mode==="done",null,{timeout:90000});await p.waitForTimeout(1200);
  await p.evaluate(()=>{document.getElementById("app").scrollTop=document.getElementById("panel").offsetTop-8});await p.waitForTimeout(400);await p.screenshot({path:path.join(CAP,"frecuencia_390_reto_no_cabe.png")});await p.evaluate(()=>{document.getElementById("app").scrollTop=0});
  const t=await p.evaluate(()=>({rv:document.getElementById("rv").textContent,mal:[...document.querySelectorAll("#panel .frtab td.bad")].length,mal_txt:document.querySelector("#panel .frmal")?document.querySelector("#panel .frmal").innerText:""}));
  {const rq=await p.evaluate(()=>{const r=EC.frecuencia(ECAPP.STATE.frecuencia);return{nq:r.nq,d:r.quiebre.d,rl:document.querySelector("#panel .rl").innerText.replace(/\u00a0/g," ")}});
   ok("Con 2 salidas que no caben, el punto de quiebre no usa ese plan: usa el mínimo que cabe (3 salidas) y lo dice: «conviene juntar desde 42,5 km … (con 3 salidas juntas, el mínimo que cabe)»",rq.nq===3&&rq.d===42.5&&/conviene juntar desde 42,5 km de la bodega \(con 3 salidas juntas, el mínimo que cabe\)/.test(rq.rl),rq)}
  ok(`En pantalla, con 2 salidas juntas: «2», la celda del camión en rojo, «✕ Juntas, menos salidas: no cabe en el camión (12 de 10 pallets)» y la escena muestra la carga «${capNo}»`,t.rv==="2"&&t.mal>=1&&/✕ Juntas, menos salidas: no cabe en el camión \(12 de 10 pallets\)/.test(t.mal_txt)&&/12\/10 pallets \(120 %\)/.test(capNo),Object.assign(t,{capNo}));
  await p.evaluate(()=>ECAPP.set("frecuencia",{V:13}));await p.waitForTimeout(300);
  ok("Al cambiar el volumen, tus salidas juntas vuelven al mínimo (13 pallets: ⌈26/10⌉ = 3)",await p.evaluate(()=>ECAPP.STATE.frecuencia.n)===3)}
 /* las objeciones del guion (línea 7), con los chips */
 {await p.evaluate(()=>ECAPP.set("frecuencia",{z:"2",d:20,V:12,Q:10,f:2,l:20,e:15,F:0,H:9,tar:"km",pol:"menos",n:3}));await p.waitForTimeout(300);await p.tap("#play");await p.waitForFunction(()=>ECAPP.mode==="done",null,{timeout:90000});await p.waitForTimeout(1200);
  await p.screenshot({path:path.join(CAP,"frecuencia_390_zona_cerca_km.png")});await p.evaluate(()=>{document.getElementById("app").scrollTop=document.getElementById("panel").offsetTop-8});await p.waitForTimeout(400);await p.screenshot({path:path.join(CAP,"frecuencia_390_zona_cerca_km_panel.png")});await p.evaluate(()=>{document.getElementById("app").scrollTop=0});
  const c=await p.evaluate(()=>({rv:document.getElementById("rv").textContent.replace(/\u00a0/g," "),rl:document.querySelector("#panel .rl").innerText.replace(/\u00a0/g," ")}));
  ok("Zona cerca (20 km, tarifa por km): juntar da +50 % visitas pero «+18,8 % de costo» y «Punto de quiebre (tarifa por km): conviene juntar desde 42,5 km … tú: 20 km, no conviene»",c.rv==="+50 %"&&/\+18,8 % de costo/.test(c.rl)&&/Punto de quiebre \(tarifa por km\): conviene juntar desde 42,5 km de la bodega · tú: 20 km, no conviene/.test(c.rl),c.rl.slice(0,300));
  await p.evaluate(()=>ECAPP.set("frecuencia",{d:150,tar:"viaje",V:20,pol:"menos"}));await p.waitForTimeout(300);await p.tap("#play");await p.waitForFunction(()=>ECAPP.mode==="done",null,{timeout:90000});await p.waitForTimeout(1200);
  await p.screenshot({path:path.join(CAP,"frecuencia_390_camion_lleno.png")});await p.evaluate(()=>{document.getElementById("app").scrollTop=document.getElementById("panel").offsetTop-8});await p.waitForTimeout(400);await p.screenshot({path:path.join(CAP,"frecuencia_390_camion_lleno_panel.png")});await p.evaluate(()=>{document.getElementById("app").scrollTop=0});
  const l=await p.evaluate(()=>({rv:document.getElementById("rv").textContent.replace(/\u00a0/g," "),rl:document.querySelector("#panel .rl").innerText.replace(/\u00a0/g," "),n:ECAPP.STATE.frecuencia.n}));
  ok("Camión lleno (20 pallets por zona): «No hay menos salidas: el camión ya va lleno» · el mismo costo; juntas solo dan más visitas",l.n===4&&/No hay menos salidas: el camión ya va lleno/.test(l.rl)&&/el mismo costo/.test(l.rl),l.rl.slice(0,200))}
 /* 3 zonas */
 {await p.evaluate(()=>ECAPP.set("frecuencia",{z:"3",V:12,d:150,tar:"viaje",pol:"menos"}));await p.waitForTimeout(300);await p.tap("#play");await p.waitForFunction(()=>ECAPP.mode==="done",null,{timeout:90000});await p.waitForTimeout(1200);
  await p.screenshot({path:path.join(CAP,"frecuencia_390_tres_zonas.png")});await p.evaluate(()=>{document.getElementById("app").scrollTop=document.getElementById("panel").offsetTop-8});await p.waitForTimeout(400);await p.screenshot({path:path.join(CAP,"frecuencia_390_tres_zonas_panel.png")});await p.evaluate(()=>{document.getElementById("app").scrollTop=0});
  const t=await p.evaluate(()=>{const r=EC.frecuencia(ECAPP.STATE.frecuencia);return{rv:document.getElementById("rv").textContent.replace(/\u00a0/g," "),S:r.S,n:r.n,v:r.men.visitas,c:r.men.costoPct,sem:ECAPP.S.semana(),g:null}});const G=await geom(p);
  ok(`3 zonas: 6 → ${t.n} salidas juntas (⌈36/10⌉ = 4), cada zona 2 → 4 visitas («${t.rv}»), −33,3 % por viaje; las 3 zonas dentro de la escena y el calendario sin cruces`,t.S===6&&t.n===4&&t.v===4&&t.rv==="+100 %"&&Math.abs(t.c+100/3)<1e-9&&G.zonas.length===3&&G.zonas.every(([x,y])=>x>0&&x<G.vw&&y>G.st.t&&y<G.st.b)&&!G.calCruces&&G.fuera===0,{t,zonas:G.zonas});
  await p.evaluate(()=>ECAPP.set("frecuencia",{z:"2"}))}
 /* «Por qué pasa»: 5 pasos numerados, en el orden de la orden */
 await p.evaluate(()=>ECAPP.set("frecuencia",{z:"2",d:150,V:12,Q:10,f:2,l:20,e:15,F:0,H:9,tar:"viaje",pol:"menos",n:3}));await p.waitForTimeout(400);
 await p.evaluate(()=>ECAPP.openSheet("frecuencia","ciencia"));await p.waitForTimeout(900);
 {const t=await p.evaluate(()=>document.getElementById("sheet-body").innerText.replace(/\u00a0/g," "));
  const pasos=["1 · El costo de la semana: troncal + local (Daganzo)","2 · De 5 a 3 viajes (Francis, Smilowitz y Tzur)","3 · Las dos opciones: ahorrar o dar más servicio","4 · Cuándo no conviene: zona cerca, camión lleno, jornada","5 · Ejemplo ilustrativo"];
  ok("«Por qué pasa» en 5 pasos numerados: costo = salidas × (2d + reparto local) con Daganzo; 5 → 3 de Francis, Smilowitz y Tzur; las dos opciones; cuándo no conviene; la nota «ejemplo ilustrativo; tu caso depende de tu tarifa»",pasos.every(x=>t.includes(x))&&pasos.map(x=>t.indexOf(x)).every((v,i,a)=>!i||v>a[i-1]),pasos.filter(x=>!t.includes(x)));
  ok("Paso 1 con tus números: «Separadas: 4 × (2 · 150 + 20) = 1.280 km · juntas: 3 × (2 · 150 + 20 + 20 + 15) = 1.065 km → −16,8 % km» y «Con tarifa por viaje: 3/4 = −25 % de costo»",/Separadas: 4 × \(2 · 150 \+ 20\) = 1\.280 km · juntas: 3 × \(2 · 150 \+ 20 \+ 20 \+ 15\) = 1\.065 km → −16,8 % km/.test(t)&&/Con tarifa por viaje:\s*3\s*4\s*=\s*−25 % de costo/.test(t),t.slice(t.indexOf("1 ·"),t.indexOf("1 ·")+300));
  ok("Paso 2: «5 → 3 viajes al sincronizar lunes, miércoles y viernes» y la cita del documento de trabajo; con tus números 4 → 3 salidas (lun, mié y vie)",/5 → 3 viajes al sincronizar lunes, miércoles y viernes/.test(t)&&t.includes("It may be beneficial to raise the visit frequency of one customer such that both customers are visited together")&&/4 → 3 salidas; cada zona 2 → 3 visitas \(lun, mié y vie\)/.test(t));
  ok("Paso 4: el quiebre «conviene juntar desde 42,5 km», el camión lleno con Burns y otros 1985, la jornada (6,1 h de 9) y los ejemplos de la base aparte (−17,3 %, +8,7 %, +9,1 %)",/conviene juntar desde 42,5 km/.test(t)&&/Burns y otros 1985/.test(t)&&/6,1 h de manejo/.test(t)&&/del tope de 9 h/.test(t)&&/Referencia de la base, con su propio modelo de reparto local \(no el del laboratorio\): d = 120 km → 3 salidas −17,3 % y 4 salidas \+8,7 %; d = 20 km → 3 salidas \+9,1 %/.test(t));
  ok("Paso 5 y «Cuándo NO aplica»: «Ejemplo ilustrativo; tu caso depende de tu tarifa», sin cifras de la lista «No decir» (X % de las empresas, −14 %, 7,68 %, 5,3 %, 2,5 %, 26 %)",/Ejemplo ilustrativo; tu caso depende de tu tarifa/.test(t)&&/Es un ejemplo ilustrativo: tu caso depende de tu tarifa/.test(t)&&!/% de las empresas|−14 %|7,68|5,3 %|2,5 %|\b26 %/.test(t));
  await p.screenshot({path:path.join(CAP,"frecuencia_390_por_que_pasa.png")});
  await p.evaluate(()=>{const s=document.getElementById("sheet-body")||document.getElementById("sheet");s.scrollTop=s.scrollHeight*0.4});await p.waitForTimeout(300);await p.screenshot({path:path.join(CAP,"frecuencia_390_por_que_pasa_2.png")});
  ok("Sin desborde horizontal a 390 px con «Por qué pasa» abierto",await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await p.evaluate(()=>ECAPP.closeSheet());await p.waitForTimeout(300)}
 /* el punto de quiebre (hoja aparte), con tarifa por km */
 await p.evaluate(()=>ECAPP.set("frecuencia",{tar:"km"}));await p.waitForTimeout(300);await p.evaluate(()=>ECAPP.openSheet("frecuencia","quiebre"));await p.waitForTimeout(900);
 {const t=await p.evaluate(()=>({txt:document.getElementById("sheet-body").innerText.replace(/\u00a0/g," "),svg:!!document.querySelector("#sheet-body svg.frcurva"),paths:document.querySelectorAll("#sheet-body svg.frcurva path").length,w:document.documentElement.scrollWidth}));
  await p.screenshot({path:path.join(CAP,"frecuencia_390_punto_de_quiebre.png")});
  ok("Hoja «Punto de quiebre»: la curva (juntas ÷ hoy, de 10 a 400 km) con la línea de 100, la marca «quiebre 42,5 km» y «tú: 150 km · 83»",t.svg&&t.paths===2&&/quiebre 42,5 km/.test(t.txt)&&/tú: 150 km · 83/.test(t.txt)&&/Punto de quiebre \(tarifa por km\): conviene juntar desde 42,5 km de la bodega · tú: 150 km, conviene/.test(t.txt)&&t.w<=390,t.txt.slice(0,300));
  await p.evaluate(()=>ECAPP.closeSheet());await p.waitForTimeout(300);
  const fm=await p.evaluate(()=>{const c=ECAPP.LAB.frecuencia.game.sliders[0];return[c.fmt(150,ECAPP.STATE.frecuencia),c.fmt(20,ECAPP.STATE.frecuencia)]});
  ok(`El deslizador de la distancia marca el quiebre: «${fm[0]}»`,fm.every(x=>/quiebre por km: 42,5 km/.test(x)),fm)}
 /* inglés */
 await p.evaluate(()=>ECAPP.set("frecuencia",{tar:"viaje",pol:"menos"}));await p.evaluate(()=>document.getElementById("lang-en").click());await p.waitForTimeout(500);
 {const m=await p.evaluate(()=>ECAPP.metrics("frecuencia")[0]);
  ok("En inglés: «+50 % visits per zone» y «and −25 % cost · each zone 2 → 3 visits · 4 → 3 trips», con «illustrative example · your case depends on your rate»",sin(m.v)==="+50 %"&&m.u==="visits per zone"&&/and −25 % cost · each zone 2 → 3 visits · 4 → 3 trips/.test(sin(m.l))&&/illustrative example · your case depends on your rate/.test(sin(m.l)),sin(m.l).slice(0,140))}
 await p.evaluate(()=>document.getElementById("lang-es").click());await p.waitForTimeout(300);
 /* 6 · enlaces */
 {await p.evaluate(()=>ECAPP.set("frecuencia",{z:"3",d:220,V:9,Q:12,f:3,l:35,e:25,F:40,H:10.5,tar:"km",pol:"mismas",n:5}));const u=await p.evaluate(()=>ECAPP.shareURL("frecuencia"));
  await p.goto(u.replace(/^https?:\/\/[^/]+\/[^?]*/,U));await p.waitForSelector("#play");await p.waitForTimeout(1200);const st=await p.evaluate(()=>ECAPP.STATE.frecuencia);
  ok("Enlace para compartir: 3 zonas, 220 km, 9 pallets, camión de 12, frecuencia 3, 35 / 25 km, F 40, 10,5 h, por km, mismas salidas y 5 salidas juntas → al abrirlo vuelve el mismo estado (con sus 5 salidas)",/caso=frecuencia/.test(u)&&st.z==="3"&&st.d===220&&st.V===9&&st.Q===12&&st.f===3&&st.l===35&&st.e===25&&st.F===40&&st.H===10.5&&st.tar==="km"&&st.pol==="mismas"&&st.n===5,[u,st]);
  await p.evaluate(()=>ECAPP.set("frecuencia",{V:10}));ok("Después, al cambiar el volumen, las salidas juntas vuelven al mínimo",await p.evaluate(()=>{const s=ECAPP.STATE.frecuencia;return s.n===EC.frecuencia(Object.assign({},s,{n:null})).nMin}))}
 {const src=await p.evaluate(()=>ECAPP.SOURCES.filter(s=>s.labs.includes("frecuencia")).map(s=>({id:s.id,url:s.url})));
  ok("Enlaces de las fuentes: 4 fichas (Francis, Smilowitz y Tzur; Daganzo; Burns y otros; En Camino), con URL http(s); Francis y otros a 10.1287/trsc.1050.0140 y Burns a 10.1287/opre.33.3.469",src.length===4&&src.every(s=>{try{return /^https?:$/.test(new URL(s.url).protocol)}catch(e){return false}})&&src.find(s=>s.id==="fst2006").url==="https://doi.org/10.1287/trsc.1050.0140"&&src.find(s=>s.id==="burns1985").url==="https://doi.org/10.1287/opre.33.3.469",src)}
 /* textos: sin empresas chilenas, español neutro */
 const marcas=await p.evaluate(()=>{const L=ECAPP.LAB.frecuencia,G=L.game,st=ECAPP.STATE.frecuencia,B=ECAPP.dev.BIB;const SRC=ECAPP.SOURCES.filter(x=>x.labs.includes("frecuencia"));return JSON.stringify([L.lede,L.aha.h,L.notApply,L.q,L.short,L.kicker,L.reto.intro,L.reto.cost,G.chips,G.cta,G.sliders.map(x=>[x.es,x.en]),G.ajustes.map(x=>[x.es,x.en]),SRC.map(x=>[x.idea,x.ti,x.ve,x.sp,x.spEn,x.au]),SRC.map(x=>B[x.id])])+JSON.stringify(L.aha.t(st))+L.math.map(m=>m.p()+m.s(st)).join("")+G.aha(st)+G.share(st)+JSON.stringify(G.metrics(st))+L.extraSheet.html(st)});
 const CL=/chilexpress|correos de chile|starken|blue ?express|falabella|ripley|cencosud|sodimac|\blider\b|paris\.cl|mercado ?libre|copec|\bruck\b|\bchile\b|chilen/i;
 ok("Sin empresas chilenas en el laboratorio, sus fuentes ni sus fichas",!CL.test(marcas),(marcas.match(CL)||[])[0]);
 const VOS=/(?<![a-záéíóúñ])(probá|mirá|tenés|podés|querés|sabés|cambiá|elegí|sumá|pasá|apostá|adiviná|compará|fijate|vos)(?![a-záéíóúñ])/i;
 ok("Español neutro: sin voseo",!VOS.test(marcas.replace(/"en":"[^"]*"|en:"[^"]*"/g,"")),(marcas.match(VOS)||[])[0]);
 {const mm=marcas.replace(/\u00a0/g," "),NO=/% de las empresas|−14 %|7,68|(?<![\d,])5,3 %|(?<![\d,])2,5 %|(?<![\d,])26 %/;ok("Sin cifras de la lista «No decir» en todo el laboratorio (X % de las empresas, −14 %, 7,68 %, 5,3 %, 2,5 %, 26 %)",!NO.test(mm),(()=>{const i=mm.search(NO);return i<0?null:mm.slice(Math.max(0,i-80),i+20)})())}
 ok("Sin errores de página ni de consola en el teléfono",errs.length===0,errs.slice(0,3));await ctx.close();

 /* 5b · escritorio 1280 px */
 {const cx=await b.newContext(DESK);const q=await cx.newPage();await env(q);const er=vigila(q);
  await q.goto(U+"?caso=frecuencia");await q.waitForSelector("#play");await q.waitForTimeout(2400);await q.screenshot({path:path.join(CAP,"frecuencia_1280_1_antes.png")});
  const x=await corre(q,null,"menos","frecuencia_1280_menos",false);const G=x.fin.g;
  const tapa=await q.evaluate(()=>{const P=document.getElementById("panel").getBoundingClientRect(),L=[...document.querySelectorAll(".labels .lbl")].map(e=>e.getBoundingClientRect());return{tapados:L.filter(a=>a.left<P.right&&P.left<a.right&&a.top<P.bottom&&P.top<a.bottom).length,n:L.length,pl:P.left}});
  ok(`Escritorio: «${x.fin.rv}» = el modelo; sin girar (bodega a la izquierda, zonas a la derecha); el panel de resultado no tapa las zonas ni ningún rótulo`,x.fin.rv==="+50 %"&&!G.rot&&G.bodega[0]<Math.min(...G.zonas.map(z=>z[0]))&&G.zonas.every(z=>z[0]<tapa.pl-10)&&tapa.tapados===0,{zonas:G.zonas,panel:tapa.pl,tapa});
  ok("Escritorio: el calendario va arriba de la escena, en fila y sin cruces",G.cal.length===5&&!G.calCruces&&G.cal.every(c=>c.b<=Math.min(...G.zonas.map(z=>z[1]))));
  const y=await corre(q,null,"mismas","frecuencia_1280_mismas",false);ok(`Escritorio, mismas salidas: «${y.fin.rv}»`,y.fin.rv==="+100 %");
  await q.evaluate(()=>ECAPP.set("frecuencia",{tar:"km"}));await q.evaluate(()=>ECAPP.openSheet("frecuencia","quiebre"));await q.waitForTimeout(900);await q.screenshot({path:path.join(CAP,"frecuencia_1280_punto_de_quiebre.png")});await q.evaluate(()=>ECAPP.closeSheet());await q.waitForTimeout(400);
  await q.evaluate(()=>ECAPP.set("frecuencia",{tar:"viaje"}));await q.evaluate(()=>ECAPP.openSheet("frecuencia","ciencia"));await q.waitForTimeout(800);await q.screenshot({path:path.join(CAP,"frecuencia_1280_por_que_pasa.png")});
  ok("Escritorio: sin errores de página ni de consola y sin desborde horizontal",er.length===0&&await q.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),er.slice(0,3));await cx.close()}

 /* 7 · publicado (forzando FPUB23=true, como el día del reel) */
 for(const[vista,nm]of[[VIEW,"390"],[DESK,"1280"]]){const cx=await b.newContext(vista);await cx.route("**/index.html*",async r=>{const x=await r.fetch();await r.fulfill({response:x,body:(await x.text()).replace("const FPUB23=false;","const FPUB23=true;")})});
  const q=await cx.newPage();await env(q);const er=vigila(q);
  await q.goto(U+"?reel=23");await q.waitForTimeout(2000);
  if(nm==="390"){ok("Publicado: ?reel=23 abre #frecuencia y el título dice «Reel #23»",await q.evaluate(()=>location.hash)==="#frecuencia"&&/Reel #23/.test(await q.textContent("#reels")));
   await q.evaluate(()=>ECAPP.openSheet("frecuencia","reels"));await q.waitForTimeout(600);
   const lst=await q.evaluate(()=>[...document.querySelectorAll("#sheet-body .mrow")].map(e=>e.textContent.replace(/\s+/g," ").trim()));
   ok(`Publicado y destacado (DESTACADO="${DEST}"): el reel destacado sale primero en «Cambiar de reel», y el 23 va justo antes del 22`,DEST==="frecuencia"?/^#23 ?Frecuencia contra costo/.test(lst[0]||"")&&/^#22/.test(lst[1]||""):/^#24/.test(lst[0]||"")&&/^#23 ?Frecuencia contra costo/.test(lst[1]||"")&&/^#22/.test(lst[2]||""),lst.slice(0,3));
   await q.evaluate(()=>ECAPP.closeSheet());await q.waitForTimeout(300);
   await q.evaluate(()=>{location.hash="biblioteca"});await q.waitForTimeout(900);
   ok("Publicado: la biblioteca trae las 3 fichas del reel 23 en una sección del reel 23, y Daganzo lo nombra",await q.evaluate(ids=>ids.every(id=>!!document.querySelector(`#v-biblioteca [data-book="${id}"]`)),SOLO23)&&await q.evaluate(()=>ECAPP.dev.libSections().some(s=>s.labs.includes("frecuencia"))))}
  await q.evaluate(()=>{location.hash="biblioteca"});await q.waitForTimeout(700);
  await q.evaluate(()=>ECAPP.openBook("encamino_r023"));await q.waitForTimeout(800);
  {const bk=await q.evaluate(()=>document.querySelector(".bk-page").textContent.replace(/\u00a0/g," "));
   if(nm==="390")ok("Ficha encamino_r023: el ejemplo (150 km, 12 pallets, camión de 10, 4 → 3, 2 → 3, un cuarto menos, el doble por el mismo costo, 1.280 → 1.065, −16,8 %) y las 3 fuentes con cita completa (Francis, Smilowitz y Tzur 2006 con DOI; Daganzo 1984; Burns y otros 1985, el camión lleno)",
    ["150 km","12 pallets","camión de 10","4 salidas al 60 %","2 a 3 visitas","un cuarto menos","el doble de visitas por el mismo costo","1.280","1.065","−16,8 %","Transportation Science 40(4), 439–454","10.1287/trsc.1050.0140","Transportation Science 18(4), 331–350","Operations Research 33(3), 469–490","camión lleno"].every(x=>bk.includes(x)),bk.slice(0,900))}
  await q.screenshot({path:path.join(CAP,`frecuencia_${nm}_ficha_encamino_r023.png`)});
  if(nm==="390"){const cit=await q.evaluate(()=>{const o={};for(const id of ["fst2006","burns1985","daganzo1984"]){ECAPP.openBook(id);const pg=document.querySelector(".bk-page");o[id]=pg?pg.textContent.replace(/\u00a0/g," "):"";const x=document.querySelector(".bk-x");x&&x.click()}return o});
   ok("Fichas: Francis, Smilowitz y Tzur (fig. 1, 5 → 3, la cita del documento de trabajo y tu cálculo), Burns y otros (camión lleno) y Daganzo (troncal + local), cada una con su ecuación o dato",/5 → 3/.test(cit.fst2006)&&/raise the visit frequency of one customer/.test(cit.fst2006)&&/Con tus números/.test(cit.fst2006)&&/camión lleno/.test(cit.burns1985)&&/Operations Research 33\(3\), 469–490/.test(cit.burns1985)&&/Transportation Science 18\(4\), 331–350/.test(cit.daganzo1984),Object.fromEntries(Object.entries(cit).map(([k,v])=>[k,v.slice(0,80)])));
   await q.evaluate(()=>ECAPP.openBook("fst2006"));await q.waitForTimeout(600);await q.screenshot({path:path.join(CAP,"frecuencia_390_ficha_fst2006.png")})}
  ok(`Publicado (${nm} px): sin errores de página ni de consola`,er.length===0,er.slice(0,3));await cx.close()}
 console.log(`${checks.filter(Boolean).length}/${checks.length}`);await b.close();srv.close&&srv.close();process.exit(checks.every(Boolean)?0:1)})().catch(e=>{console.error(e);process.exit(1)});
