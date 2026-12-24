/* Arma index.html a partir de src/: node src/build.js */
const fs=require('fs');const d=__dirname;
const core=fs.readFileSync(d+'/core.js','utf8').replace(/\nif\(typeof module[^\n]*\n?$/,'\n');
/* reel 22: las cifras (datos_r022.json), los mapas (geo_r022.json) y la paleta (paleta_r022.json, copia de la fábrica que arma
   `node src/geo_r022.js`) entran al núcleo como objetos */
const datos=JSON.parse(fs.readFileSync(d+'/datos_r022.json','utf8')),geo=JSON.parse(fs.readFileSync(d+'/geo_r022.json','utf8')),pal=JSON.parse(fs.readFileSync(d+'/paleta_r022.json','utf8'));
/* reel 23: las cifras del laboratorio de frecuencia contra costo (datos_r023.json) entran al núcleo como EC.FRD */
const datos23=JSON.parse(fs.readFileSync(d+'/datos_r023.json','utf8'));
/* reel 24: las cifras del laboratorio de Navidad (datos_r024.json) entran al núcleo como EC.NVD */
const datos24=JSON.parse(fs.readFileSync(d+'/datos_r024.json','utf8'));
const core2=core.replace('"@@DATOS_R022@@"',()=>JSON.stringify(datos)).replace('"@@GEO_R022@@"',()=>JSON.stringify(geo)).replace('"@@PAL_R022@@"',()=>JSON.stringify(pal)).replace('"@@DATOS_R023@@"',()=>JSON.stringify(datos23)).replace('"@@DATOS_R024@@"',()=>JSON.stringify(datos24));
const logo=fs.readFileSync(d+'/logo_160_jpg.b64','utf8').replace(/\s+/g,'');
const app=['helpers','engine','scenes','content','library','game','equations','ui'].map(f=>fs.readFileSync(`${d}/${f}.js`,'utf8')).join('\n');
let h=fs.readFileSync(d+'/page.html','utf8');
h=h.split('@@LOGO@@').join(logo).replace('@@CORE@@',()=>core2).replace('@@APP@@',()=>app);
fs.writeFileSync(d+'/../index.html',h);console.log('index.html',h.length,'bytes');
new Function(app);console.log('syntax ok');
