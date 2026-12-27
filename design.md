# design.md : Case Départ

Référence unique du site. Remplace la DA « minimalisme industriel » (bleu nuit, blanc, doré). Toute valeur (couleur, taille, espace, rayon, durée) vient de `styles/tokens.css`. Exceptions : points de rupture et dimensions propres à un seul dessin.

## 1. Intention

**Le site est une couverture de carnet géante.** Les couvertures imprimées portent déjà l'identité : aplat pastel, encre foncée de la même famille, grille aux coins arrondis, dessins au feutre dans les marges, titre en Anton. Le site reprend ces cinq éléments et rien d'autre.

Moderne, jeune, accueillant : on joue dès le premier écran, sans compte.

Interdits : dégradés, ombres portées, petites capitales espacées, étiquettes entre crochets, numérotation décorative (01, 02), emojis.

## 2. Couleurs

Une section = un **ton**, soit un couple fond et encre. Jamais deux tons dans un même bloc, jamais deux blocs voisins du même ton.

| Classe | Fond | Encre | Contraste | Usage |
|---|---|---|---|---|
| `.ton-rose` | `#FFB9F0` | `#A30F1E` | 5,1 | Marque, hero |
| `.ton-rouge` | `#A30F1E` | `#FFB9F0` | 5,1 | Bandeau, pied de page |
| `.ton-peche` | `#FFC48C` | `#7A2A00` | 6,3 | Catalogue, Halloween |
| `.ton-citron` | `#FFE45C` | `#5A3300` | 8,6 | Jeu, chrono |
| `.ton-menthe` | `#A9ECCB` | `#0B4A33` | 7,6 | Conseils, avantages |
| `.ton-ciel` | `#B4DCFF` | `#143A94` | 7,1 | Mode d'emploi |
| `.ton-lilas` | `#D8C8FF` | `#44208C` | 7,4 | Multi-thèmes, Pass Podium |

Sur fond blanc : texte `--encre`, texte secondaire `--encre-douce`, titres et actions `--rouge`, surfaces `--voile`. Les boutons prennent seuls le ton du bloc qui les contient.

Thèmes : `--theme-x` / `--theme-x-ink`, déclarés dans `lib/themes.ts`. Nouveau thème = deux tokens, une ligne dans `lib/themes.ts`, une ligne dans `DESSINS` (`components/ThemeCover.tsx`).

## 3. Typographie

| Rôle | Police |
|---|---|
| Titres, wordmark, gros chiffres | Anton, capitales, interlignage 1,2 (les accents ne doivent pas toucher la ligne du dessus) |
| Tout le reste | Bricolage Grotesque, 400 et 600, casse normale |

Les deux sont chargées par `next/font`. L'ancienne BDO Grotesk n'existe pas sur Google Fonts et ne s'affichait pas.

## 4. Formes

- Blocs : `.bloc`, rayon `--radius-l`, marge `--bord` autour. Le rayon vient de la grille des couvertures.
- Actions : pilules (`--radius-pill`). Lignes de liste : `--radius-m` sur `--voile`.
- Grille de sudoku : filets fins, repère 3×3 épais, coins arrondis.

## 5. Dessins

`components/Doodle` prend la couleur du texte.
- Découpés dans les vraies couvertures (`public/doodles/*.webp`) : Noël et Halloween.
- Au trait (SVG) avec le filtre `#main-levee` : cœur, œuf, note, crayon, tasse, chrono, coupe, gomme.

Un dessin ne passe jamais sous un texte ou un bouton.

## 6. Mouvement

| Effet | Où |
|---|---|
| Tremblé à deux poses (`tremble`) | Dessins du hero, panier vide |
| Lettres qui montent | Titres (`Split`) |
| Texte qui s'allume au scroll | Manifeste (`ScrollText`) |
| Couverture qui se redresse | Survol des cartes produit |
| Chiffres qui sautent en vague | Mini-sudoku terminé |

Tout est coupé en `prefers-reduced-motion`. Pas de preloader : la page s'affiche tout de suite.

## 7. Ton éditorial

Tutoiement. Phrases courtes. Humour de comptoir, jamais moqueur.
- Les niveaux sont des allures de course : Échauffement, Sprint, Marathon.
- Les pauses coloriage et « tirage astro » sont des « ravitaillements ».
- Les faux avis sont clairement signalés comme fictifs.

Référence visuelle : `/styleguide`.
