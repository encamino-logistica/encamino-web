# En Camino Logística · Laboratorio

Página de una sola pieza (`index.html`) con laboratorios de logística en 3D, uno por reel,
bilingüe (ES/EN), pensada para abrirse desde reels de Instagram en el celular.

- `index.html` — la página completa, lista para GitHub Pages.
- `src/` — el código fuente por partes; `node src/build.js` vuelve a armar `index.html`.
- `tests/` — pruebas automáticas con Playwright (`node tests/verify.js`). El barrido completo de la fila (reel 6) va aparte: `node tests/sweep_fila.js` (unos minutos).
- `tests/quedatelo.js` — reel 7: números, barrido y enlaces (`QPUB` en `src/game.js` publica u oculta el laboratorio).
- `tests/ordenar.js` — reel 12: ordenar antes de cargar (Knuth por parada), números contra el reel, Monte Carlo, barrido y enlaces (`OPUB` en `src/game.js` publica u oculta el laboratorio).
- `tests/co2.js` — reel 13: el CO2 de la entrega fallida (solo el furgón), números contra el reel y contra el Monte Carlo, barrido y enlaces (`XPUB` en `src/game.js` publica u oculta el laboratorio).
- `tests/locker.js` — reel 14: ¿cuándo conviene el locker? (Hovi y Bø 2024): 63 y 132 paquetes por turno con la tabla 3.3, 5,63–5,64 y 2,76 € por paquete, distancias, ruta mixta, casos tontos, barrido, enlaces y 390/1280 px (`LPUB` en `src/game.js` publica u oculta el laboratorio).
- `tests/aire.js` — reel 17: pagas por el aire (peso volumétrico), cifras del reel, todas las posiciones de los controles, entradas inválidas, barrido, enlaces y biblioteca (`APUB` en `src/game.js` publica u oculta el laboratorio).
- `tests/gps.js` — reel 18: el GPS contra el conductor (la más corta contra barrio por barrio), números del estudio de Cook, Held y Helsgaun y del cálculo propio del empate, barrido de todas las combinaciones, corrida a 390 px y enlaces (`GPUB` en `src/game.js` publica u oculta el laboratorio).
- `tests/inventario.js` — reel 15: inventario fantasma (réplica de Kang y Gershwin), el número del reel contra el paper y contra la réplica de Python, las 710 combinaciones de los controles con sus 500 años cada una, textos ES/EN, corrida a 390 px, biblioteca y enlaces (`IPUB` en `src/game.js` publica u oculta el laboratorio).
- `tests/fedex.js` — reel 20: FedEx, más lejos a propósito (ciudad con ciudad contra un centro): cifras de la hoja de cifras del reel, 300 / 24 / 7,75 con los valores por defecto, barrido de todas las combinaciones de controles, entradas inválidas, corrida a 390 px, mapa de EE. UU. con ciudades reales de ejemplo (Memphis, el centro) y nombres sin taparse a 390 px y en escritorio con 5 a 50 ciudades, biblioteca y enlaces (`FPUB` en `src/game.js` publica u oculta el laboratorio).
- `tests/crossdock.js` — reel 21: una sola compra, tres furgones (crossdock): la apuesta antes de revelar, rutas de verdad (vecino más cercano + 2-opt) en los dos barrios, la reducción medida contra 1 − 1/√k (42,3 % con 3 orígenes), Londres 33 → 13 a 100 USD por ruta (EJEMPLO) = 2.000 USD al día, barrido de todas las combinaciones de controles, entradas inválidas, 390 px y escritorio, biblioteca y enlaces (`DPUB` en `src/game.js` publica u oculta el laboratorio).
- `tests/poligonos.js` — reel 22: polígonos de reparto, ¿mapa fijo o cadena? Cifras de `src/datos_r022.json` contra el guion vigente (`fabrica/R022/236_GUION_v5…`) y contra sus cuentas (1.147 km², 30–40 polígonos, 6,46 km, capitales 17/27/42/77/105, Lyu 3.726/2.919/2.739), motor JS contra la réplica en Python (`tests/sim_poligonos_lab.py`, misma semilla, ±1 %), barrido de todas las combinaciones de controles y de los mapas, entradas inválidas, 390 y 1280 px con capturas en `capturas/r022/`, matemática paso a paso, ficha `encamino_r022` y enlaces (`PPUB` en `src/game.js` publica u oculta el laboratorio). Las siluetas salen de la fábrica con `node src/geo_r022.js && node src/build.js`.
- `capturas/` — capturas de pantalla que dejan las pruebas.

Enlaces profundos por número de reel: `?reel=1` giros UPS, `?reel=2` pasillo de Amazon, `?reel=3` entregas IKEA, `?reel=4` andenes, `?reel=5` nivel de servicio, `?reel=6` fila, `?reel=7` quédatelo;
`?caso=<id>` también funciona.
