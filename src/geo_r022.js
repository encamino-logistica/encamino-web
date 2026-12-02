/* Reel 22 · arma src/geo_r022.json (siluetas de las ciudades del laboratorio ?reel=22) desde la fábrica del reel:
   - ../fabrica/R022/prod/geo_santiago.json (OpenStreetMap, © colaboradores de OSM, ODbL): silueta de Santiago.
   - ../fabrica/R022/prod/geo_capitales.json, cuando el andén 4 lo deje listo: siluetas de Bogotá, Lima, Madrid, Ciudad de México y Buenos Aires.
   Solo LEE la fábrica; escribe únicamente src/geo_r022.json. Las ciudades sin silueta quedan en null y el laboratorio dibuja
   un círculo con su área (rotulado como pendiente). Uso: node src/geo_r022.js [carpeta de la fábrica]   */
const fs=require("fs"),path=require("path");
const FAB=process.argv[2]||path.resolve(__dirname,"..","..","fabrica","R022","prod");
const r3=v=>Math.round(v*1000)/1000;
function centra(sil){let A=0,cx=0,cy=0;for(let i=0;i<sil.length;i++){const[a,b]=sil[i],[c,d]=sil[(i+1)%sil.length],k=a*d-c*b;A+=k;cx+=(a+c)*k;cy+=(b+d)*k}A/=2;cx/=6*A;cy/=6*A;
 const out=sil.map(([x,y])=>[r3(x-cx),r3(y-cy)]);if(out.length>2&&out[0][0]===out[out.length-1][0]&&out[0][1]===out[out.length-1][1])out.pop();return{sil:out,km2:Math.abs(A)}}
const IDS=["santiago","bogota","lima","madrid","cdmx","baires"];
const out={fuente:"OpenStreetMap (© colaboradores de OSM, ODbL) vía la fábrica del reel R022; siluetas ILUSTRATIVAS, centradas en su centroide",ciudades:{}};
IDS.forEach(k=>out.ciudades[k]=null);
const gs=path.join(FAB,"geo_santiago.json");
if(fs.existsSync(gs)){const g=JSON.parse(fs.readFileSync(gs,"utf8")),c=centra(g.silueta);out.ciudades.santiago={silueta:c.sil,km2_silueta:Math.round(c.km2),origen:"geo_santiago.json"}}
const gc=path.join(FAB,"geo_capitales.json");
if(fs.existsSync(gc)){const g=JSON.parse(fs.readFileSync(gc,"utf8"));for(const k of IDS){const c0=g.ciudades&&g.ciudades[k];if(!c0||!c0.silueta)continue;const c=centra(c0.silueta);out.ciudades[k]={silueta:c.sil,km2_silueta:Math.round(c.km2),origen:"geo_capitales.json"}}}
out.pendientes=IDS.filter(k=>!out.ciudades[k]);
fs.writeFileSync(path.join(__dirname,"geo_r022.json"),JSON.stringify(out));
console.log("geo_r022.json",IDS.map(k=>k+":"+(out.ciudades[k]?out.ciudades[k].silueta.length+" pts":"pendiente")).join(" "));
