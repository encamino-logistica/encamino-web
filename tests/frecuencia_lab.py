#!/usr/bin/env python3
"""Reel 23 · Frecuencia contra costo: cálculo independiente del laboratorio, solo con la biblioteca estándar.

No usa el código de JavaScript. Cada esquema se arma desde su definición, con fracciones exactas:
  · separadas: cada zona recibe f_sep = máx(f, ⌈V/Q⌉) visitas; S = N · f_sep salidas, una zona por salida;
  · juntas con n salidas: cada salida atiende a las N zonas; carga = N · V / n;
  · juntas con las mismas salidas: n = S.
km de una salida: separada 2d + l; junta 2d + N·l + (N − 1)·e. Costo: por viaje = salidas; por km = km + F · salidas.
El punto de quiebre (tarifa por km) se busca por bisección sobre la diferencia de costos, no con la fórmula cerrada del laboratorio,
con tus salidas juntas si caben y cumplen la frecuencia (si no, con el mínimo que sí).
El mínimo de salidas juntas se busca probando n = 1, 2, 3… hasta que cumpla la frecuencia y quepa en el camión.

Uso: python3 tests/frecuencia_lab.py            → la rejilla de casos en JSON (una lista por caso)
     python3 tests/frecuencia_lab.py guion      → solo el caso del reel, con nombres
"""
import json
import sys
from fractions import Fraction as Fr
from itertools import product

V_CARRETERA, V_LOCAL = 70, 30  # km/h, supuestos del laboratorio (datos_r023.json)


def ceil_fr(x):
    x = Fr(x)
    return -((-x.numerator) // x.denominator)


def esquema(tipo, N, salidas, V, Q, d, l, e, F, tar, H):
    junta = tipo != "sep"
    visitas = Fr(salidas) if junta else Fr(salidas, N)
    carga = Fr(N * V, salidas) if junta else Fr(V) / visitas
    local = N * l + (N - 1) * e if junta else l
    km = salidas * (2 * d + local)
    horas = Fr(2 * d, V_CARRETERA) + Fr(local, V_LOCAL)
    costo = Fr(salidas) if tar == "viaje" else Fr(km) + F * salidas
    return dict(salidas=salidas, visitas=visitas, carga=carga, ocup=carga / Q, km=Fr(km), horas=horas, costo=costo,
                cabe=carga <= Q, jornada=horas <= Fr(H))


def costo_km(N, salidas, junta, d, l, e, F):
    local = N * l + (N - 1) * e if junta else l
    return salidas * (2 * d + local) + F * salidas


def quiebre(N, S, n, l, e, F):
    """La distancia más chica desde la que juntar (n salidas) cuesta menos que separadas (S), por bisección."""
    if n >= S:
        return None
    dif = lambda d: costo_km(N, n, True, d, l, e, F) - costo_km(N, S, False, d, l, e, F)  # < 0: juntar conviene
    if dif(Fr(0)) < 0:
        return Fr(0)
    lo, hi = Fr(0), Fr(1)
    while dif(hi) >= 0:
        hi *= 2
    for _ in range(80):
        mid = (lo + hi) / 2
        if dif(mid) < 0:
            hi = mid
        else:
            lo = mid
    return (lo + hi) / 2


def caso(z, d, V, Q, f, l, e, F, H, tar, n=None):
    N = int(z)
    f_sep = max(f, ceil_fr(Fr(V, Q)))
    S = N * f_sep
    n_min = 1
    while not (n_min >= f and Fr(N * V, n_min) <= Q):
        n_min += 1
    if n is None:
        n = min(20, n_min)
    sep = esquema("sep", N, S, V, Q, d, l, e, F, tar, H)
    men = esquema("menos", N, n, V, Q, d, l, e, F, tar, H)
    mis = esquema("mismas", N, S, V, Q, d, l, e, F, tar, H)
    for x in (sep, men, mis):
        x["visPct"] = (x["visitas"] / f_sep - 1) * 100
        x["costoPct"] = (x["costo"] / sep["costo"] - 1) * 100
        x["kmPct"] = (x["km"] / sep["km"] - 1) * 100
        x["freq"] = x["visitas"] >= f
        x["ok"] = x["cabe"] and x["freq"] and x["jornada"]
    ref_ok = esquema("menos", N, n_min, V, Q, d, l, e, F, tar, H)["jornada"]
    score = min(Fr(100), Fr(100 * n_min, n)) if (men["ok"] and ref_ok) else Fr(0)
    # el quiebre: con tus salidas si caben y cumplen la frecuencia; si no, con el mínimo que sí
    nq = n if (men["cabe"] and men["freq"]) else min(20, n_min)
    return dict(N=N, n=n, nMin=n_min, fSep=f_sep, S=S, sep=sep, men=men, mis=mis, quiebre=quiebre(N, S, nq, l, e, F), score=score)


CAMPOS = ["salidas", "visitas", "carga", "ocup", "km", "horas", "costo", "visPct", "costoPct", "kmPct"]
BOOL = ["cabe", "freq", "jornada", "ok"]


def plano(c):
    """Un caso en una lista plana de números (float) y banderas (0/1), en orden fijo."""
    o = [c["N"], c["n"], c["nMin"], int(c["fSep"]), c["S"], float(c["score"]), (-1.0 if c["quiebre"] is None else float(c["quiebre"]))]
    for k in ("sep", "men", "mis"):
        x = c[k]
        o += [float(x[m]) for m in CAMPOS] + [1 if x[b] else 0 for b in BOOL]
    return o


REJILLA = dict(z=["2", "3"], d=[10, 40, 150, 400], V=[1, 12, 20, 40], Q=[4, 10, 34], f=[1, 2, 5], l=[0, 20, 60], e=[0, 15],
               F=[0, 100], H=[6, 9], tar=["viaje", "km"], n=[None, 3])


def rejilla():
    ks = list(REJILLA)
    for vals in product(*[REJILLA[k] for k in ks]):
        yield dict(zip(ks, vals))


if __name__ == "__main__":
    if len(sys.argv) > 1 and sys.argv[1] == "guion":
        c = caso("2", 150, 12, 10, 2, 20, 15, 0, 9, "viaje")
        k = caso("2", 150, 12, 10, 2, 20, 15, 0, 9, "km")
        print(json.dumps(dict(
            separadas=dict(salidas=c["S"], visitas=float(c["sep"]["visitas"]), ocup=float(c["sep"]["ocup"]), km=float(c["sep"]["km"])),
            menos=dict(salidas=c["n"], visitas=float(c["men"]["visitas"]), ocup=float(c["men"]["ocup"]), km=float(c["men"]["km"]),
                       costo_viaje_pct=float(c["men"]["costoPct"]), km_pct=float(k["men"]["costoPct"])),
            mismas=dict(salidas=c["S"], visitas=float(c["mis"]["visitas"]), costo_viaje_pct=float(c["mis"]["costoPct"]), km_pct=float(k["mis"]["costoPct"])),
            quiebre_km=float(k["quiebre"]))))
    else:
        print(json.dumps(dict(rejilla=REJILLA, casos=[plano(caso(**p)) for p in rejilla()]), separators=(",", ":")))
