#!/usr/bin/env python3
"""Copie le module de index.html dans code/jeu.js, avec les MEMES numeros de ligne.
code/jeu.js sert a l'index Graphify seulement : le jeu ne le charge pas. A relancer avant chaque envoi."""
import pathlib, sys
r = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else pathlib.Path(__file__).resolve().parent.parent)
L = (r/'index.html').read_text(encoding='utf-8').split('\n')
a = next(i for i, l in enumerate(L) if l.startswith('<script type="module">'))
b = next(i for i in range(a+1, len(L)) if L[i].startswith('</script>'))
out = [''] * (a+1) + L[a+1:b]
out[0] = '// GENERE depuis index.html par outils/extraire.py : ne pas modifier. Ligne N ici = ligne N de index.html.'
(r/'code').mkdir(exist_ok=True)
(r/'code'/'jeu.js').write_text('\n'.join(out) + '\n', encoding='utf-8')
print('code/jeu.js', b-a-1, 'lignes')
