#!/usr/bin/env python3
"""Descarga las imágenes y PDF del sitio actual de LUMAT a la carpeta archivos/.
Uso:  python descargar_archivos.py        (desde esta misma carpeta, con internet)
Solo usa la biblioteca estándar de Python 3. Se puede ejecutar varias veces: omite lo que ya descargó."""
import os, sys, ssl, time, urllib.request, urllib.parse
from concurrent.futures import ThreadPoolExecutor

AQUI = os.path.dirname(os.path.abspath(__file__))
UA = {"User-Agent": "Mozilla/5.0 (descarga de archivos del sitio LUMAT)"}

def leer():
    with open(os.path.join(AQUI, "lista_archivos.txt"), encoding="utf-8") as f:
        return [l.rstrip("\n").split("\t") for l in f if "\t" in l]

def bajar(par):
    rel, url = par
    destino = os.path.join(AQUI, *rel.split("/"))
    if os.path.exists(destino) and os.path.getsize(destino) > 0:
        return rel, "ya estaba", None
    os.makedirs(os.path.dirname(destino), exist_ok=True)
    partes = urllib.parse.urlsplit(url)
    url_ok = urllib.parse.urlunsplit((partes.scheme, partes.netloc, urllib.parse.quote(urllib.parse.unquote(partes.path), safe="/%()"), partes.query, ""))
    ultimo = None
    for intento in range(3):
        try:
            with urllib.request.urlopen(urllib.request.Request(url_ok, headers=UA), timeout=40) as r, open(destino + ".tmp", "wb") as out:
                out.write(r.read())
            os.replace(destino + ".tmp", destino)
            return rel, "descargado", None
        except Exception as ex:
            ultimo = ex; time.sleep(1.5)
    if os.path.exists(destino + ".tmp"): os.remove(destino + ".tmp")
    return rel, "ERROR", str(ultimo)

def main():
    pares = leer()
    print(f"{len(pares)} archivos en la lista...")
    nuevos = viejos = 0; fallos = []
    with ThreadPoolExecutor(max_workers=6) as ex:
        for i, (rel, estado, err) in enumerate(ex.map(bajar, pares), 1):
            if estado == "descargado": nuevos += 1
            elif estado == "ya estaba": viejos += 1
            else: fallos.append((rel, err))
            if i % 20 == 0 or i == len(pares): print(f"  {i}/{len(pares)}")
    print(f"\nListo: {nuevos} descargados, {viejos} ya estaban, {len(fallos)} con error.")
    for rel, err in fallos: print("  - no se pudo:", rel, "|", err)
    if fallos:
        print("\nLos que fallaron suelen ser enlaces que ya no existen en el sitio actual. Puedes volver a ejecutar el script.")
        sys.exit(1)

if __name__ == "__main__":
    main()
