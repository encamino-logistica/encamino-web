#!/usr/bin/env python3
"""Reel 24 · Navidad por dos lados: el modelo del laboratorio, calculado aparte (sin mirar src/core.js).
   La fila sale de una cadena de nacimiento y muerte resuelta estado por estado (no de la fórmula cerrada); el refuerzo mínimo, de la
   desigualdad despejada; la calle, de la suma de manejo y atención. Lee las cifras de partida de src/datos_r024.json.
   Uso: python3 tests/navidad_lab.py  → un JSON con la rejilla que compara tests/navidad.js."""
import json, math, os, itertools
from fractions import Fraction as Fr
D = json.load(open(os.path.join(os.path.dirname(__file__), "..", "src", "datos_r024.json"), encoding="utf8"))
E0, M, TOL = D["ejemplo"], D["manejo"], D["tolerancia_min"]

def sube(v, g):                       # v aumentado g %, a entero, la mitad hacia arriba (con fracciones exactas)
    return math.floor(Fr(v * (100 + g), 100) + Fr(1, 2))

def espera(lam, mu):                  # minutos en la fila: personas promedio en la fila (cadena de estados) entre la tasa de llegada (Little)
    if lam >= mu: return None
    r = lam / mu; p = 1 - r; lq = 0.0; n = 1; pn = p * r
    while pn > 1e-18 or n < 50:
        n += 1; pn *= r; lq += (n - 1) * pn
        if n > 200000: break
    return lq / lam * 60 if lam else 0.0

def ruta(e, s, tr, H):
    man = M["min_100"] * math.exp(M["exponente"] * math.log(e / 100)) * (100 + tr) / 100
    tot = man + e * s; cap = H * 60
    return {"h": tot / 60, "queda": 0.0 if tot <= cap + 1e-7 else e - cap / (tot / e)}

def caso(g, x, F, C, n, E, s, tr, H):
    n = min(n, C - 1); A, EN = sube(n, g), sube(E, g); tot = E0["furgones_base"] * EN
    w0 = 60 * n / (C * (C - n)); lim = w0 + TOL
    # mínimo k: 60·A <= lim·m·(m − A), con m = C + k  →  m >= (A + sqrt(A² + 240·A/lim)) / 2
    m = (A + math.sqrt(A * A + 240 * A / lim)) / 2; k = max(0, math.ceil(m - C - 1e-9))
    Rx = D["rangos"]["refuerzo_h"][1]; RF = D["rangos"]["furgones"]
    Fm = next((f for f in range(RF[0], RF[1] + 1) if ruta(tot / f, s, tr, H)["queda"] == 0.0), None)
    return {"A": A, "EN": EN, "w": [espera(n, C), espera(A, C), espera(A, C + x)],
            "h": [ruta(E, s, 0, H)["h"], ruta(EN, s, tr, H)["h"], ruta(tot / F, s, tr, H)["h"]],
            "q": [ruta(E, s, 0, H)["queda"], ruta(EN, s, tr, H)["queda"], ruta(tot / F, s, tr, H)["queda"]],
            "xMin": k if k <= Rx else None, "FMin": Fm}

if __name__ == "__main__":
    out = []
    for g, x, F, (C, n), E, s, tr, H in itertools.product((0, 5, 15, 25, 40, 45, 60, 100), (0, 3, 5, 12), (2, 3, 5), ((20, 13), (10, 9), (40, 39), (30, 12), (12, 1)), (60, 100, 150), (1, 3, 5.5), (0, 20, 60), (9, 6.5)):
        out.append([[g, x, F, C, n, E, s, tr, H], caso(g, x, F, C, n, E, s, tr, H)])
    print(json.dumps({"base": caso(E0["sube_pct"], E0["refuerzo_h"], E0["furgones"], E0["atiende_h"], E0["llegan_normal_h"], E0["entregas_normal"], E0["min_por_entrega"], E0["trafico_pct"], E0["jornada_h"]), "rejilla": out}))
