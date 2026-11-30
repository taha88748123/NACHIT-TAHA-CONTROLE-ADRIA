# Rapport LaTeX

Rapport rédigé en LaTeX et compilé avec **Tectonic** (XeLaTeX).

## Fichiers

- `rapport-projet.tex` — source principal
- `assets/enset-logo.png` — logo ENSET de la page de garde
- `rapport-projet.pdf` — PDF compilé

Les captures d'écran et le diagramme sont référencés depuis :
- `../../screenshots/`
- `../../architecture/`

## Compilation

```bash
tectonic -X compile rapport-projet.tex
```

ou avec une distribution TeX Live / MiKTeX :

```bash
xelatex rapport-projet.tex
xelatex rapport-projet.tex
```

La page de garde reprend la mise en page ENSET de « Page de Garde PI 2026 »
avec une variante **Contrôle** : ni encadrant, ni date de soutenance.
