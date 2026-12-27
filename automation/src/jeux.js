/**
 * Mini-jeux des Ravitaillements — Case Départ
 *
 * Quatre familles, enquête et dessin caché (logigraphe). Chaque jeu est résolu ici :
 * un jeu à plusieurs solutions arrête la fabrication. Aucune dépendance npm, utilisable dans un nœud Code n8n.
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

  function permutations(liste) {
    if (liste.length < 2) return [liste];
    return liste.reduce(function (toutes, x, i) {
      return toutes.concat(permutations(liste.slice(0, i).concat(liste.slice(i + 1))).map(function (p) { return [x].concat(p); }));
    }, []);
  }

  /**
   * Quatre familles de quatre mots, mélangés selon la graine.
   * `aussi` liste les pièges : des mots d'une autre famille qui iraient aussi dans celle-ci.
   *
   * @param {{nom:string, mots:string[], aussi:string[]}[]} familles
   */
  function quatreFamilles(familles, graine) {
    var mots = familles.reduce(function (tous, f) { return tous.concat(f.mots); }, []);
    var restes = familles.map(function () { return 4; });
    // Compte les façons de ranger les seize mots : il n'en faut qu'une.
    var facons = (function range(n) {
      if (n === mots.length) return 1;
      return familles.reduce(function (total, f, k) {
        if (!restes[k] || f.mots.concat(f.aussi).indexOf(mots[n]) === -1) return total;
        restes[k]--;
        total += range(n + 1);
        restes[k]++;
        return total;
      }, 0);
    })(0);
    if (mots.length !== 16 || facons !== 1) throw new Error('Quatre familles : ' + facons + ' solutions pour « ' + graine + ' ».');
    return { mots: Prng.createRng(graine + '-familles').shuffle(mots) };
  }

  /**
   * Toutes les solutions d'une enquête : chaque suspect a un objet et un lieu, tous différents.
   * Une règle [signe, a, b] dit si a et b vont ensemble (« = ») ou non (« != »).
   */
  function solutionsEnquete(enquete, indices) {
    var trouvees = [];
    permutations(enquete.objets).forEach(function (objets) {
      permutations(enquete.lieux).forEach(function (lieux) {
        function rang(nom) {
          return Math.max(enquete.suspects.indexOf(nom), objets.indexOf(nom), lieux.indexOf(nom));
        }
        var tient = indices.every(function (indice) {
          var r = indice.regle;
          return (rang(r[1]) === rang(r[2])) === (r[0] === '=');
        });
        if (tient) trouvees.push(enquete.suspects.map(function (nom, i) { return { suspect: nom, objet: objets[i], lieu: lieux[i] }; }));
      });
    });
    return trouvees;
  }

  /** @returns {{solution: {suspect:string, objet:string, lieu:string}[], coupable: object}} */
  function resoutEnquete(enquete) {
    var solutions = solutionsEnquete(enquete, enquete.indices);
    if (solutions.length !== 1) throw new Error('« ' + enquete.titre + ' » : ' + solutions.length + ' solutions.');
    return {
      solution: solutions[0],
      coupable: solutions[0].filter(function (s) { return s.objet === enquete.preuve[1]; })[0]
    };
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

  return { quatreFamilles: quatreFamilles, solutionsEnquete: solutionsEnquete, resoutEnquete: resoutEnquete, dessinCache: dessinCache };
});
