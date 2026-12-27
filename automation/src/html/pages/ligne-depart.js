/**
 * Page « Ligne de départ » : règles et allures — Case Départ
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
    load('../helpers.js', 'CaseDepartHtmlHelpers')
  );
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  globalThis.CaseDepartPageLigneDepart = api;
})(function (H) {
  'use strict';

  var TAGLINES = {
    echauffement: 'Tu t\'étires. Les cases se remplissent presque toutes seules.',
    sprint: 'Le crayon chauffe. Il faut regarder un peu plus loin.',
    marathon: 'Pas de raccourci. Juste toi, 81 cases et ce qu\'il reste de ta dignité.'
  };

  function regle(titre, texte) {
    return '<div class="regle"><h3>' + H.escapeHtml(titre) + '</h3><p>' + H.escapeHtml(texte) + '</p></div>';
  }

  /** Les règles décrivent CE carnet : un Starter n'a ni tirage ni case étoilée. */
  function page(carnet, options, pageNumber) {
    var niveaux = ['echauffement', 'sprint', 'marathon'].filter(function (niveau) {
      return carnet.grids.some(function (grid) { return grid.level === niveau; });
    });
    var pauses = carnet.sections.filter(function (s) { return !s.grids; });

    var content =
      '<p class="chapo">' + H.escapeHtml(carnet.intro) + '</p>' +
      '<div class="regles">' +
      regle('Une grille, neuf chiffres', 'Chaque ligne, chaque colonne et chaque bloc de 3 × 3 contient les chiffres de 1 à 9, une seule fois.') +
      (niveaux.length > 1
        ? regle('Trois allures', 'Moins il y a de chiffres donnés, plus ça grimpe. Tu peux changer d\'allure entre deux grilles, pas au milieu.')
        : regle('Une seule allure', 'Toutes les grilles de ce carnet se courent au même rythme. Trouve le tien.')) +
      regle(pauses.length > 1 ? 'Des ravitaillements' : 'Un ravitaillement', 'Un jeu, une histoire vraie, et le chrono s\'arrête. Les réponses sont à la fin du carnet.') +
      (carnet.starred
        ? regle('Une case étoilée', 'Une étoile dans une case ? Retiens le chiffre que tu y écris : il ouvre le tirage de la page suivante.')
        : regle('Un chrono, si tu veux', 'Note ton temps sous chaque grille. Ou pas. Personne ne vérifie.')) +
      '</div>' +
      '<div class="allures">' +
      niveaux.map(function (niveau) {
        var config = H.levelConfig(niveau);
        return (
          '<div class="allure"><h3>' + config.label + ' ' + config.arrows + '</h3>' +
          '<p>' + H.escapeHtml(TAGLINES[niveau]) + '</p><p class="indices">' + config.clues + '</p></div>'
        );
      }).join('') +
      '</div>';

    return H.pageShell(carnet, options, {
      number: pageNumber, titre: 'Ligne de départ', meta: 'Mode d\'emploi', content: content, className: 'page-rules'
    });
  }

  return { page: page };
});
