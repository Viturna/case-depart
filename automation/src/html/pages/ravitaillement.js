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
    load('./illustrations.js', 'CaseDepartIllustrations'),
    load('./mascotte.js', 'CaseDepartMascotte')
  );
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  globalThis.CaseDepartPageRavitaillement = api;
})(function (H, I, M) {
  'use strict';

  var texte = H.texte;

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
    var bonus = jeu.etoiles.map(function (p) {
      return '<g transform="translate(' + (p[1] * 10 + 1.2) + ' ' + (p[0] * 10 + 1) + ') scale(.076)" fill="currentColor">' + I.MOTIFS.etoile + '</g>';
    }).join('');
    return (
      '<svg viewBox="' + -marge + ' -2 ' + (t + 2 * marge) + ' ' + (t + 4) + '" role="img" aria-label="Labyrinthe">' +
      '<path d="' + murs + '" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>' + bonus +
      (solution
        ? '<path d="M' + jeu.chemin.map(function (p) { return (p[1] * 10 + 5) + ' ' + (p[0] * 10 + 5); }).join('L') +
          '" fill="none" stroke="currentColor" stroke-opacity=".45" stroke-width="4.5" stroke-linejoin="round"/>'
        : motif(section.depart, -26, -6) + motif(section.arrivee, t + 2, t - 18)) +
      '</svg>'
    );
  }

  /** « Ravitaillement 2/6 » : où en est-on des pauses du carnet. */
  function etape(carnet, section) {
    var pauses = carnet.sections.filter(function (s) { return !s.grids; });
    return 'Ravitaillement' + (pauses.length > 1 ? ' ' + (pauses.indexOf(section) + 1) + '/' + pauses.length : '');
  }

  function quizContenu(section) {
    return (
      '<ol class="questions">' +
      section.questions.map(function (q, i) {
        return '<li><p>' + texte(q.affirmation) + '</p><div class="choix"><b>' + (i + 1) + '</b><span>Info</span><span>Mytho</span></div></li>';
      }).join('') +
      '</ol>' +
      '<div class="score"><h3>Ton score<br>____ / 6</h3><ul>' +
      ['<b>0 à 2</b> Tu crois tout ce qu\'on te dit. On t\'adore.', '<b>3 ou 4</b> Tu dis « il paraît que… » avant chaque info.', '<b>5 ou 6</b> Détecteur de mythos. On n\'ose plus te mentir.']
        .map(function (l) { return '<li>' + l + '</li>'; }).join('') + '</ul></div>'
    );
  }

  function consigneJeu(section) {
    return {
      quiz: 'Trois secondes par carte, pas plus. Suis ton instinct. La vraie histoire est à la fin du carnet.',
      mots: 'Douze mots planqués dans tous les sens, même à l\'envers. Une lettre peut servir deux fois. Les accents ont pris leur soirée.',
      dessin: 'Du pixel art à l\'aveugle. Chaque nombre : une suite de cases à noircir, dans l\'ordre, avec au moins une case vide entre deux suites. Indice : ' + (section.indice || ''),
      labyrinthe: section.consigne
    }[section.kind];
  }

  /** Le petit plus de chaque jeu, pour qui a fini trop vite. */
  function bonusJeu(section) {
    return '<b>Bonus</b> ' + {
      mots: function () { return 'Un 13<sup>e</sup> mot se cache, et il n\'est pas dans la liste. ' + texte(section.bonus.indice) + ' <span class="trou">' + '_ '.repeat(section.bonus.mot.length).trim() + '</span>'; },
      dessin: function () { return 'Donne un titre à ton œuvre, le plus prétentieux possible : ______________'; },
      labyrinthe: function () { return 'Sortir, c\'est bien. Sortir avec les trois étoiles, c\'est la légende. Demi-tours autorisés.'; }
    }[section.kind]();
  }

  function jeuContenu(section) {
    var svg = section.kind === 'mots' ? svgMots(section.jeu) : section.kind === 'dessin' ? svgDessin(section.jeu) : svgLabyrinthe(section);
    return (
      '<div class="jeu carte">' + svg +
      (section.kind === 'mots'
        ? '<div class="mots">' + section.jeu.mots.slice(0, -1).map(function (m) { return '<span>' + H.escapeHtml(m.mot) + '</span>'; }).join('') + '</div>'
        : '') + '</div>' +
      '<div class="bonus">' + bonusJeu(section) + '</div>' +
      '<div class="anecdote"><h3>À ressortir à table</h3><p>' + texte(section.anecdote) + '</p></div>'
    );
  }

  function jeuPage(carnet, options, section, pageNumber) {
    return H.pageShell(carnet, options, {
      number: pageNumber,
      titre: section.title,
      meta: etape(carnet, section),
      theme: section.theme,
      className: 'page-ravito page-' + section.kind,
      chapo: texte(consigneJeu(section)),
      kaz: M.kaz(section.theme, { quiz: 'choc', mots: 'malin', dessin: 'content', labyrinthe: 'choc' }[section.kind]),
      content: section.kind === 'quiz' ? quizContenu(section) : jeuContenu(section)
    });
  }

  /** Solutions en petit de tous les jeux dessinés du carnet. */
  function miniJeux(sections) {
    var blocs = sections.map(function (s) {
      var svg = s.kind === 'mots' ? svgMots(s.jeu, true) : s.kind === 'dessin' ? svgDessin(s.jeu, true) : svgLabyrinthe(s, true);
      var titre = s.kind === 'dessin' ? 'Le dessin caché : ' + s.nom : s.kind === 'mots' ? 'Mots mêlés, bonus : ' + s.bonus.mot : s.title;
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
        meta: section ? 'Info ou mytho' : 'Ravitaillement',
        theme: section ? section.theme : carnet.theme,
        className: 'page-reponses',
        content:
          (section
            ? '<ol class="reponses">' + section.questions.map(function (q, k) {
                return '<li><b>' + (k + 1) + '</b><p><strong>' + texte(q.affirmation) + '</strong>' + (q.vrai ? '<em>Info</em> ' : '<em>Mytho</em> ') + texte(q.reponse) + '</p></li>';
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
      meta: etape(carnet, section),
      theme: section.theme,
      className: 'page-ravito page-coloriage',
      kaz: M.kaz(section.theme, 'fete'),
      content:
        '<p class="chapo">' + texte(section.consigne) + '</p>' +
        '<div class="coloriage carte">' + I.coloriage(section.illustration) + '</div>' +
        '<div class="palette"><span>Tes quatre<br>couleurs</span><i></i><i></i><i></i><i></i>' +
        '<div class="cartel"><b>Titre</b><u></u><b>Signé</b><u></u><b>Estimé à</b><u>millions</u></div></div>'
    });
  }

  /** Le chiffre clé n'est jamais imprimé ici : c'est au joueur de le trouver. */
  function tiragePage(carnet, options, section, pageNumber, numeroGrille) {
    return H.pageShell(carnet, options, {
      number: pageNumber,
      titre: section.title,
      meta: etape(carnet, section),
      theme: section.theme,
      className: 'page-ravito page-tirage',
      kaz: M.kaz(section.theme, 'malin'),
      content:
        '<div class="cle-boite"><div class="cle-case">' + I.etoile('') + '</div>' +
        '<p>Recopie ici le chiffre de la case étoilée de la <b>grille ' + numeroGrille +
        '</b>. Ta case, c\'est celle qui porte ce numéro. Pas de deuxième tirage.</p></div>' +
        '<ol class="presages carte">' +
        section.textes.map(function (ligne, i) {
          // « Titre : phrase » ; sans titre, la phrase seule.
          var coupe = ligne.indexOf(' : ');
          return '<li><b>' + (i + 1) + '</b>' + (coupe > 0 ? '<h3>' + H.escapeHtml(ligne.slice(0, coupe)) + '</h3>' : '') +
            '<p>' + texte(coupe > 0 ? ligne.charAt(coupe + 3).toUpperCase() + ligne.slice(coupe + 4) : ligne) + '</p></li>';
        }).join('') +
        '</ol>' +
        '<p class="note"><b>Bonus :</b> demande un chiffre à quelqu\'un, puis lis-lui sa case sans rire.</p>'
    });
  }

  return { coloringPage: coloringPage, tiragePage: tiragePage, jeuPage: jeuPage, miniJeux: miniJeux, reponsesPages: reponsesPages };
});
