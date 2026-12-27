/**
 * Pages « Ravitaillement » : tirage, jeux et leurs réponses — Case Départ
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

  function majuscule(mot) {
    return mot.charAt(0).toUpperCase() + mot.slice(1);
  }

  function famillesContenu(section) {
    return (
      '<div class="familles">' + section.jeu.mots.map(function (m) { return '<span>' + H.escapeHtml(majuscule(m)) + '</span>'; }).join('') + '</div>' +
      '<div class="liens carte"><h3>Le point commun</h3>' + ['Facile', 'Ça va', 'Costaud', 'Tordu'].map(function (n) {
        return '<p><b>' + n + '</b><u></u></p>';
      }).join('') + '</div>'
    );
  }

  function enqueteContenu(section) {
    var e = section.enquete;
    // L'ordre du fichier suit la solution : on range les colonnes par ordre alphabétique.
    var colonnes = e.objets.slice().sort().concat(e.lieux.slice().sort());
    return (
      '<ol class="indices-enquete">' + e.indices.map(function (indice) { return '<li>' + texte(indice.texte) + '</li>'; }).join('') + '</ol>' +
      '<div class="carte tableau"><table><thead><tr><th></th><th colspan="4">Avait quoi ?</th><th colspan="4">Était où ?</th></tr><tr><th></th>' +
      colonnes.map(function (c) { return '<td>' + H.escapeHtml(majuscule(c)) + '</td>'; }).join('') + '</tr></thead><tbody>' +
      e.suspects.map(function (s) { return '<tr><th>' + H.escapeHtml(s) + '</th>' + colonnes.map(function () { return '<td></td>'; }).join('') + '</tr>'; }).join('') +
      '</tbody></table></div>' +
      '<div class="preuve"><p><b>La preuve</b> ' + texte(e.preuve[0]) + '</p><h3>Coupable : ______________</h3></div>'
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
      familles: 'Seize mots, quatre familles de quatre. Une couleur par famille. Attention : certains mots font semblant d\'aller ailleurs.',
      dessin: 'Du pixel art à l\'aveugle. Chaque nombre : une suite de cases à noircir, dans l\'ordre, avec au moins une case vide entre deux suites. Indice : ' + (section.indice || ''),
      bingo: section.consigne || 'Emporte la page avec toi. Coche ce qui arrive en vrai. Quatre cases alignées : tu cries bingo, même si c\'est gênant.',
      enquete: section.enquete && section.enquete.pitch + ' Un objet et un lieu par personne : croix pour non, rond pour oui.'
    }[section.kind];
  }

  function bingoContenu(section) {
    return (
      '<div class="bingo carte">' + section.cases.map(function (c) { return '<span>' + texte(c) + '</span>'; }).join('') + '</div>' +
      '<div class="score"><h3>Verdict</h3><ul><li><b>1 ligne</b> Rien d\'anormal.</li><li><b>3 lignes</b> Tu attires ce genre de choses.</li>' +
      '<li><b>Tout</b> Ce n\'est plus un bingo, c\'est un documentaire.</li></ul></div>'
    );
  }

  function jeuContenu(section) {
    var corps = section.kind === 'familles' ? famillesContenu(section)
      : section.kind === 'enquete' ? enqueteContenu(section)
        : '<div class="jeu carte">' + svgDessin(section.jeu) + '</div><div class="bonus"><b>Bonus</b> Donne un titre à ton œuvre, le plus prétentieux possible : __________</div>';
    return corps + '<div class="anecdote"><h3>À ressortir à table</h3><p>' + texte(section.anecdote) + '</p></div>';
  }

  function jeuPage(carnet, options, section, pageNumber) {
    return H.pageShell(carnet, options, {
      number: pageNumber,
      titre: section.title,
      meta: etape(carnet, section),
      theme: section.theme,
      className: 'page-ravito page-' + section.kind,
      chapo: texte(consigneJeu(section)),
      kaz: M.kaz(section.theme, { quiz: 'choc', familles: 'content', bingo: 'fete', dessin: 'content', enquete: 'malin' }[section.kind]),
      content: section.kind === 'quiz' ? quizContenu(section) : section.kind === 'bingo' ? bingoContenu(section) : jeuContenu(section)
    });
  }

  /** Solutions en petit de tous les jeux à solution du carnet. */
  function miniJeux(sections) {
    return '<div class="mini-jeux">' + sections.map(function (s) {
      var titre = s.kind === 'dessin' ? 'Le dessin caché : ' + s.nom : s.title;
      var solution = s.kind === 'dessin' ? svgDessin(s.jeu, true)
        : s.kind === 'familles' ? s.familles.map(function (f) {
          return '<p><strong>' + texte(f.nom) + '</strong> ' + H.escapeHtml(f.mots.join(', ')) + '</p>';
        }).join('')
          : '<p class="coupable">C\'était ' + H.escapeHtml(s.jeu.coupable.suspect) + '.</p>' + s.jeu.solution.map(function (l) {
            return '<p><strong>' + H.escapeHtml(l.suspect) + '</strong> ' + H.escapeHtml(l.objet + ', ' + l.lieu) + '</p>';
          }).join('');
      return '<div class="mini-jeu"><b>' + texte(titre) + '</b>' + solution + '</div>';
    }).join('') + '</div>';
  }

  /** Les réponses d'info ou mytho, puis les jeux : dessous s'ils tiennent, sinon sur leur propre page. */
  function reponsesPages(carnet, options, startPageNumber) {
    var quiz = carnet.sections.filter(function (s) { return s.kind === 'quiz'; })[0];
    var jeux = carnet.sections.filter(function (s) { return s.jeu; });
    var pages = [];
    function ajoute(meta, contenu) {
      pages.push(H.pageShell(carnet, options, {
        number: startPageNumber + pages.length, titre: 'Réponses des jeux', meta: meta, className: 'page-reponses', content: contenu
      }));
    }
    var reponses = quiz
      ? '<ol class="reponses">' + quiz.questions.map(function (q, k) {
        return '<li><b>' + (k + 1) + '</b><p><strong>' + texte(q.affirmation) + '</strong>' + (q.vrai ? '<em>Info</em> ' : '<em>Mytho</em> ') + texte(q.reponse) + '</p></li>';
      }).join('') + '</ol>'
      : '';
    if (quiz && jeux.length > 3) {
      ajoute('Info ou mytho', reponses);
      ajoute('Ravitaillement', '<div class="jeux-seuls">' + miniJeux(jeux) + '</div>');
    } else {
      ajoute(quiz ? 'Info ou mytho' : 'Ravitaillement', reponses + miniJeux(jeux));
    }
    return pages;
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

  return { tiragePage: tiragePage, jeuPage: jeuPage, miniJeux: miniJeux, reponsesPages: reponsesPages };
});
