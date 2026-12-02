/* Arma index.html a partir de src/: node src/build.js */
const fs=require('fs');const d=__dirname;
const core=fs.readFileSync(d+'/core.js','utf8').replace(/\nif\(typeof module[^\n]*\n?$/,'\n');
/* reel 22: las cifras (datos_r022.json) y las siluetas (geo_r022.json) entran al núcleo como objetos */
const datos=JSON.parse(fs.readFileSync(d+'/datos_r022.json','utf8')),geo=JSON.parse(fs.readFileSync(d+'/geo_r022.json','utf8'));
const core2=core.replace('"@@DATOS_R022@@"',()=>JSON.stringify(datos)).replace('"@@GEO_R022@@"',()=>JSON.stringify(geo));
const logo=fs.readFileSync(d+'/logo_160_jpg.b64','utf8').replace(/\s+/g,'');
const app=['helpers','engine','scenes','content','library','game','equations','ui'].map(f=>fs.readFileSync(`${d}/${f}.js`,'utf8')).join('\n');
let h=fs.readFileSync(d+'/page.html','utf8');
h=h.split('@@LOGO@@').join(logo).replace('@@CORE@@',()=>core2).replace('@@APP@@',()=>app);
fs.writeFileSync(d+'/../index.html',h);console.log('index.html',h.length,'bytes');
new Function(app);console.log('syntax ok');
