#!/usr/bin/env python3
"""Reel 22 · réplica en Python del motor del laboratorio ?reel=22 (EC.pgSim en src/core.js), para probar JS contra Python.

Motor de demanda: el de ~/encamino/insumos/poligonos/sim_poligonos.py
    lam = media · semana[d] · max(0, Normal(1, cv));  paradas = Poisson(lam)      (por polígono y día)
con el mismo generador portátil que el JS (mulberry32 = EC.rngFrom), Box–Muller y Poisson (Knuth < 30, PTRS de Hörmann ≥ 30),
así que con la misma semilla las paradas salen iguales.

La capacidad de la CADENA se calcula aquí por FUERZA BRUTA (todos los tramos de la vuelta: ⌈Σ/(L+1)⌉), una implementación
independiente de la búsqueda binaria + Kadane del JS. Zona fija: el máximo del día; sin fronteras: ⌈total/K⌉.
Capacidad del modo = la del día en la posición ⌈98 %·días⌉ (cubre el 98 % de los días).

Uso: python3 tests/sim_poligonos_lab.py K:cv [K:cv ...]   → JSON en la salida estándar.
Lee las cifras de src/datos_r022.json (el mismo archivo que usa el laboratorio). Sin numpy: solo biblioteca estándar.
"""
import json, math, os, sys

AQUI = os.path.dirname(os.path.abspath(__file__))
D = json.load(open(os.path.join(AQUI, "..", "src", "datos_r022.json"), encoding="utf8"))
S = D["sim"]
M32 = 0xFFFFFFFF


def imul(a, b):
    return ((a & M32) * (b & M32)) & M32


def rng_from(seed):
    """mulberry32, idéntico a rngFrom de src/core.js."""
    st = [seed & M32]

    def r():
        a = (st[0] + 0x6D2B79F5) & M32
        st[0] = a
        t = imul(a ^ (a >> 15), 1 | a)
        t = ((t + imul(t ^ (t >> 7), 61 | t)) & M32) ^ t
        return ((t ^ (t >> 14)) & M32) / 4294967296.0
    return r


def normal(r):
    u1 = 1 - r(); u2 = r()
    return math.sqrt(-2 * math.log(u1)) * math.cos(2 * math.pi * u2)


def lgam(x):
    s = 0.0
    while x < 7:
        s -= math.log(x); x += 1
    z = 1 / (x * x)
    return s + (x - 0.5) * math.log(x) - x + 0.9189385332046728 + (1 / x) * (1 / 12 - z * (1 / 360 - z * (1 / 1260 - z / 1680)))


def poisson(lam, r):
    if not lam > 0:
        return 0
    if lam < 30:
        L = math.exp(-lam); k = 0; p = 1.0
        while True:
            p *= r()
            if p <= L:
                return k
            k += 1
    sl = math.sqrt(lam); ll = math.log(lam); b = 0.931 + 2.53 * sl; a = -0.059 + 0.02483 * b
    ia = 1.1239 + 1.1328 / (b - 3.4); vr = 0.9277 - 3.6224 / (b - 2)
    while True:
        U = r() - 0.5; V = r(); us = 0.5 - abs(U)
        if not us > 0:
            continue
        k = math.floor((2 * a / us + b) * U + lam + 0.43)
        if us >= 0.07 and V <= vr:
            return k
        if k < 0 or (us < 0.013 and V > us):
            continue
        if math.log(V) + math.log(ia) - math.log(a / (us * us) + b) <= -lam + k * ll - lgam(k + 1):
            return k


def cadena_req(x):
    """fuerza bruta: el menor c con Σ(tramo) ≤ c·(L+1) en todo tramo de la vuelta y total ≤ K·c."""
    K = len(x); tot = sum(x); req = -(-tot // K)
    for i in range(K):
        s = 0
        for L in range(1, K):
            s += x[(i + L - 1) % K]
            q = -(-s // (L + 1))
            if q > req:
                req = q
    return req


def sim(K, cvp):
    dias = S["dias"]; sem = S["semana"]; media = S["media"]; cv = cvp / 100
    r = rng_from(S["semilla"])
    filas = []
    for d in range(dias):
        f = sem[d % len(sem)]
        x = []
        for z in range(K):
            lam = media * f * max(0.0, 1 + cv * normal(r))
            x.append(poisson(lam, r))
        filas.append(x)
    req = {"fija": [max(x) for x in filas], "libre": [-(-sum(x) // K) for x in filas], "cadena": [cadena_req(x) for x in filas]}
    idx = math.ceil(S["cobertura_pct"] * dias / 100) - 1
    cs = {m: sorted(v)[idx] for m, v in req.items()}
    return {"K": K, "cv": cvp, "cs": cs, "extra_pct": {m: (cs[m] / cs["libre"] - 1) * 100 for m in cs},
            "suma_paradas": sum(sum(x) for x in filas), "primer_dia": filas[0][:5]}


if __name__ == "__main__":
    out = []
    for a in sys.argv[1:] or ["35:15"]:
        K, cv = a.split(":")
        out.append(sim(int(K), int(cv)))
    print(json.dumps(out, ensure_ascii=False))
