/**
 * Dessins au trait : motifs des couvertures et coloriages — Case Départ
 *
 * Tout est en currentColor. Les formes à colorier sont fermées et remplies
 * de la couleur du papier, pour que celles de devant cachent celles de derrière.
 */

(function (factory) {
  var api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  globalThis.CaseDepartIllustrations = api;
})(function () {
  'use strict';

  function r(n) {
    return Math.round(n * 10) / 10;
  }

  function etoilePoints(cx, cy, dehors, dedans) {
    var points = [];
    for (var i = 0; i < 10; i++) {
      var rayon = i % 2 ? dedans : dehors;
      var angle = -Math.PI / 2 + (i * Math.PI) / 5;
      points.push(r(cx + Math.cos(angle) * rayon) + ',' + r(cy + Math.sin(angle) * rayon));
    }
    return points.join(' ');
  }

  function etoile(className) {
    return (
      '<svg class="' + (className || 'picto') + '" viewBox="0 0 20 20" aria-hidden="true"><polygon fill="currentColor" points="' +
      etoilePoints(10, 10.8, 10, 4.4) + '"/></svg>'
    );
  }

  // --- Formes de base -------------------------------------------------------
  function rond(x, y, rayon) {
    return '<circle cx="' + r(x) + '" cy="' + r(y) + '" r="' + r(rayon) + '"/>';
  }
  function trace(d) {
    return '<path d="' + d + '"/>';
  }
  function etoileForme(x, y, rayon) {
    return '<polygon points="' + etoilePoints(x, y, rayon, rayon * 0.46) + '"/>';
  }
  function place(contenu, x, y, echelle, angle) {
    return '<g transform="translate(' + r(x) + ' ' + r(y) + ') rotate(' + (angle || 0) + ') scale(' + echelle + ')" stroke-width="' + r(2.6 / echelle) + '">' + contenu + '</g>';
  }
  /** Bande festonnée ou en zigzag, de x0 à x1. */
  function frise(x0, x1, y, pas, hauteur, zigzag) {
    var d = 'M' + r(x0) + ' ' + r(y);
    for (var x = x0; x < x1 - 0.1; x += pas) {
      d += zigzag
        ? 'L' + r(x + pas / 2) + ' ' + r(y - hauteur) + 'L' + r(x + pas) + ' ' + r(y)
        : 'Q' + r(x + pas / 2) + ' ' + r(y + hauteur) + ' ' + r(x + pas) + ' ' + r(y);
    }
    return trace(d);
  }
  function fleur(x, y, rayon) {
    var out = '';
    for (var i = 0; i < 6; i++) {
      var a = (i * Math.PI) / 3;
      out += rond(x + Math.cos(a) * rayon * 0.62, y + Math.sin(a) * rayon * 0.62, rayon * 0.4);
    }
    return out + rond(x, y, rayon * 0.34);
  }

  // --- Motifs 100 × 100 (mêmes tracés que components/Doodle.tsx) --------------
  var COEUR = 'M50 88C22 68 8 52 10 34 12 16 37 12 50 32 60 12 86 15 90 34 94 53 76 70 50 88Z';
  var OEUF = 'M50 8C28 9 17 43 18 61c1 19 15 31 33 31 19-1 32-13 32-32C83 41 71 8 50 8Z';
  var MOTIFS = {
    coeur: trace(COEUR) + trace('M26 38c0-7 5-11 10-10'),
    oeuf: trace(OEUF) + trace('M20 49l10-8 10 9 10-9 10 9 10-9 10 8M19 67l11-8 10 9 10-9 11 9 10-9 11 7'),
    note: trace('M36 74V22l44-9v50M36 36l44-9') +
      '<ellipse cx="24" cy="77" rx="13" ry="9.5" transform="rotate(-16 24 77)"/>' +
      '<ellipse cx="68" cy="66" rx="13" ry="9.5" transform="rotate(-16 68 66)"/>',
    fleur: fleur(50, 50, 46),
    etoile: etoileForme(50, 54, 46),
    soleil: (function () {
      var rayons = '';
      for (var i = 0; i < 12; i++) {
        var a = (i * Math.PI) / 6;
        rayons += 'M' + r(50 + Math.cos(a) * 32) + ' ' + r(50 + Math.sin(a) * 32) + 'L' + r(50 + Math.cos(a) * 45) + ' ' + r(50 + Math.sin(a) * 45);
      }
      return trace(rayons) + rond(50, 50, 24);
    })(),
    disque: rond(50, 50, 44) + rond(50, 50, 33) + rond(50, 50, 16) + rond(50, 50, 3),
    sapin: trace('M43 80h14v14H43Z') + trace('M50 44 86 82H14Z') + trace('M50 26 78 60H22Z') + trace('M50 10 70 38H30Z') + rond(40, 72, 4) + rond(62, 71, 4) + rond(50, 51, 4),
    citrouille: trace('M46 26C44 16 50 10 58 10l2 6c-5 1-6 5-5 11Z') + '<ellipse cx="28" cy="58" rx="20" ry="29"/><ellipse cx="72" cy="58" rx="20" ry="29"/><ellipse cx="50" cy="58" rx="19" ry="32"/>'
  };

  function dessin(nom, style) {
    return (
      '<svg class="dessin" style="' + style + '" viewBox="0 0 100 100" fill="var(--fond-couverture)" stroke="currentColor" ' +
      'stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + MOTIFS[nom] + '</svg>'
    );
  }

  // --- Coloriages 400 × 470 --------------------------------------------------
  function boule(x, y, rayon, motif) {
    return (
      '<rect x="' + r(x - rayon * 0.22) + '" y="' + r(y - rayon * 1.3) + '" width="' + r(rayon * 0.44) + '" height="' + r(rayon * 0.4) + '" rx="1.5"/>' +
      rond(x, y, rayon) +
      (motif
        ? trace('M' + r(x - rayon * 0.94) + ' ' + r(y - rayon * 0.3) + 'Q' + x + ' ' + r(y + rayon * 0.1) + ' ' + r(x + rayon * 0.94) + ' ' + r(y - rayon * 0.3) +
            'M' + r(x - rayon * 0.94) + ' ' + r(y + rayon * 0.32) + 'Q' + x + ' ' + r(y + rayon * 0.72) + ' ' + r(x + rayon * 0.94) + ' ' + r(y + rayon * 0.32))
        : '')
    );
  }

  function flocon(x, y, rayon) {
    var d = '';
    for (var i = 0; i < 6; i++) {
      var a = (i * Math.PI) / 3 + Math.PI / 6;
      var bx = x + Math.cos(a) * rayon * 0.6;
      var by = y + Math.sin(a) * rayon * 0.6;
      d += 'M' + r(x) + ' ' + r(y) + 'L' + r(x + Math.cos(a) * rayon) + ' ' + r(y + Math.sin(a) * rayon);
      [-0.8, 0.8].forEach(function (e) {
        d += 'M' + r(bx) + ' ' + r(by) + 'L' + r(bx + Math.cos(a + e) * rayon * 0.34) + ' ' + r(by + Math.sin(a + e) * rayon * 0.34);
      });
    }
    return trace(d);
  }

  function cadeau(x, y, l, h) {
    var m = x + l / 2;
    return (
      '<rect x="' + x + '" y="' + y + '" width="' + l + '" height="' + h + '" rx="3"/>' +
      '<rect x="' + (x - 4) + '" y="' + (y - 13) + '" width="' + (l + 8) + '" height="15" rx="3"/>' +
      '<rect x="' + (m - 6) + '" y="' + (y - 13) + '" width="12" height="' + (h + 13) + '"/>' +
      trace('M' + m + ' ' + (y - 13) + 'c-26 2-30-20-17-22 10-1 16 10 17 22 1-12 7-23 17-22 13 2 9 24-17 22Z')
    );
  }

  function etage(sommet, base, demi, festons) {
    var pas = (demi * 2) / festons;
    var d = 'M200 ' + sommet + 'Q' + (200 + demi * 0.42) + ' ' + (sommet + (base - sommet) * 0.62) + ' ' + (200 + demi) + ' ' + base;
    for (var i = 0; i < festons; i++) {
      d += 'q' + r(-pas / 2) + ' 24 ' + r(-pas) + ' 0';
    }
    d += 'Q' + (200 - demi * 0.42) + ' ' + (sommet + (base - sommet) * 0.62) + ' 200 ' + sommet + 'Z';
    return trace(d);
  }

  function guirlande(y, demi, creux) {
    return trace(
      'M' + (200 - demi) + ' ' + y + 'Q200 ' + (y + creux) + ' ' + (200 + demi) + ' ' + (y - 12) +
      'l3 11Q200 ' + (y + creux + 14) + ' ' + (200 - demi - 4) + ' ' + (y + 11) + 'Z'
    );
  }

  function sapin() {
    return (
      flocon(52, 70, 26) + flocon(346, 96, 30) + flocon(70, 196, 18) + flocon(338, 218, 18) + etoileForme(112, 122, 13) + etoileForme(292, 40, 13) +
      '<rect x="178" y="394" width="44" height="50" rx="3"/>' +
      etage(236, 392, 158, 9) + guirlande(338, 96, 36) +
      boule(118, 374, 13, 1) + boule(166, 384, 11) + boule(238, 386, 13, 1) + boule(288, 372, 11) +
      etage(142, 284, 118, 7) + guirlande(240, 68, 30) +
      boule(142, 268, 11) + boule(200, 278, 13, 1) + boule(256, 267, 11) +
      etage(60, 188, 80, 5) + guirlande(152, 41, 22) + boule(172, 180, 10) + boule(228, 179, 10) +
      etoileForme(200, 46, 32) + etoileForme(200, 46, 15) +
      cadeau(48, 400, 78, 50) + cadeau(276, 388, 62, 62) + cadeau(346, 416, 40, 34) +
      trace('M8 452Q200 436 392 452')
    );
  }

  function chauveSouris(x, y, e, angle) {
    return place(
      trace('M0-14 6-26 12-14C40-34 74-34 100-10 84-12 76-2 74 12 62 0 48 2 42 18 34 8 22 10 6 34-10 10-22 8-30 18-36 2-50 0-62 12-64-2-72-12-88-10-62-34-28-34 0-14Z') +
      rond(1, -3, 2.4) + rond(11, -3, 2.4),
      x, y, e, angle
    );
  }

  function citrouille() {
    var fantome = trace('M0 62C-8 20-4-30 28-30S66 18 60 62C52 54 46 54 42 64 36 54 28 54 22 64 16 54 8 54 0 62Z') +
      '<ellipse cx="19" cy="-2" rx="4.5" ry="7"/><ellipse cx="38" cy="-2" rx="4.5" ry="7"/><ellipse cx="29" cy="18" rx="5" ry="6"/>';
    return (
      trace('M320 26A52 52 0 1 0 366 104 44 44 0 1 1 320 26Z') + rond(296, 76, 5) + rond(310, 98, 4) +
      etoileForme(366, 44, 13) + etoileForme(200, 30, 12) + etoileForme(38, 128, 11) + etoileForme(244, 104, 9) +
      chauveSouris(92, 62, 0.72, -8) + chauveSouris(166, 122, 0.42, 10) +
      place(fantome, 8, 186, 0.95, -6) + place(fantome, 336, 176, 0.84, 7) +
      trace('M186 214C178 176 190 150 222 140l12 18c-18 8-22 26-18 54Z') + trace('M214 160c-10 12-14 30-12 50') +
      trace('M226 196c22-28 58-34 78-14-6 22-44 34-78 14Zm0 0c26-2 50-6 78-14') +
      '<ellipse cx="86" cy="324" rx="62" ry="92"/><ellipse cx="314" cy="324" rx="62" ry="92"/>' +
      '<ellipse cx="136" cy="322" rx="62" ry="106"/><ellipse cx="264" cy="322" rx="62" ry="106"/>' +
      '<ellipse cx="200" cy="322" rx="58" ry="114"/>' +
      trace('M108 304 144 252 172 304Q140 316 108 304Z') + trace('M228 304 256 252 292 304Q260 316 228 304Z') +
      trace('M200 306 214 334H186Z') +
      trace('M92 346Q112 360 130 360L136 378 154 380 158 366Q200 374 242 366L246 380 264 378 270 360Q288 360 308 346 290 412 200 414 110 412 92 346Z') +
      trace('M176 412 178 396H198L200 413') +
      trace('M8 450Q200 426 392 450')
    );
  }

  var decoupes = 0;
  /** Remplit une forme de motifs, découpés proprement à son contour. */
  function decoupe(contour, transform, contenu) {
    var id = 'forme-' + ++decoupes;
    return (
      '<clipPath id="' + id + '"><path transform="' + transform + '" d="' + contour + '"/></clipPath>' +
      '<g clip-path="url(#' + id + ')">' + contenu + '</g>' +
      '<path class="contour" transform="' + transform + '" d="' + contour + '"/>'
    );
  }

  function coeurCases() {
    var cote = 76;
    var contenu = '';
    for (var l = 0; l < 6; l++) {
      for (var c = 0; c < 5; c++) {
        var x = 10 + c * cote;
        var y = 28 + l * cote;
        var mx = x + cote / 2;
        var my = y + cote / 2;
        contenu += '<rect x="' + x + '" y="' + y + '" width="' + cote + '" height="' + cote + '"/>';
        switch ((l * 2 + c) % 5) {
          case 0: contenu += place(trace(COEUR), mx - 27, my - 27, 0.54); break;
          case 1: contenu += rond(mx, my, 27) + rond(mx, my, 17) + rond(mx, my, 7); break;
          case 2: contenu += trace('M' + x + ' ' + (y + 25) + 'L' + (x + 25) + ' ' + y + 'M' + x + ' ' + (y + 50) + 'L' + (x + 50) + ' ' + y + 'M' + x + ' ' + (y + 76) + 'L' + (x + 76) + ' ' + y + 'M' + (x + 26) + ' ' + (y + 76) + 'L' + (x + 76) + ' ' + (y + 26) + 'M' + (x + 51) + ' ' + (y + 76) + 'L' + (x + 76) + ' ' + (y + 51)); break;
          case 3: contenu += fleur(mx, my, 29); break;
          default: contenu += frise(x, x + cote, y + 19, 19, 13) + frise(x, x + cote, y + 38, 19, 13) + frise(x, x + cote, y + 57, 19, 13);
        }
      }
    }
    return (
      decoupe(COEUR, 'translate(-22 -18) scale(4.44)', contenu) +
      place(trace(COEUR), 8, 386, 0.62, -12) + place(trace(COEUR), 326, 372, 0.6, 14) + place(trace(COEUR), 176, 2, 0.46, 4) +
      place(trace(COEUR), 62, 340, 0.3, 10) + place(trace(COEUR), 300, 432, 0.3, -8)
    );
  }

  function oeufMosaique() {
    var y;
    var contenu = '<rect x="20" y="0" width="360" height="460"/>';
    contenu += frise(20, 380, 92, 36, 26, true) + frise(20, 380, 112, 36, 26, true);
    for (y = 0; y < 9; y++) contenu += rond(56 + y * 36, 134, 8);
    contenu += trace('M20 156H380M20 168H380');
    for (y = 0; y < 6; y++) contenu += fleur(50 + y * 60, 204, 26);
    contenu += trace('M20 240H380M20 252H380') + frise(20, 380, 252, 30, 24) + frise(20, 380, 270, 30, 24);
    contenu += trace('M20 300H380');
    for (y = 0; y < 8; y++) contenu += trace('M' + (28 + y * 49) + ' 330l24-24 24 24-24 24Z') + rond(52 + y * 49, 330, 8);
    contenu += trace('M20 360H380M20 372H380') + frise(20, 380, 404, 36, 24, true) + rond(200, 422, 9) + rond(164, 420, 8) + rond(236, 420, 8);
    contenu += rond(200, 52, 12) + rond(168, 62, 7) + rond(232, 62, 7);
    var herbe = '';
    for (var x = 6; x < 394; x += 14) herbe += 'M' + x + ' 456q2-20 ' + (x % 4 ? 8 : -4) + ' -30q6 12 6 30';
    return (
      decoupe(OEUF, 'translate(-52 -18) scale(5)', contenu) + trace(herbe) +
      fleur(44, 372, 24) + trace('M44 396V452') + fleur(360, 384, 22) + trace('M360 406V452') +
      place(trace('M0 0C-22-26-46-16-34 4-46 22-20 30 0 8 20 30 46 22 34 4 46-16 22-26 0 0Z') + trace('M0-8V16M0-8l-8-12M0-8l8-12'), 52, 88, 0.95, -14) +
      place(trace('M0 0C-22-26-46-16-34 4-46 22-20 30 0 8 20 30 46 22 34 4 46-16 22-26 0 0Z') + trace('M0-8V16M0-8l-8-12M0-8l8-12'), 348, 126, 0.8, 16)
    );
  }

  function portee() {
    var out = '';
    function vague(y) {
      return 'M0 ' + y + 'C70 ' + (y - 54) + ' 130 ' + (y - 54) + ' 200 ' + y + 'S330 ' + (y + 54) + ' 400 ' + y;
    }
    [[70, 0], [300, 1]].forEach(function (p) {
      for (var i = 0; i < 5; i++) out += '<path fill="none" d="' + vague(p[0] + i * 24) + '"/>';
    });
    function croche(x, y, e, a) {
      return place(trace('M12-4V-92h9V0Z') + trace('M12-92C20-66 50-66 44-30 40-46 30-50 21-52Z') + '<ellipse rx="22" ry="16" transform="rotate(-18)"/>', x, y, e, a);
    }
    function double(x, y, e, a) {
      return place(
        trace('M12-6V-98h9V0Z') + trace('M82-20V-112h9V-14Z') + trace('M12-98 91-112V-90L12-76Z') +
        '<ellipse rx="22" ry="16" transform="rotate(-18)"/><ellipse cx="70" cy="-14" rx="22" ry="16" transform="rotate(-18 70 -14)"/>', x, y, e, a);
    }
    return (
      out + croche(56, 116, 1.1, -4) + double(136, 112, 1.05, 4) + croche(300, 168, 1.15, 6) +
      double(44, 372, 1.05, -4) + croche(318, 418, 1.1, 4) +
      rond(200, 258, 74) + rond(200, 258, 62) + rond(200, 258, 50) + rond(200, 258, 28) + rond(200, 258, 6) +
      etoileForme(362, 40, 18) + etoileForme(34, 232, 16) + etoileForme(356, 256, 20) + etoileForme(212, 436, 18)
    );
  }

  function patchwork() {
    var noms = ['sapin', 'coeur', 'soleil', 'note', 'citrouille', 'fleur', 'oeuf', 'etoile', 'disque'];
    var out = '';
    noms.forEach(function (nom, i) {
      var x = 8 + (i % 3) * 130;
      var y = 36 + Math.floor(i / 3) * 134;
      out += '<rect x="' + x + '" y="' + y + '" width="124" height="128" rx="16"/>';
      if (i % 2) out += '<rect x="' + (x + 8) + '" y="' + (y + 8) + '" width="108" height="112" rx="10"/>';
      out += place(MOTIFS[nom], x + 17, y + 19, 0.9);
    });
    return out;
  }

  var COLORIAGES = { sapin: sapin, citrouille: citrouille, coeur: coeurCases, oeuf: oeufMosaique, portee: portee, patchwork: patchwork };

  function coloriage(nom) {
    return (
      '<svg viewBox="0 0 400 462" role="img" aria-label="Dessin à colorier" fill="var(--papier)" stroke="currentColor" ' +
      'stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">' + COLORIAGES[nom]() + '</svg>'
    );
  }

  return { etoile: etoile, dessin: dessin, coloriage: coloriage, MOTIFS: MOTIFS, COLORIAGES: COLORIAGES };
});
