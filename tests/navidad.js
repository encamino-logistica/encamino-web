// Reel 24 · Navidad colapsa por dos lados: la fila de la sucursal (Kingman) y los paquetes que no caben en el turno.
// Cifras de src/datos_r024.json y del motor contra el guion v12 final; el motor contra un cálculo aparte en Python (tests/navidad_lab.py);
// barrido de los controles, entradas inválidas, corridas a 390 px y 1280 px, textos ES/EN, enlaces y biblioteca.
// Uso: node tests/navidad.js   (THREE_JS, FONTS_DIR y PW opcionales: ver tests/env.js). Capturas en capturas/r024/.
const {chromium}=require(process.env.PW||"playwright");const serve=require("./serve.js"),env=require("./env.js");
const fs=require("fs"),path=require("path"),{execFileSync}=require("child_process");
const EC=require("../src/core.js"),HTML=fs.readFileSync(path.join(__dirname,"..","index.html"),"utf8"),DT=EC.NVD;
const CAP=path.join(__dirname,"..","capturas","r024");fs.mkdirSync(CAP,{recursive:true});
const checks=[];const ok=(n,c,g)=>{checks.push(!!c);console.log((c?"PASS ":"FAIL ")+n+(!c&&g!==undefined?"  → "+JSON.stringify(g).slice(0,900):""))};
const near=(a,b,e)=>a===b||Math.abs(a-b)<=(e||1e-9)*Math.max(1,Math.abs(a),Math.abs(b)),lim=s=>String(s).replace(/\u00a0/g," ");
const VIEW={viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1,locale:"es-CL"},DESK={viewport:{width:1280,height:800},locale:"es-CL"};
/* el contador anónimo y las fuentes pueden estar bloqueados donde corre la prueba: no cuentan como error de la página */
const FUERA=/zgo\.at|goatcounter|fonts\.g|ERR_(FAILED|NAME_NOT_RESOLVED|TUNNEL|INTERNET|BLOCKED|CONNECTION)/;
const vigila=p=>{const e=[];p.on("pageerror",x=>e.push(x.message));p.on("console",m=>{if(m.type()==="error"&&!FUERA.test(m.text()))e.push(m.text())});return e};

/* 1 · las cifras del guion */
{const G=DT.guion_cifras,r=EC.navidad({}),a=r.normal,b=r.nav,c=r.ref;
 ok("Guion · sucursal normal: atiende 20, llegan 13, sobran 7, 6 minutos (13 ÷ 7 × 3 = 5,57)",a.fila.mu===20&&a.fila.lam===G.normal.llegan&&a.fila.sobra===G.normal.sobran&&Math.round(a.fila.W)===G.normal.espera_min&&near(a.fila.W,13/7*3),a.fila);
 ok("Guion · sucursal en Navidad: llegan 18, sobran 2, 18 ÷ 2 × 3 = 27 minutos",b.fila.lam===G.navidad.llegan&&b.fila.sobra===G.navidad.sobran&&near(b.fila.W,27),b.fila);
 ok("Guion · calle normal: 100 entregas, 8 horas, sobra 1 de un turno de 9",a.ruta.E===100&&near(a.ruta.h,8)&&near(a.ruta.sobraH,1)&&a.ruta.cabe,a.ruta);
 ok("Guion · calle en Navidad: 140 entregas, 11 horas (11,2), «casi treinta» sin entregar (28)",b.ruta.E===140&&Math.round(b.ruta.h)===G.navidad.horas&&b.ruta.h.toFixed(1)==="11.2"&&Math.round(b.ruta.queda)===G.navidad.sin_entregar,b.ruta);
 ok("Guion · en cinco días, otra ruta completa: 138 atrasados contra 140",Math.round(b.quedaSem)===G.navidad.cinco_dias&&b.quedaSem/140>0.95,b.quedaSem);
 ok("Guion · con 5 lugares más, 6 minutos otra vez (18 ÷ 7 × 2,4 = 6,17); con 3 furgones donde iban 2, todo se entrega",c.fila.mu===25&&Math.round(c.fila.W)===G.refuerzo.espera_min&&near(c.fila.W,18/7*2.4)&&c.fur===3&&r.B===2&&c.ruta.queda===0&&near(c.ruta.E,280/3),c);
 ok("El refuerzo del reel es el mínimo: con 4 lugares más o con 2 furgones ya no alcanza; puntaje 100",r.xMin===5&&r.FMin===3&&near(r.score,100)&&EC.navidad({x:4}).score===0&&EC.navidad({F:2}).score===0,[r.xMin,r.FMin,r.score]);
 ok("Con más refuerzo del necesario el puntaje baja (10 lugares: 91,7; 6 furgones: 75)",near(EC.navidad({x:10}).score,50*25/30+50)&&near(EC.navidad({F:6}).score,75),[EC.navidad({x:10}).score,EC.navidad({F:6}).score]);
 ok("La distancia sube 17 % de 100 a 140 entregas (exponente 0,47)",Math.abs(Math.pow(1.4,DT.manejo.exponente)-1.17)<0.005);}
/* 2 · contra Python */
{const P=JSON.parse(execFileSync("python3",[path.join(__dirname,"navidad_lab.py")],{maxBuffer:1<<28}).toString());let mal=[],n=0;
 for(const [[g,x,F,C,nn,E,s,tr,H],q] of P.rejilla){n++;const r=EC.navidad({g,x,F,C,n:nn,E,s,tr,H}),K=[r.normal,r.nav,r.ref];
  if(r.A!==q.A||r.EN!==q.EN||r.xMin!==q.xMin||r.FMin!==q.FMin||K.some((k,i)=>(q.w[i]===null?k.fila.ok:!near(k.fila.W,q.w[i],1e-6))||!near(k.ruta.h,q.h[i],1e-9)||!near(k.ruta.queda,q.q[i],1e-6)))mal.push([g,x,F,C,nn,E,s,tr,H,r.xMin,q.xMin,r.FMin,q.FMin])}
 ok(`El motor contra un cálculo aparte en Python (fila por cadena de estados, refuerzo mínimo por la desigualdad despejada): ${n} casos iguales`,mal.length===0&&n>20000,[mal.length,mal.slice(0,4)])}
/* 3 · bandera y orden */
const PUB=/const NPUB=true;/.test(HTML),DEST=(HTML.match(/const DESTACADO="([a-z0-9]+)"/)||[])[1];
ok(`Bandera en el index.html: NPUB=${PUB}, REELNUM navidad:24, destacado «${DEST}»`,/navidad:24\}/.test(HTML)&&/navidad:NPUB\}/.test(HTML)&&!/@@DATOS_R024@@/.test(HTML));

(async()=>{const srv=await serve(8824);const U="http://127.0.0.1:8824/index.html";const b=await chromium.launch({args:["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
 const ctx=await b.newContext(VIEW);if(!PUB)await ctx.route("**/index.html*",async r=>{const x=await r.fetch();await r.fulfill({response:x,body:(await x.text()).replace("const NPUB=false;","const NPUB=true;")})});
 const p=await ctx.newPage();await env(p);const errs=vigila(p);
 await p.goto(U+"?reel=24");await p.waitForSelector("#play");await p.waitForTimeout(1800);
 ok("?reel=24 abre #navidad con la maqueta 3D",await p.evaluate(()=>location.hash==="#navidad"&&ECAPP.has3&&!!ECAPP.S));
 ok("Valores por defecto = el reel, en «Navidad»",await p.evaluate(()=>{const s=ECAPP.STATE.navidad;return s.g===40&&s.x===5&&s.F===3&&s.C===20&&s.n===13&&s.E===100&&s.s===3&&s.tr===20&&s.H===9&&s.pol==="navidad"}));
 /* barrido: todo lo principal y una muestra de todos los controles, con los textos en los dos idiomas */
 const sw=await p.evaluate(()=>{const bad=[];let n=0,nt=0;const L=ECAPP.LAB.navidad,G=L.game,RX=/NaN|undefined|Infinity|−-|--|null|\[object|sobran? −|\b1 (lugares|places)\b/;
  const chk=(st,txt)=>{n++;const r=EC.navidad(st),K=[r.normal,r.nav,r.ref];
   if(!r.normal.fila.ok)bad.push(["un día normal no da abasto",st]);
   for(const k of K){const f=k.fila,u=k.ruta;if(f.ok!==(f.lam<f.mu)||(f.ok&&!(f.W>=0&&isFinite(f.W))))bad.push(["fila",st]);if(!(u.ent>0&&u.queda>=0&&Math.abs(u.ent+u.queda-u.E)<1e-9)||u.cabe!==(u.queda===0))bad.push(["ruta",st]);if(!u.cabe&&Math.abs(u.ent*u.ritmo-r.H*60)>1e-6)bad.push(["turno",st])}
   if(r.nav.fila.ok&&r.nav.fila.W<r.normal.fila.W-1e-9)bad.push(["Navidad espera menos",st]);if(r.ref.fila.ok&&r.nav.fila.ok&&r.ref.fila.W>r.nav.fila.W+1e-9)bad.push(["el refuerzo espera más",st]);
   if(!(r.score>=0&&r.score<=100+1e-9)||(r.ok&&r.refOk&&r.x===r.xMin&&r.F===r.FMin)!==(r.score>100-1e-9))bad.push(["puntaje",st,r.score]);
   if(txt){nt++;const t=JSON.stringify(G.metrics(st))+G.share(st)+G.aha(st)+G.ouch(st,"normal",st.pol)+JSON.stringify(G.score(st))+JSON.stringify(L.story(r,st))+L.math.map(x=>x.p()+x.f(st)+x.s(st)).join("")+JSON.stringify(L.aha.t(st))+L.refLine(r)+L.extraSheet.html(st)+G.rule.opts.map(o=>JSON.stringify(o[3](st))).join("")+G.sliders.map(s=>s.fmt(st[s.k],st)).join("");const q=t.replace(/<[^>]*>/g," ");if(RX.test(q))bad.push(["texto",st,q.slice(Math.max(0,q.search(RX)-40),q.search(RX)+20)])}};
  for(const lg of ["es","en"]){document.getElementById("lang-"+lg).click();for(const pol of ["normal","navidad","refuerzo"])for(let g=0;g<=100;g+=5)for(let x=0;x<=40;x++)for(let F=2;F<=8;F++)chk({g,x,F,C:20,n:13,E:100,s:3,tr:20,H:9,pol},(x+F+g/5)%4===0);
   const rnd=EC.rngFrom(24),rg=(a,b,s)=>a+s*Math.floor(rnd()*(Math.round((b-a)/s)+1));for(let k=0;k<20000;k++){const C=rg(10,40,1);chk({g:rg(0,100,5),x:rg(0,40,1),F:rg(2,8,1),C,n:rg(1,C-1,1),E:rg(60,150,5),s:rg(1,6,.5),tr:rg(0,60,5),H:rg(6,12,.5),pol:["normal","navidad","refuerzo"][k%3]},k%10===0)}}
  document.getElementById("lang-es").click();return{n,nt,nb:bad.length,bad:bad.slice(0,5)}});
 ok(`Barrido: ${sw.n} configuraciones (todas las de alza × refuerzo × furgones × día, y 40.000 al azar sobre todos los controles, en ES y EN): entregadas + sin entregar = total, el turno se usa completo, el refuerzo nunca empeora la fila, puntaje 0–100 y 100 solo con el mínimo; ${sw.nt} juegos de textos sin NaN ni «undefined»`,sw.nb===0&&sw.n>70000,sw);
 /* entradas inválidas */
 {const v=await p.evaluate(()=>[{g:NaN,x:"x",F:null,C:Infinity,pol:7},{g:-5,x:-1,F:0,C:-3,n:1e9,E:-1,s:0,tr:-9,H:-1},{g:1e9,x:1e9,F:1e9,C:1e9,n:1e9,E:1e9,s:1e9,tr:1e9,H:1e9},{},undefined].map(o=>{const r=EC.navidad(o);return[r.g,r.x,r.F,r.C,r.n,r.E,r.s,r.tr,r.H,r.pol,isFinite(r.score)&&isFinite(r.nav.ruta.h)]}));
  ok("Entradas inválidas directo al motor: valores acotados o por defecto y cuentas finitas",v.every(x=>x[10])&&v[0].slice(0,3).join()==="40,5,3"&&v[1].slice(0,9).join()==="0,0,2,10,9,60,1,0,6"&&v[2].slice(0,9).join()==="100,40,8,40,39,150,6,60,12"&&v[3].join()===v[4].join(),v)}
 await p.goto(U+"?caso=navidad&sube=-5&refuerzo=abc&furgones=99&atiende=10&normal=25&entregas=1e9&minutos=x&trafico=-3&turno=99&regla=otra");await p.waitForSelector("#play");await p.waitForTimeout(1200);
 {const r=await p.evaluate(()=>{const s=ECAPP.STATE.navidad;return{s,t:document.body.innerText}});ok("Entradas inválidas por la URL: se acotan (0 %, 5, 8 furgones, 10 por hora, 9 un día normal, 150, 3 min, 0 %, 12 h, «Navidad») y sin NaN",r.s.g===0&&r.s.x===5&&r.s.F===8&&r.s.C===10&&r.s.n===9&&r.s.E===150&&r.s.s===3&&r.s.tr===0&&r.s.H===12&&r.s.pol==="navidad"&&!/NaN|undefined/.test(r.t),r.s)}
 await p.evaluate(()=>ECAPP.set("navidad",Object.assign({},ECAPP.LAB.navidad.def)));

 /* 4 · corridas */
 const geom=pg=>pg.evaluate(()=>{const st=document.getElementById("stage").getBoundingClientRect(),pn=document.getElementById("panel").getBoundingClientRect(),P=ECAPP.S.puntos(),sc=([x,y])=>[st.left+(x+1)/2*st.width,st.top+(1-y)/2*st.height];
  const lb=[...document.querySelectorAll(".labels .lbl:not(.hid)")].map(e=>({t:e.textContent,r:e.getBoundingClientRect()})).filter(o=>o.r.width>0),cru=[];lb.forEach((a,i)=>lb.forEach((c,j)=>{if(j>i&&a.r.left<c.r.right-1&&c.r.left<a.r.right-1&&a.r.top<c.r.bottom-1&&c.r.top<a.r.bottom-1)cru.push([a.t,c.t])}));
  return{vw:innerWidth,sw:document.documentElement.scrollWidth,pl:pn.left,pt:pn.top,sb:st.bottom,st:st.top,sucursal:sc(P.sucursal),calle:sc(P.calle),bodega:sc(P.bodega),esq:P.esquinas.map(sc),fuera:lb.filter(o=>o.r.left<-1||o.r.right>innerWidth+1).map(o=>o.t),cru,lb:lb.map(o=>o.t)}});
 const corre=async(pg,q,pref)=>{await pg.evaluate(o=>ECAPP.set("navidad",o),q);await pg.waitForTimeout(450);await pg.click("#play");await pg.waitForFunction(()=>ECAPP.S.progress()>0.5||ECAPP.mode==="done",null,{timeout:60000});
  const m=await pg.evaluate(()=>({d:ECAPP.S.datos(),cap:ECAPP.S.cap.replace(/<[^>]+>/g,""),clk:document.getElementById("clk").textContent}));if(pref)await pg.screenshot({path:path.join(CAP,pref+"_1_corriendo.png")});
  await pg.waitForFunction(()=>ECAPP.mode==="done",null,{timeout:90000});await pg.waitForTimeout(1300);const f=await pg.evaluate(()=>({d:ECAPP.S.datos(),rv:document.getElementById("rv").textContent,u:document.querySelector("#panel .rbig span").textContent,rl:document.querySelector("#panel .rl").innerText.replace(/\u00a0/g," "),pn:document.getElementById("panel").innerText.replace(/\u00a0/g," "),cur:[...document.querySelectorAll(".nvtab thead th.cur")].map(e=>e.textContent).join(),filas:document.querySelectorAll(".nvtab tbody tr").length}));
  f.g=await geom(pg);if(pref)await pg.screenshot({path:path.join(CAP,pref+"_2_resultado.png")});return{m,f}};
 await p.waitForTimeout(400);await p.screenshot({path:path.join(CAP,"navidad_390_antes.png")});
 {const t=lim(await p.evaluate(()=>document.getElementById("panel").innerText)),G=await geom(p);
  ok("Teléfono, antes de ▶: la situación, los 3 botones y la explicación del botón elegido",/Sucursal que atiende 20 por hora y rutas de 100 entregas \(ejemplo\) · un día normal llegan 13 por hora · turno de 9 h/.test(t)&&/Día normal/.test(t)&&/Con refuerzo/.test(t)&&/Sube 40 %: llegan 18 por hora y cada ruta lleva 140 entregas, con la misma gente y los mismos furgones/.test(t),t);
  ok("Teléfono: la sucursal queda arriba, la calle al centro y la bodega abajo, todo dentro de la escena y sobre el panel",G.sucursal[1]<G.calle[1]&&G.calle[1]<G.bodega[1]&&G.esq.every(([x,y])=>x>0&&x<G.vw&&y>G.st&&y<G.sb+2)&&G.pt>=G.sb-0.5,G)}
 const N=await corre(p,{pol:"navidad"},"navidad_390_navidad"),R=await corre(p,{pol:"refuerzo"},"navidad_390_refuerzo"),A=await corre(p,{pol:"normal"},"navidad_390_normal");
 ok("Navidad: «27 min», «en la fila · 18 ÷ 2 × 3 min», «28 de 140 sin entregar por furgón: son 11,2 h de trabajo en un turno de 9» y «En 5 días así: 138 atrasados por furgón, otra ruta completa»",N.f.rv==="27"&&N.f.u==="min"&&/en la fila · 18 ÷ 2 × 3 min/.test(N.f.rl)&&/28 de 140 sin entregar por furgón: son 11,2 h de trabajo en un turno de 9/.test(N.f.rl)&&/En 5 días así: 138 atrasados por furgón, otra ruta completa/.test(N.f.rl),N.f.rl);
 ok("Con refuerzo: «6 min» (18 ÷ 7 × 2,4), todo entregado, 93 por furgón, y la lección «No hubo que duplicar: con 5 más por hora (25 % más) y 3 furgones donde iban 2»",R.f.rv==="6"&&/18 ÷ 7 × 2,4 min/.test(R.f.rl)&&/todo entregado: 93 por furgón/.test(R.f.rl)&&/No hubo que duplicar: con 5 más por hora \(25 % más\) y 3 furgones donde iban 2, la fila vuelve a 6 min y todo se entrega/.test(R.f.pn),R.f.pn);
 ok("Día normal: «6 min» (13 ÷ 7 × 3) y todo entregado, 100 por furgón en 8,0 h",A.f.rv==="6"&&/13 ÷ 7 × 3 min/.test(A.f.rl)&&/todo entregado: 100 por furgón en 8,0 h/.test(A.f.rl),A.f.rl);
 ok("La tabla de las 3 situaciones: 6 filas y la columna elegida marcada en cada corrida",[N,R,A].every(x=>x.f.filas===6)&&/^Navidad/.test(N.f.cur)&&/^Refuerzo/.test(R.f.cur)&&/^Normal/.test(A.f.cur),[N.f.cur,R.f.cur,A.f.cur]);
 ok("La escena dibuja el modelo: 8, 2 y 1 personas en la fila; 2, 3 y 2 furgones; 55 paquetes vuelven en Navidad y ninguno en las otras; gorros solo en Navidad",N.f.d.dibujadas===8&&R.f.d.dibujadas===2&&A.f.d.dibujadas===1&&N.f.d.furgones===2&&R.f.d.furgones===3&&A.f.d.furgones===2&&N.f.d.vuelven===55&&R.f.d.vuelven===0&&A.f.d.vuelven===0&&N.f.d.gorros&&R.f.d.gorros&&!A.f.d.gorros,[N.f.d,R.f.d,A.f.d]);
 ok("Mientras corre: el reloj del turno y el subtítulo «En la calle: 11,2 h de trabajo en un turno de 9.»",/^Turno · \d+:\d\d$/.test(N.m.clk)&&/En la calle: 11,2 h de trabajo en un turno de 9\./.test(lim(N.m.cap)),N.m);
 ok("Teléfono: sin desborde horizontal, y los rótulos no se salen ni se cruzan",[N,R,A].every(x=>x.f.g.sw<=x.f.g.vw&&!x.f.g.fuera.length&&!x.f.g.cru.length),[N,R,A].map(x=>[x.f.g.sw,x.f.g.fuera,x.f.g.cru]));
 const C=await corre(p,{g:60,pol:"navidad"},"navidad_390_sube_60");
 ok("Con 60 % de alza la fila no se vacía: «∞», «la fila crece sin fin: llegan 21 y se atiende a 20», y el refuerzo del reel ya no alcanza",C.f.rv==="∞"&&/la fila crece sin fin: llegan 21 y se atiende a 20/.test(C.f.rl)&&/sin fin/.test(C.f.rl)&&C.f.d.fila>8&&await p.evaluate(()=>EC.navidad(ECAPP.STATE.navidad).score===0),C.f.rl);
 {const t=await p.evaluate(()=>{ECAPP.set("navidad",{g:40,pol:"navidad"});ECAPP.set("navidad",{x:7});const s=Object.assign({},ECAPP.STATE.navidad);ECAPP.set("navidad",{n:18});ECAPP.set("navidad",{C:12});const u=Object.assign({},ECAPP.STATE.navidad);ECAPP.set("navidad",Object.assign({},ECAPP.LAB.navidad.def));return[s.pol,s.x,u.C,u.n]});ok("Mover el refuerzo pasa a «Con refuerzo», y un día normal siempre llegan menos de los que se atienden",t.join()==="refuerzo,7,12,11",t)}
 /* hojas */
 await p.evaluate(()=>ECAPP.openSheet("navidad","ciencia"));await p.waitForTimeout(800);
 {const t=lim(await p.evaluate(()=>document.getElementById("sheet-body").innerText)).replace(/\s+/g," ");
  ok("«Por qué pasa»: 5 pasos con tus números (27 min, 11,2 h, 28 por furgón y 138, +5 por hora y 3 furgones, ejemplo y dato) y «Cuándo NO aplica»",["1 · La fila: manda lo que sobra (Kingman)","2 · La calle: lo que sobra son horas del turno","3 · Lo que no cabe vuelve a la bodega","4 · El refuerzo mínimo","5 · Qué es ejemplo y qué es dato","Navidad: 18 ÷ 2 × 3 min = 27 min","28 por furgón","138, otra ruta completa","+5 por hora","3 furgones donde iban 2","616 millones","estimación propia"].every(x=>t.includes(x))&&/cuándo no aplica/i.test(t)&&/Kingman se usa solo en la fila/.test(t),t.slice(0,1500));
  await p.screenshot({path:path.join(CAP,"navidad_390_por_que_pasa.png")});ok("Sin desborde con la hoja abierta",await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&document.getElementById("sheet-body").scrollWidth<=document.getElementById("sheet-body").clientWidth+1));await p.evaluate(()=>ECAPP.closeSheet());await p.waitForTimeout(350)}
 await p.evaluate(()=>ECAPP.openSheet("navidad","curva"));await p.waitForTimeout(800);
 {const t=lim(await p.evaluate(()=>document.getElementById("sheet-body").textContent));ok("Hoja «La curva de la espera»: dos curvas y los puntos normal 6, Navidad 27 y refuerzo 6 min",/normal: 6 min/.test(t)&&/Navidad: 27 min/.test(t)&&/refuerzo: 6 min/.test(t)&&await p.evaluate(()=>document.querySelectorAll("svg.nvcurva path").length===2),t.slice(0,400));await p.screenshot({path:path.join(CAP,"navidad_390_curva.png")});await p.evaluate(()=>ECAPP.closeSheet());await p.waitForTimeout(350)}
 await p.evaluate(()=>ECAPP.openSheet("navidad","ajustar"));await p.waitForTimeout(800);{const t=lim(await p.evaluate(()=>document.getElementById("sheet-body").innerText));ok("«Más palancas»: alza, refuerzo, furgones y los 3 casos",/Cuánto sube la Navidad/.test(t)&&/\+40 % · 18\/h/.test(t)&&/Refuerzo en la sucursal/.test(t)&&/Furgones donde iban 2/.test(t)&&/El reel: sube 40 %/.test(t),t.slice(0,500));await p.screenshot({path:path.join(CAP,"navidad_390_palancas.png")});await p.evaluate(()=>ECAPP.closeSheet());await p.waitForTimeout(350)}
 for(const id of ["kingman1961","shipmatrix2026","encamino_r024"]){await p.evaluate(i=>ECAPP.openBook(i),id);await p.waitForTimeout(500);const t=lim(await p.evaluate(()=>document.getElementById("bookm").innerText));ok(`Libro ${id}: abre con su historia y su cuenta`,t.length>500&&!/undefined|NaN/.test(t),t.slice(0,200));if(id==="kingman1961")await p.screenshot({path:path.join(CAP,"navidad_390_libro_kingman.png")});await p.keyboard.press("Escape");await p.evaluate(()=>{const m=document.getElementById("bookm");const x=m.querySelector("[aria-label*=errar],.bk-x,.x");if(x)x.click()});await p.waitForTimeout(300)}
 /* inglés */
 await p.goto(U+"?caso=navidad");await p.waitForSelector("#play");await p.evaluate(()=>document.getElementById("lang-en").click());await p.waitForTimeout(400);
 {const m=lim(JSON.stringify(await p.evaluate(()=>ECAPP.metrics("navidad")[0])).replace(/<[^>]+>/g,""));ok("En inglés: «28 of 140 undelivered per van: it's 11.2 h of work in a 9-hour shift» y «138 late»",/28 of 140 undelivered per van: it's 11\.2 h of work in a 9-hour shift/.test(m)&&/138 late per van, another full route/.test(m),m)}
 await p.evaluate(()=>document.getElementById("lang-es").click());
 /* enlace */
 {await p.evaluate(()=>ECAPP.set("navidad",{g:25,x:9,F:4,C:30,n:22,E:120,s:2.5,tr:35,H:8.5,pol:"refuerzo"}));const u=await p.evaluate(()=>ECAPP.shareURL("navidad"));await p.goto(u);await p.waitForSelector("#play");await p.waitForTimeout(900);const s=await p.evaluate(()=>ECAPP.STATE.navidad);ok("El enlace para compartir abre el mismo caso",s.g===25&&s.x===9&&s.F===4&&s.C===30&&s.n===22&&s.E===120&&s.s===2.5&&s.tr===35&&s.H===8.5&&s.pol==="refuerzo",[u,s]);
  await p.goto(U+"?caso=navidad&furgones=5&regla=normal");await p.waitForSelector("#play");ok("Un enlace con regla la conserva aunque traiga refuerzo",await p.evaluate(()=>ECAPP.STATE.navidad.pol==="normal"&&ECAPP.STATE.navidad.F===5))}
 /* textos */
 {const t=await p.evaluate(()=>{const L=ECAPP.LAB.navidad,G=L.game,st=L.def,S=ECAPP.SOURCES.filter(x=>x.labs.includes("navidad"));return{n:S.length,u:S.every(x=>/^https:\/\//.test(x.url)),t:JSON.stringify([L.lede,L.aha.h,L.aha.t(st),L.notApply,L.q,L.reto,G.chips,G.cta,S,S.map(x=>ECAPP.dev.BIB[x.id])])+L.math.map(m=>m.p()+m.s(st)).join("")+G.share(st)}});
  ok("3 fuentes con enlace https y ficha en la biblioteca",t.n===3&&t.u&&!/null/.test(t.t));
  ok("Sin empresas chilenas",!/chilexpress|correos de chile|starken|blue ?express|falabella|ripley|cencosud|sodimac|\blider\b|mercado ?libre|\bruck\b|\bchile\b|chilen/i.test(t.t));
  ok("Español neutro: sin voseo",!/(?<![a-záéíóúñ])(probá|mirá|tenés|podés|querés|cambiá|elegí|sumá|fijate|vos)(?![a-záéíóúñ])/i.test(t.t))}
 /* portada y biblioteca */
 await p.goto(U);await p.waitForTimeout(1500);ok(`Portada: el destacado (${DEST}) va primero y el laboratorio 24 está en la lista`,await p.evaluate(()=>{const a=[...document.querySelectorAll('#labs a[href^="#"],#labs [data-lab]')].map(e=>(e.getAttribute("href")||"").slice(1)||e.dataset.lab).filter(x=>ECAPP.LAB[x]);return a[0]===ECAPP.dev.DESTACADO&&a.includes("navidad")}));
 await p.screenshot({path:path.join(CAP,"navidad_390_portada.png")});
 await p.evaluate(()=>{location.hash="biblioteca"});await p.waitForTimeout(800);{const t=await p.textContent("#libintro");ok("Biblioteca: 66 fuentes de veintiún reels",/Sesenta y seis fuentes de veintiún reels/.test(t),t.slice(0,60))}
 ok("Teléfono: sin errores de página ni de consola",errs.length===0,errs.slice(0,3));await ctx.close();
 /* escritorio */
 {const cx=await b.newContext(DESK),q=await cx.newPage();await env(q);const er=vigila(q);await q.goto(U+"?reel=24");await q.waitForSelector("#play");await q.waitForTimeout(1800);
  const n=await corre(q,{pol:"navidad"},"navidad_1280_navidad"),r=await corre(q,{pol:"refuerzo"},"navidad_1280_refuerzo");
  ok("Escritorio: la sucursal a la izquierda y la bodega a la derecha; el panel no tapa la maqueta; sin desborde ni rótulos cruzados",[n,r].every(x=>{const G=x.f.g;return G.sucursal[0]<G.calle[0]&&G.calle[0]<G.bodega[0]&&G.esq.every(e=>e[0]>=0&&e[0]<=G.pl)&&G.sw<=G.vw&&!G.cru.length&&!G.fuera.length}),[n.f.g,r.f.g]);
  ok("Escritorio: sin errores de página ni de consola",er.length===0,er.slice(0,3));await cx.close()}
 await b.close();srv.close();const f=checks.filter(x=>!x).length;console.log(`${checks.length-f}/${checks.length}`);process.exit(f?1:0)})();
