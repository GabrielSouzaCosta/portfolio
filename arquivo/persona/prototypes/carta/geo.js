/* The chart's geography, in world units (the sheet is 3400 x 2000).
   Terra Firme is the developer; the crescent island across the Mar Lunar is the studio.
   The journey starts at the Porto, walks the road of "Como trabalho"
   (Mirante → Encruzilhada → Forja → Farol), sails to the island and back to the Porto. */
window.CARTA_GEO = (() => {
  const WORLD = { w: 3560, h: 2000 };

  // Hand-placed coast; carta.js smooths it and frays it into a coastline.
  const continent = [[1110,430],[1150,330],[1200,250],[1290,215],[1350,255],[1420,195],[1520,170],[1575,225],[1610,310],[1655,235],
    [1760,190],[1880,150],[1990,205],[2090,175],[2200,240],[2290,310],[2355,420],[2305,515],[2390,575],[2485,640],[2400,712],
    [2335,795],[2395,905],[2420,1000],[2350,1065],[2245,1105],[2290,1195],[2400,1255],[2455,1360],[2400,1470],[2300,1520],
    [2285,1640],[2185,1750],[2060,1795],[1935,1745],[1820,1805],[1700,1835],[1580,1780],[1450,1845],[1320,1805],[1200,1770],
    [1110,1680],[1050,1560],[1090,1450],[1205,1420],[1222,1320],[1110,1283],[1035,1220],[1000,1120],[1060,1000],[985,905],
    [1010,800],[1075,745],[1030,640],[1065,530]];
  // The island: inside the first circle and outside the second (a crescent opening east).
  const isle = { a: [3010, 1020, 380], b: [3215, 930, 318] };
  const islets = [[2590, 300, 40], [2480, 1890, 46], [930, 1840, 38], [3330, 1760, 34], [3420, 250, 30], [800, 210, 34]];

  const ridges = [
    [[1300, 520], [1500, 590], [1700, 560], [1900, 630], [2080, 560]],
    [[1240, 850], [1350, 890], [1470, 870]],
    [[1800, 1590], [1950, 1640], [2080, 1600]],
  ];
  const river = [[1780, 660], [1820, 800], [1880, 930], [1940, 1060], [2040, 1180], [2160, 1260], [2280, 1300], [2400, 1300]];
  const forests = [[1530, 1585, 175, 95], [1250, 560, 105, 85], [2140, 1420, 90, 60], [1760, 1235, 70, 50], [2190, 380, 75, 50], [1330, 1140, 60, 50]];
  const villages = [[1600, 770, 'Vila Deploy'], [2180, 1530, 'Burgo do Café'], [1360, 1640, ''], [2210, 880, '']];

  // The places. `at` is where the star rests; `focus` (default `at`) sits at screen (sx, sy) at zoom z for a 1440 x 900 view.
  const stops = [
    { id: 'inicio', name: 'Início', at: [1230, 1370], view: [1440, 1010], z: .45 },
    { id: 'visao', name: 'Visão', place: 'Mirante da Visão', num: 'I', at: [1450, 1010], S: 125, z: 1.12, sx: .67, sy: .57 },
    { id: 'direcao', name: 'Direção', place: 'Encruzilhada da Direção', num: 'II', at: [1665, 1330], S: 115, z: 1.12, sx: .67, sy: .57 },
    { id: 'execucao', name: 'Execução', place: 'Forja da Execução', num: 'III', at: [1850, 1020], S: 150, z: 1.06, sx: .67, sy: .58 },
    { id: 'farol', name: 'Farol', place: 'Farol do Lançamento', at: [2420, 650], S: 165, labelAt: [-.95, .3], z: 1.0, sx: .64, sy: .58 },
    { id: 'goiaba-lunar', name: 'Goiaba Lunar', place: 'Ilha Goiaba Lunar', at: [2760, 1080], focus: [3010, 1020], z: .8, sx: .74, sy: .5 },
    { id: 'contato', name: 'Contato', place: 'Porto das Ideias', at: [1230, 1370], S: 150, z: 1.02, sx: .48, sy: .56, labelAt: [.4, .42] },
  ];

  // Roads and sea lanes between consecutive stops; course k runs from stop k to stop k+1 (stop 0 rests at the Porto).
  const courses = [
    [[1230, 1370], [1300, 1270], [1340, 1140], [1450, 1010]],
    [[1450, 1010], [1490, 1120], [1570, 1240], [1665, 1330]],
    [[1665, 1330], [1740, 1230], [1800, 1110], [1850, 1020]],
    [[1850, 1020], [1980, 930], [2130, 850], [2290, 760], [2420, 650]],
    [[2420, 650], [2560, 610], [2680, 690], [2750, 830], [2760, 1080]],
    [[2760, 1080], [2620, 1390], [2420, 1650], [2150, 1880], [1750, 1915], [1380, 1900], [1120, 1800], [990, 1610], [1010, 1450], [1110, 1385], [1230, 1370]],
  ];

  const products = [
    { id: 'cindra', at: [2735, 1050], label: 'Cindra' },
    { id: 'commissionmatch', at: [2860, 770], label: 'CommissionMatch' },
    { id: 'mangue', at: [2895, 1300], label: 'Mangue' },
    { id: 'sparagmos', at: [3090, 1360], label: 'Sparagmos' },
  ];

  const roses = [{ at: [2640, 1640], r: 130 }, { at: [560, 1700], r: 120 }];
  const ships = [
    { path: [[1500, 1960], [2200, 1950], [2350, 1880]], s: 64, speed: .012 },
    { path: [[2560, 1180], [2540, 1360], [2600, 1450]], s: 54, speed: .02 },
  ];

  // Constellations in the sea-sky (local units, scaled at draw time).
  const whale = { at: [2560, 230], s: 2.0, label: 'Hic sunt bugs',
    pts: [[0,30],[10,18],[30,10],[60,8],[90,12],[115,22],[132,30],[150,16],[168,6],[160,30],[170,50],[150,42],[132,38],[110,46],[80,52],[50,52],[25,46],[8,40]],
    eye: [22, 26], spout: [[30, 10], [24, -10], [30, 10], [38, -12]] };
  const giant = { at: [640, 1080], s: 3.0,
    // A cyclops leaning on the horizon, drawn faintly under its stars the way old star atlases draw figures.
    figure: ['M60 10 C84 10 97 27 97 48 C97 66 87 78 73 84 L47 84 C33 78 23 66 23 48 C23 27 36 10 60 10 Z',
      'M54 13 C55 4 59 -4 65 -9 C64 0 66 6 67 12', 'M24 42 C15 36 9 44 13 53 C16 58 20 59 24 56', 'M96 42 C105 36 111 44 107 53 C104 58 100 59 96 56',
      'M43 31 C51 24 69 24 77 31', 'M43 66 C52 73 68 73 77 66', 'M49 69 L51 76 L53 70 M67 70 L69 76 L71 69',
      'M47 84 C45 91 39 95 28 97 C13 100 4 109 0 124 M73 84 C75 91 81 95 92 97 C107 100 116 109 120 124',
      'M0 124 C6 112 22 108 36 112 C42 106 52 108 52 116 C52 121 46 124 40 124 M120 124 C114 112 98 108 84 112 C78 106 68 108 68 116 C68 121 74 124 80 124'],
    horizon: 'M-40 124 L160 124',
    stars: [[65,-9],[60,10],[11,48],[109,48],[60,84],[28,97],[92,97],[0,124],[120,124],[44,112],[76,112],[43,66],[77,66]],
    lines: [[[65,-9],[60,10]], [[60,10],[11,48],[28,97],[0,124],[44,112]], [[60,10],[109,48],[92,97],[120,124],[76,112]], [[28,97],[60,84],[92,97]]],
    eye: [60, 44], eyeR: 12 };

  return { WORLD, continent, isle, islets, ridges, river, forests, villages, stops, courses, products, roses, ships, whale, giant };
})();
