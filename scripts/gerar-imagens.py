"""Gera as imagens em pixel art do site com o kit da skill pixel-identity.

Uso: python scripts/gerar-imagens.py [pasta-da-skill]
Saída: public/img/pixel/ (peças e cenas) e public/og.png
"""
import os
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
SKILL = Path(sys.argv[1]) if len(sys.argv) > 1 else Path.home() / ".claude/skills/pixel-identity"
os.environ["PIXEL_TEMA"] = "claro"
sys.path.insert(0, str(SKILL))

import numpy as np  # noqa: E402
from pixel import (AMBAR, DADO, GRAFITE, SINAL, TEXTO, apoiar, camada, carregar,  # noqa: E402
                   paste, save_gif, save_png, tela, text)

SAIDA = RAIZ / "public/img/pixel"
DX, DY = 86, 43                       # distância entre duas bases vizinhas na malha isométrica
MARGEM = 8


def base_vazia():
    """Só a base de concreto, com o contorno tracejado de uma máquina que saiu dali."""
    im = camada("tabela").copy()
    chao = np.zeros_like(im)
    ys, xs = np.mgrid[0:im.shape[0], 0:im.shape[1]]
    dx = np.abs(xs - 69.5); meio = 68
    topo = np.abs(ys - meio) <= (69 - dx) * .5
    lado = (dx <= 69) & (ys > meio + (69 - dx) * .5) & (ys <= meio + (69 - dx) * .5 + 12)
    chao[topo] = (*GRAFITE[8], 255)
    chao[lado & (xs < 69.5)] = (*GRAFITE[6], 255); chao[lado & (xs >= 69.5)] = (*GRAFITE[5], 255)
    marca = np.abs(np.abs(ys - meio) + dx * .5 - 18) < 1.1
    chao[marca & ((xs // 6) % 2 == 0)] = (*SINAL[1], 255)
    m = chao[..., 3] > 0; b = np.zeros_like(m)
    b[1:] |= m[:-1]; b[:-1] |= m[1:]; b[:, 1:] |= m[:, :-1]; b[:, :-1] |= m[:, 1:]
    chao[b & ~m] = (*GRAFITE[0], 255)
    return chao


def peca(nome):
    return base_vazia() if nome == "vazia" else carregar(nome)


def cena(pecas, ligacoes, t=None):
    """pecas: [(nome, i, j)]; i anda para baixo e à direita, j para baixo e à esquerda.
    ligacoes: [(origem, destino)] pelos índices. t (0 a 1) posiciona o dado em movimento."""
    ims = [peca(n) for n, _, _ in pecas]
    pos = [((i - j) * DX, (i + j) * DY) for _, i, j in pecas]
    x0 = min(x - im.shape[1] // 2 for (x, _), im in zip(pos, ims)) - MARGEM
    x1 = max(x + im.shape[1] // 2 for (x, _), im in zip(pos, ims)) + MARGEM
    y0 = min(y - im.shape[0] for (_, y), im in zip(pos, ims)) - MARGEM
    y1 = max(y for _, y in pos) + MARGEM
    quadro = np.zeros((y1 - y0, x1 - x0, 4), np.uint8)
    pos = [(x - x0, y - y0) for x, y in pos]
    centro = [(x, y - 47) for x, y in pos]            # meio do topo da base
    for n, (a, b) in enumerate(ligacoes):
        (ax, ay), (bx, by) = centro[a], centro[b]
        passos = max(abs(bx - ax) // 2, 1)
        for k in range(passos + 1):
            x = ax + (bx - ax) * k // passos; y = ay + 6 + (by - ay) * k // passos
            quadro[y:y + 2, x:x + 2] = (*GRAFITE[5], 255)
        # o dado aparece no vão entre as bases
        f = .5 if t is None else .40 + .20 * ((t + n / max(len(ligacoes), 1)) % 1)
        x = int(ax + (bx - ax) * f); y = int(ay + 6 + (by - ay) * f)
        dado = (x, y)
        ligacoes_dados.append(dado)
    ordem = sorted(range(len(pecas)), key=lambda k: pos[k][1])
    for k in ordem: apoiar(quadro, ims[k], *pos[k])
    for x, y in ligacoes_dados:
        quadro[y - 4:y + 5, x - 4:x + 5] = (*GRAFITE[0], 255)
        quadro[y - 3:y + 4, x - 3:x + 4] = (*AMBAR[2], 255)
    ligacoes_dados.clear()
    return quadro


ligacoes_dados = []

HERO = ([("banco", 0, 0), ("motor", 1, 0), ("lakehouse", 2, 0), ("monitor", 2, 1)], [(0, 1), (1, 2), (2, 3)])
CENAS = {
    "genie": ([("ouro", 1, 0), ("pc", 0, 1), ("motor", 1, 1)], [(0, 2), (1, 2)]),
    "replicacao": ([("pc", 0, 0), ("motor", 1, 0), ("tabela", 2, 0)], [(0, 1), (1, 2)]),
    "spot": ([("banco", 0, 0), ("vazia", 1, 0), ("banco", 0, 1), ("motor", 1, 1)], [(2, 3)]),
    "validacao": ([("tabela", 1, 0), ("tabela", 0, 1), ("monitor", 1, 1)], [(0, 2), (1, 2)]),
    # Projetos pessoais: esquerda, frente e direita, nessa ordem
    "cinestream": ([("banco", 0, 1), ("lakehouse", 1, 1), ("monitor", 1, 0)], [(0, 1), (1, 2)]),
    "nexus": ([("antena", 0, 1), ("motor", 1, 1), ("lakehouse", 1, 0)], [(0, 1), (1, 2)]),
    "rosetta": ([("pc", 0, 1), ("motor", 1, 1), ("tabela", 1, 0)], [(0, 1), (1, 2)]),
    "mlflow": ([("ouro", 0, 1), ("motor", 1, 1), ("antena", 1, 0)], [(0, 1), (1, 2)]),
    "documentacao": ([("motor", 0, 0), ("monitor", 1, 0), ("monitor", 0, 1)], [(0, 1), (0, 2)]),
}
PECAS = ["pc", "banco", "motor", "monitor", "tabela", "ouro"]


if __name__ == "__main__":
    SAIDA.mkdir(parents=True, exist_ok=True)
    for n in PECAS: save_png(carregar(n), SAIDA / f"{n}.png", 2)
    save_png(base_vazia(), SAIDA / "vazia.png", 2)
    for n, (p, l) in CENAS.items(): save_png(cena(p, l), SAIDA / f"cena-{n}.png", 2)
    save_png(cena(*HERO), SAIDA / "hero.png", 2)
    save_gif([cena(*HERO, t=i / 12) for i in range(12)], SAIDA / "hero.gif", 2, 110)

    og = tela(600, 315, None, 0); s = cena(*HERO)
    paste(og, s, 600 - s.shape[1] - 14, (315 - s.shape[0]) // 2)
    text(og, (34, 118), "ALLAN", TEXTO, 7); text(og, (34, 184), "DATA ENGINEER", DADO, 2)
    save_png(og, RAIZ / "public/og.png", 2)
    from PIL import Image
    for f in sorted(SAIDA.iterdir()): print(f.name, Image.open(f).size, f.stat().st_size)
