/**
 * Page « Ligne d'arrivée » : récap à remplir et à partager — Case Départ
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
    load('./mascotte.js', 'CaseDepartMascotte')
  );
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  globalThis.CaseDepartPageArrivee = api;
})(function (H, M) {
  'use strict';

  function temps(label, count) {
    return '<div class="carte"><b>' + H.escapeHtml(label) + '</b><span>' + count + ' grille' + (count > 1 ? 's' : '') + '</span><i>__ : __</i></div>';
  }
  function choix(titre, options) {
    return '<div class="carte choix-recap"><b>' + H.escapeHtml(titre) + '</b><p class="choix">' +
      options.map(function (o) { return '<span>' + H.escapeHtml(o) + '</span>'; }).join('') + '</p></div>';
  }

  function page(carnet, options, pageNumber) {
    var etapes = carnet.sections
      .filter(function (s) { return s.grids; })
      .map(function (s) { return temps(s.kind === 'theme' ? s.theme.nom : s.title, s.grids.length); });
    if (carnet.finalGrid) etapes.push(temps('Dernière grille', 1));

    return H.pageShell(carnet, options, {
      number: pageNumber,
      titre: 'Ligne d\'arrivée',
      meta: 'Ton récap',
      className: 'page-arrival',
      chapo: 'Tu l\'as fait. Remplis ton récap, prends-le en photo, envoie-le à la personne que tu veux énerver.',
      kaz: M.kaz(carnet.theme, 'fete'),
      content:
        '<div class="total"><span>Temps total</span><span>__ : __ : __</span></div>' +
        // Une seule étape : son temps est déjà le temps total.
        (etapes.length > 1 ? '<div class="etapes' + (etapes.length > 4 ? ' serre' : '') + '">' + etapes.join('') + '</div>' : '') +
        '<div class="recap">' +
        '<div class="carte"><b>Ma plus rapide</b><i>N° ____</i></div>' +
        '<div class="carte"><b>La pire de toutes</b><i>N° ____</i></div>' +
        '<div class="carte"><b>Défis réussis</b><i>____ / ' + carnet.corrections.filter(function (g) { return g.starCell == null; }).length + '</i></div>' +
        choix('Surtout faites', ['au lit', 'dans les transports', 'au lieu de bosser']) +
        choix('Avec', ['personne', 'du son', 'quelqu\'un qui souffle les réponses']) +
        '</div>' +
        '<blockquote><p>«\u00a0' + H.texte(carnet.citation.texte) + '\u00a0»</p><cite>' +
        H.escapeHtml(carnet.citation.auteur) + '</cite></blockquote>'
    });
  }

  return { page: page };
});
