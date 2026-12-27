/**
 * Pages « Ravitaillement » : coloriage, tirage, jeux et leurs réponses — Case Départ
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
  var api = factory(
    load('../helpers.js', 'CaseDepartHtmlHelpers'),
    load('./illustrations.js', 'CaseDepartIllustrations')
  );
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  globalThis.CaseDepartPageRavitaillement = api;
})(function (H, I) {
  'use strict';

  /** Texte français : espaces insécables devant la ponctuation double et dans les guillemets. */
  function texte(valeur) {
    return H.escapeHtml(valeur).replace(/ ([?!:;»])/g, '\u00a0$1').replace(/« /g, '«\u00a0').replace(/(\d) (?=\d)/g, '$1\u00a0');
  }

  /** Jeu de lettres en SVG ; avec `solution`, les mots sont surlignés. */
  function svgMots(jeu, solution) {
    var t = jeu.taille * 10;
    return (
      '<svg viewBox="-3 -3 ' + (t + 6) + ' ' + (t + 6) + '" role="img" aria-label="Grille de lettres">' +
      '<rect x="-2" y="-2" width="' + (t + 4) + '" height="' + (t + 4) + '" rx="9" fill="none" stroke="currentColor" stroke-width="1"/>' +
      (solution
        ? jeu.mots.map(function (m) {
            var a = m.cases[0];
            var z = m.cases[m.cases.length - 1];
            return '<path d="M' + (a[1] * 10 + 5) + ' ' + (a[0] * 10 + 5) + 'L' + (z[1] * 10 + 5) + ' ' + (z[0] * 10 + 5) +
              '" stroke="currentColor" stroke-opacity=".28" stroke-width="8" stroke-linecap="round"/>';
          }).join('')
        : '') +
      '<g text-anchor="middle" font-size="6.6">' +
      jeu.grille.map(function (ligne, l) {
        return ligne.map(function (lettre, c) {
          return '<text x="' + (c * 10 + 5) + '" y="' + (l * 10 + 7.4) + '">' + lettre + '</text>';
        }).join('');
      }).join('') +
      '</g></svg>'
    );
  }

  /** Dessin caché : indices autour d'une grille vide, ou dessin rempli si `solution`. */
  function svgDessin(jeu, solution) {
    var n = jeu.grille.length;
    var t = n * 10;
    var marge = solution ? 1 : 10 + 6 * Math.max.apply(null, jeu.lignes.concat(jeu.colonnes).map(function (s) { return s.length; }));
    var svg = '<svg viewBox="' + -marge + ' ' + -marge + ' ' + (t + marge + 1) + ' ' + (t + marge + 1) + '" role="img" aria-label="Dessin caché">';
    jeu.grille.forEach(function (ligne, l) {
      ligne.forEach(function (noire, c) {
        if (solution && noire) svg += '<rect x="' + c * 10 + '" y="' + l * 10 + '" width="10.1" height="10.1" fill="currentColor"/>';
      });
    });
    svg += '<g stroke="currentColor" fill="none">';
    for (var i = 0; i <= n; i++) {
      svg += '<path stroke-width="' + (i % 5 ? 0.3 : 1) + '" d="M' + i * 10 + ' 0V' + t + 'M0 ' + i * 10 + 'H' + t + '"/>';
    }
    svg += '</g>';
    if (!solution) {
      svg += '<g text-anchor="middle" font-size="6">';
      jeu.lignes.forEach(function (suite, l) {
        suite.forEach(function (v, k) {
          svg += '<text x="' + (-5 - 6.4 * (suite.length - 1 - k)) + '" y="' + (l * 10 + 7.2) + '">' + v + '</text>';
        });
      });
      jeu.colonnes.forEach(function (suite, c) {
        suite.forEach(function (v, k) {
          svg += '<text x="' + (c * 10 + 5) + '" y="' + (-3 - 6.4 * (suite.length - 1 - k)) + '">' + v + '</text>';
        });
      });
      svg += '</g>';
    }
    return svg + '</svg>';
  }

  function svgLabyrinthe(section, solution) {
    var jeu = section.jeu;
    var t = jeu.taille * 10;
    // Le départ et l'arrivée sont dessinés hors des murs, l'entrée à gauche et la sortie à droite.
    var marge = solution ? 2 : 26;
    var murs = 'M0 10V' + t + 'H' + t + 'M' + t + ' ' + (t - 10) + 'V0H0';
    jeu.droite.forEach(function (ligne, l) {
      ligne.forEach(function (mur, c) {
        if (mur && c < jeu.taille - 1) murs += 'M' + (c + 1) * 10 + ' ' + l * 10 + 'v10';
        if (jeu.bas[l][c] && l < jeu.taille - 1) murs += 'M' + c * 10 + ' ' + (l + 1) * 10 + 'h10';
      });
    });
    function motif(nom, x, y) {
      return '<g transform="translate(' + x + ' ' + y + ') scale(.24)" fill="none" stroke="currentColor" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">' + I.MOTIFS[nom] + '</g>';
    }
    return (
      '<svg viewBox="' + -marge + ' -2 ' + (t + 2 * marge) + ' ' + (t + 4) + '" role="img" aria-label="Labyrinthe">' +
      '<path d="' + murs + '" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>' +
      (solution
        ? '<path d="M' + jeu.chemin.map(function (p) { return (p[1] * 10 + 5) + ' ' + (p[0] * 10 + 5); }).join('L') +
          '" fill="none" stroke="currentColor" stroke-opacity=".45" stroke-width="4.5" stroke-linejoin="round"/>'
        : motif(section.depart, -26, -6) + motif(section.arrivee, t + 2, t - 18)) +
      '</svg>'
    );
  }

  function quizContenu(section) {
    return (
      '<p class="chapo">Coche, puis file à la fin du carnet : la vraie histoire est souvent meilleure que la réponse.</p>' +
      '<ol class="questions">' +
      section.questions.map(function (q, i) {
        return '<li><b>' + (i + 1) + '</b><p>' + texte(q.affirmation) + '</p><div class="choix"><span>Vrai</span><span>Faux</span></div></li>';
      }).join('') +
      '</ol>'
    );
  }

  function jeuContenu(section) {
    var consigne = {
      mots: 'Douze mots cachés dans tous les sens, même à l\'envers et en diagonale. Une lettre peut servir deux fois. Les accents sont restés au vestiaire.',
      dessin: 'Chaque nombre donne la longueur d\'une suite de cases à noircir, dans l\'ordre. Deux suites sont séparées par au moins une case vide. Un indice : ' + (section.indice || ''),
      labyrinthe: section.consigne
    }[section.kind];
    var svg = section.kind === 'mots' ? svgMots(section.jeu) : section.kind === 'dessin' ? svgDessin(section.jeu) : svgLabyrinthe(section);
    return (
      '<p class="chapo">' + texte(consigne) + '</p><div class="jeu">' + svg + '</div>' +
      (section.kind === 'mots'
        ? '<div class="mots">' + section.jeu.mots.map(function (m) { return '<span>' + H.escapeHtml(m.mot) + '</span>'; }).join('') + '</div>'
        : '') +
      '<div class="anecdote"><h3>Le savais-tu\u00a0?</h3><p>' + texte(section.anecdote) + '</p></div>'
    );
  }

  function jeuPage(carnet, options, section, pageNumber) {
    return H.pageShell(carnet, options, {
      number: pageNumber,
      titre: section.title,
      meta: 'Ravitaillement',
      theme: section.theme,
      className: 'page-ravito page-' + section.kind,
      content: section.kind === 'quiz' ? quizContenu(section) : jeuContenu(section)
    });
  }

  /** Solutions en petit de tous les jeux dessinés du carnet. */
  function miniJeux(sections) {
    var blocs = sections.map(function (s) {
      var svg = s.kind === 'mots' ? svgMots(s.jeu, true) : s.kind === 'dessin' ? svgDessin(s.jeu, true) : svgLabyrinthe(s, true);
      var titre = s.kind === 'dessin' ? 'Le dessin caché : ' + s.nom : s.title;
      return '<div class="mini-jeu"><b>' + texte(titre) + '</b>' + svg + '</div>';
    });
    return '<div class="mini-jeux">' + blocs.join('') + '</div>';
  }

  /** Une page par vrai ou faux ; les jeux dessinés se répartissent dessous. */
  function reponsesPages(carnet, options, startPageNumber) {
    var quiz = carnet.sections.filter(function (s) { return s.kind === 'quiz'; });
    var jeux = carnet.sections.filter(function (s) { return s.jeu; });
    var parPage = Math.ceil(jeux.length / Math.max(quiz.length, 1));
    return (quiz.length ? quiz : [null]).map(function (section, i) {
      return H.pageShell(carnet, options, {
        number: startPageNumber + i,
        titre: 'Réponses des jeux',
        meta: section ? 'Vrai ou faux' : 'Ravitaillement',
        theme: section ? section.theme : carnet.theme,
        className: 'page-reponses',
        content:
          (section
            ? '<ol class="reponses">' + section.questions.map(function (q, k) {
                return '<li><b>' + (k + 1) + '</b><p><strong>' + texte(q.affirmation) + '</strong>' + (q.vrai ? 'Vrai. ' : 'Faux. ') + texte(q.reponse) + '</p></li>';
              }).join('') + '</ol>'
            : '') +
          miniJeux(jeux.slice(i * parPage, (i + 1) * parPage))
      });
    });
  }

  function coloringPage(carnet, options, section, pageNumber) {
    return H.pageShell(carnet, options, {
      number: pageNumber,
      titre: section.title,
      meta: 'Ravitaillement',
      theme: section.theme,
      className: 'page-ravito page-coloriage',
      content:
        '<p class="chapo">' + H.escapeHtml(section.consigne) + '</p>' +
        '<div class="coloriage">' + I.coloriage(section.illustration) + '</div>' +
        '<div class="palette"><span>Tes quatre couleurs</span><i></i><i></i><i></i><i></i></div>'
    });
  }

  /** Le chiffre clé n'est jamais imprimé ici : c'est au joueur de le trouver. */
  function tiragePage(carnet, options, section, pageNumber, numeroGrille) {
    return H.pageShell(carnet, options, {
      number: pageNumber,
      titre: section.title,
      meta: 'Ravitaillement',
      theme: section.theme,
      className: 'page-ravito page-tirage',
      content:
        '<div class="cle-boite"><div class="cle-case">' + I.etoile('') + '</div>' +
        '<p>Recopie ici le chiffre que tu as écrit dans la case étoilée de la <b>grille ' + numeroGrille +
        '</b>. Puis lis la ligne qui porte le même numéro.</p></div>' +
        '<ol class="presages">' +
        section.textes.map(function (texte, i) {
          return '<li><b>' + (i + 1) + '</b><p>' + H.escapeHtml(texte) + '</p></li>';
        }).join('') +
        '</ol>' +
        '<p class="note">Une seule ligne est pour toi. Les autres sont là pour te faire douter.</p>'
    });
  }

  return { coloringPage: coloringPage, tiragePage: tiragePage, jeuPage: jeuPage, miniJeux: miniJeux, reponsesPages: reponsesPages };
});
