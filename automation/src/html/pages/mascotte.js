/**
 * Kaz, la case de sudoku qui accompagne le carnet — Case Départ
 *
 * Une case, des humeurs, un accessoire par thème. Tout prend les couleurs de la page.
 */

(function (factory) {
  var api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  globalThis.CaseDepartMascotte = api;
})(function () {
  'use strict';

  function trace(d, extra) {
    return '<path d="' + d + '"' + (extra || '') + '/>';
  }
  function point(x, y, r) {
    return '<circle cx="' + x + '" cy="' + y + '" r="' + (r || 4) + '" fill="currentColor" stroke="none"/>';
  }
  var PLEIN = ' fill="currentColor"';

  // Visages, dans une case de 72 × 72 posée en (24, 44).
  var HUMEURS = {
    content: point(47, 76) + point(73, 76) + trace('M48 90q12 12 24 0'),
    fete: trace('M41 78q6-9 12 0M67 78q6-9 12 0') + trace('M47 88h26q-2 15-13 15T47 88Z', PLEIN),
    malin: point(47, 78) + point(73, 78) + trace('M40 68l13 4M80 66l-13 3M50 94q12 5 22-6'),
    ko: trace('M41 71l11 11M52 71l-11 11M68 71l11 11M79 71l-11 11M46 97l5-6 6 6 6-6 6 6 5-6'),
    dodo: trace('M40 78q7 6 13 0M67 78q7 6 13 0') + '<ellipse cx="60" cy="95" rx="5" ry="6"/>',
    choc: '<circle cx="47" cy="76" r="8"/><circle cx="73" cy="76" r="8"/>' + point(47, 76, 3) + point(73, 76, 3) + '<ellipse cx="60" cy="98" rx="6" ry="8" fill="currentColor"/>'
  };

  var BRAS = {
    content: 'M24 88Q10 92 8 104M96 82Q110 74 112 58',
    fete: 'M24 82Q10 72 8 56M96 82Q110 72 112 56',
    malin: 'M24 86Q6 90 14 102L25 98M96 86Q114 90 106 102L95 98',
    ko: 'M24 92Q14 104 16 118M96 92Q106 104 104 118',
    dodo: 'M24 92Q14 102 17 114M96 92Q106 102 103 114',
    choc: 'M24 84Q8 82 10 66M96 84Q112 82 110 66'
  };

  // Accessoires, posés sur le haut de la case (y = 44).
  var ACCESSOIRES = {
    noel: trace('M32 40Q40 8 74 12 94 16 98 36L88 30Q88 36 88 40Z') + '<rect x="27" y="36" width="66" height="13" rx="6.5" fill="var(--papier)"/><circle cx="99" cy="38" r="7" fill="var(--papier)"/>',
    halloween: trace('M36 42Q50 26 56 4 62 14 74 14L68 20Q74 34 84 42Z') + '<ellipse cx="60" cy="43" rx="46" ry="6.5"/>',
    'saint-valentin': trace('M44 42Q42 26 40 20M76 42Q78 26 80 20') +
      trace('M40 22C28 14 24 6 31 3 36 1 40 6 40 9 41 5 45 1 49 4 55 8 50 16 40 22Z') +
      trace('M80 22C68 14 64 6 71 3 76 1 80 6 80 9 81 5 85 1 89 4 95 8 90 16 80 22Z'),
    paques: trace('M40 46Q26 8 40 3 54 4 52 46ZM68 46Q66 4 80 3 94 8 80 46Z') + trace('M41 36Q36 18 41 12M79 36Q84 18 79 12'),
    'fete-musique': trace('M22 72Q18 26 60 26T98 72', ' fill="none" stroke-width="7"') +
      '<rect x="12" y="62" width="15" height="28" rx="7"/><rect x="93" y="62" width="15" height="28" rx="7"/>',
    'multi-theme': trace('M30 46Q30 20 60 20T90 46Z') + trace('M88 46q22-2 26 7-14 3-30 0') + point(60, 20, 4)
  };

  function svg(boite, contenu, className) {
    return '<svg class="' + className + '" viewBox="' + boite + '" fill="none" stroke="currentColor" stroke-width="4" ' +
      'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + contenu + '</svg>';
  }
  function corps(humeur) {
    return '<rect x="24" y="44" width="72" height="72" rx="17" fill="var(--kaz)"/>' + HUMEURS[humeur];
  }

  /** Kaz en pied, avec l'accessoire du thème. */
  function kaz(theme, humeur, className) {
    return svg('0 0 120 142', '<g stroke="var(--sur-vif)">' + trace(BRAS[humeur]) + trace('M46 116v18h-9M74 116v18h9') + '</g>' + corps(humeur) +
      '<g stroke="var(--sur-vif)" fill="var(--papier)">' + (ACCESSOIRES[theme.slug] || '') + '</g>', 'kaz ' + (className || ''));
  }

  /** La tête seule, pour les humeurs à entourer. */
  function tete(humeur) {
    return svg('21 41 78 78', corps(humeur), 'tete');
  }

  return { kaz: kaz, tete: tete, HUMEURS: HUMEURS, ACCESSOIRES: ACCESSOIRES };
});
