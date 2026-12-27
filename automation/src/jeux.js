/**
 * Mini-jeux des Ravitaillements — Case Départ
 *
 * Mots mêlés, dessin caché (logigraphe) et labyrinthe, tirés d'une graine :
 * même graine, même jeu. Aucune dépendance npm, utilisable dans un nœud Code n8n.
 */

(function (factory) {
  // En local via require ; dans n8n, qui ne résout pas les chemins relatifs, via globalThis.
  function load(localPath, globalName) {
    try {
      return require(localPath);
    } catch (error) {
      return globalThis[globalName];
    }
  }
  var api = factory(load('./prng.js', 'CaseDepartPrng'));
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  globalThis.CaseDepartJeux = api;
})(function (Prng) {
  'use strict';

  // Droite, bas et les deux diagonales, puis les mêmes à l'envers.
  var DIRECTIONS = [[0, 1], [1, 0], [1, 1], [-1, 1], [0, -1], [-1, 0], [-1, -1], [1, -1]];

  /** Lettres d'un mot telles qu'elles sont écrites dans la grille. */
  function lettres(mot) {
    return mot.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/œ/gi, 'OE').toUpperCase().replace(/[^A-Z]/g, '');
  }

  function cases(depart, direction, longueur) {
    return Array.from({ length: longueur }, function (_, i) {
      return [depart[0] + direction[0] * i, depart[1] + direction[1] * i];
    });
  }

  /** Toutes les places où un mot se lit dans la grille. */
  function occurrences(grille, mot) {
    var trouvees = [];
    grille.forEach(function (ligne, l) {
      ligne.forEach(function (_, c) {
        DIRECTIONS.forEach(function (d) {
          var lu = cases([l, c], d, mot.length).map(function (p) { return (grille[p[0]] || [])[p[1]]; });
          if (lu.join('') === mot) trouvees.push(cases([l, c], d, mot.length));
        });
      });
    });
    return trouvees;
  }

  /** @returns {{taille:number, grille:string[][], mots:{mot:string, cases:number[][]}[]}} */
  function motsMeles(mots, graine, taille) {
    taille = taille || 14;
    for (var essai = 0; essai < 200; essai++) {
      var rng = Prng.createRng(graine + '-mots-' + essai);
      var grille = Array.from({ length: taille }, function () { return new Array(taille).fill(''); });
      var ranges = mots.slice().sort(function (a, b) { return lettres(b).length - lettres(a).length; });
      var places = ranges.every(function (mot) {
        var texte = lettres(mot);
        for (var t = 0; t < 300; t++) {
          var ici = cases([rng.int(0, taille - 1), rng.int(0, taille - 1)], rng.pick(DIRECTIONS), texte.length);
          var libre = ici.every(function (p, i) {
            var deja = (grille[p[0]] || [])[p[1]];
            return deja === '' || deja === texte.charAt(i);
          });
          if (libre) {
            ici.forEach(function (p, i) { grille[p[0]][p[1]] = texte.charAt(i); });
            return true;
          }
        }
        return false;
      });
      if (!places) continue;

      // Le remplissage reprend les lettres des mots : la grille ne se trahit pas par ses W et ses K.
      var reserve = lettres(mots.join('')).split('');
      grille = grille.map(function (ligne) {
        return ligne.map(function (lettre) { return lettre || rng.pick(reserve); });
      });
      var solutions = mots.map(function (mot) { return { mot: mot, cases: occurrences(grille, lettres(mot)) }; });
      if (solutions.every(function (s) { return s.cases.length === 1; })) {
        return {
          taille: taille,
          grille: grille,
          mots: solutions.map(function (s) { return { mot: s.mot, cases: s.cases[0] }; })
        };
      }
    }
    throw new Error('Mots mêlés impossibles pour « ' + graine + ' ».');
  }

  /** Suites de cases noires d'une ligne : [1,1,0,1] donne [2,1]. */
  function indices(ligne) {
    var suites = ligne.join('').split('0').filter(Boolean).map(function (s) { return s.length; });
    return suites.length ? suites : [0];
  }

  function colonnes(grille) {
    return grille[0].map(function (_, c) { return grille.map(function (ligne) { return ligne[c]; }); });
  }

  /** Toutes les façons d'écrire une ligne qui respectent ses indices et les cases déjà connues. */
  function possibles(suites, connue) {
    var sorties = [];
    (function pose(i, ligne) {
      if (i === suites.length) {
        while (ligne.length < connue.length) ligne = ligne.concat(0);
        if (ligne.every(function (v, k) { return connue[k] === null || connue[k] === v; })) sorties.push(ligne);
        return;
      }
      var reste = suites.slice(i).reduce(function (s, n) { return s + n + 1; }, -1);
      for (var vide = 0; ligne.length + vide + reste <= connue.length; vide++) {
        var suite = ligne.concat(new Array(vide).fill(0), new Array(suites[i]).fill(1));
        pose(i + 1, i < suites.length - 1 ? suite.concat(0) : suite);
      }
    })(0, []);
    return sorties;
  }

  /** Résout ligne par ligne, sans jamais deviner. null si la logique seule ne suffit pas. */
  function resoutDessin(lignes, cols) {
    var grille = lignes.map(function () { return new Array(cols.length).fill(null); });
    function passe(suites, connue) {
      var toutes = possibles(suites, connue);
      return connue.map(function (v, k) {
        return toutes.length && toutes.every(function (p) { return p[k] === toutes[0][k]; }) ? toutes[0][k] : v;
      });
    }
    for (var avant = ''; avant !== JSON.stringify(grille);) {
      avant = JSON.stringify(grille);
      grille = grille.map(function (ligne, l) { return passe(lignes[l], ligne); });
      grille = colonnes(colonnes(grille).map(function (colonne, c) { return passe(cols[c], colonne); }));
    }
    return avant.indexOf('null') === -1 ? grille : null;
  }

  /** @param {string[]} modele une chaîne par ligne, « # » pour une case noire */
  function dessinCache(modele) {
    var grille = modele.map(function (ligne) {
      return ligne.split('').map(function (c) { return c === '#' ? 1 : 0; });
    });
    var lignes = grille.map(indices);
    var cols = colonnes(grille).map(indices);
    // Résoluble par la seule logique, donc une seule solution.
    if (JSON.stringify(resoutDessin(lignes, cols)) !== JSON.stringify(grille)) {
      throw new Error('Dessin caché : ce modèle ne se résout pas sans deviner.');
    }
    return { grille: grille, lignes: lignes, colonnes: cols };
  }

  /** Trois culs-de-sac hors du chemin, les plus éloignés possible les uns des autres. */
  function etoiles(droite, bas, chemin) {
    var taille = droite.length;
    var fin = taille - 1;
    var pris = [[0, 0], [fin, fin]];
    var impasses = [];
    for (var l = 0; l < taille; l++) {
      for (var c = 0; c < taille; c++) {
        var murs = [droite[l][c], c === 0 || droite[l][c - 1], bas[l][c], l === 0 || bas[l - 1][c]].filter(Boolean).length;
        var surChemin = chemin.some(function (p) { return p[0] === l && p[1] === c; });
        if (murs === 3 && !surChemin) impasses.push([l, c]);
      }
    }
    function ecart(p) {
      return Math.min.apply(null, pris.map(function (q) { return Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]); }));
    }
    for (var n = 0; n < 3; n++) {
      pris.push(impasses.reduce(function (a, b) { return ecart(b) > ecart(a) ? b : a; }));
    }
    return pris.slice(2);
  }

  /**
   * Labyrinthe parfait : un seul chemin de l'entrée (en haut à gauche) à la sortie (en bas à droite).
   * `droite[l][c]` et `bas[l][c]` disent s'il reste un mur de ce côté de la case.
   */
  function labyrinthe(graine, taille) {
    taille = taille || 20;
    var rng = Prng.createRng(graine + '-labyrinthe');
    function plein() { return Array.from({ length: taille }, function () { return new Array(taille).fill(true); }); }
    var droite = plein();
    var bas = plein();
    var vue = plein();
    var pile = [[0, 0]];
    var chemin = null;
    vue[0][0] = false;
    while (pile.length) {
      var ici = pile[pile.length - 1];
      if (!chemin && ici[0] === taille - 1 && ici[1] === taille - 1) chemin = pile.slice();
      var voisines = DIRECTIONS.filter(function (d) { return d[0] === 0 || d[1] === 0; })
        .map(function (d) { return [ici[0] + d[0], ici[1] + d[1]]; })
        .filter(function (p) { return vue[p[0]] && vue[p[0]][p[1]]; });
      if (!voisines.length) {
        pile.pop();
        continue;
      }
      var la = rng.pick(voisines);
      if (la[0] === ici[0]) droite[ici[0]][Math.min(ici[1], la[1])] = false;
      else bas[Math.min(ici[0], la[0])][ici[1]] = false;
      vue[la[0]][la[1]] = false;
      pile.push(la);
    }
    return { taille: taille, droite: droite, bas: bas, chemin: chemin, etoiles: etoiles(droite, bas, chemin) };
  }

  return { lettres: lettres, occurrences: occurrences, motsMeles: motsMeles, dessinCache: dessinCache, labyrinthe: labyrinthe };
});
