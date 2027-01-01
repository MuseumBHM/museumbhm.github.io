/* ==========================================================================
   MuseumBHM 3D — 7 Signature Live 3D Museum Display Vitrines
   One detailed 3D artifact showcase per Guided Tour, distributed across
   the 4 connected museum halls — each with its own clickable Info-Tafel!
   ========================================================================== */

import * as THREE from "../vendor/three.module.min.js";

export const VITRINE_EXHIBITS = [
  {
    id: "vitrine:ampel",
    type: "vitrine",
    hall: "people",
    tourNum: "01",
    name: "3D-Vitrine: Verkehrsampel (1923) & Glühbirne",
    subtitle: "Garrett Morgan & Lewis Latimer · Tour 01 Alltagserfindungen",
    category: "3D-VITRINE · ERFINDUNGEN",
    dates: "1881 & 1923",
    bio: "In dieser Glasvitrine siehst du zwei bahnbrechende Erfindungen des Alltags: Lewis Latimers langlebigen Kohlefaden (1881), der elektrische Glühbirnen erst praxistauglich machte, sowie Garrett Morgans dreistufige Verkehrsampel (1923) mit der lebensrettenden Gelb-Warnphase.",
    facts: [
      "Garrett Morgan patentierte 1923 das dreistufige Verkehrssignal mit Zwischen-Warnphase, nachdem er einen schweren Kreuzungsunfall miterlebt hatte.",
      "Lewis Latimer entwickelte das Verfahren zur Herstellung robuster Kohlefäden und verfasste das erste Fachbuch über elektrische Beleuchtung.",
      "Beide Erfindungen prägen heute weltweit jede Stadt und jeden Haushalt."
    ],
    relatedId: "person:18-garrett-morgan",
  },
  {
    id: "vitrine:bus2857",
    type: "vitrine",
    hall: "people",
    tourNum: "02",
    name: "3D-Vitrine: Montgomery Bus Nr. 2857",
    subtitle: "Rosa Parks & der 381-tägige Busboykott · Tour 02 Starke Frauen",
    category: "3D-VITRINE · BÜRGERRECHTE",
    dates: "1. Dezember 1955",
    bio: "Ein detailgetreues 3D-Modell des grün-cremefarbenen Stadtbusses Nr. 2857 aus Montgomery, Alabama. Am 1. Dezember 1955 blieb Rosa Parks genau auf einem solchen Sitz sitzen — und löste gemeinsam mit Tausenden organisierten Frauen den 381-tägigen Busboykott aus.",
    quote: {
      text: "Nein, das Einzige, wovon ich müde war, war das Nachgeben.",
      source: "Rosa Parks, My Story (1992)"
    },
    facts: [
      "Der Original-Bus Nr. 2857 (GM Old Look, Baujahr 1948) steht heute restauriert im Henry Ford Museum in Michigan.",
      "Über 70 % der Fahrgäste boykottierten die städtischen Busse 381 Tage lang bis zum historischen Supreme-Court-Urteil Browder v. Gayle.",
      "Neun Monate vor Rosa Parks blieb bereits die 15-jährige Schülerin Claudette Colvin im selben Bussystem sitzen."
    ],
    relatedId: "person:rosa-parks",
  },
  {
    id: "vitrine:violine",
    type: "vitrine",
    hall: "people",
    tourNum: "03",
    name: "3D-Vitrine: Wiener Violine & Chronik",
    subtitle: "George Bridgetower & Angelo Soliman · Tour 03 Wien & DACH",
    category: "3D-VITRINE · WIEN & DACH",
    dates: "18.–19. Jahrhundert",
    bio: "Diese Vitrine verbindet zwei herausragende Persönlichkeiten der Schwarzen Geschichte in Wien: die klassische Konzertvioline von Virtuose George Bridgetower (der 1803 gemeinsam mit Beethoven im Wiener Augarten spielte) und die Gelehrten-Chronik von Angelo Soliman.",
    facts: [
      "Ludwig van Beethoven widmete seine berühmte Violinsonate Nr. 9 (Op. 47) ursprünglich seinem Freund George Bridgetower.",
      "Angelo Soliman wirkte im 18. Jahrhundert in Wien als hochangesehener Gelehrter, Sprachgenie und Erzieher am Hof der Fürsten von Liechtenstein.",
      "Schwarze Geschichte ist seit Jahrhunderten ein lebendiger Teil der Wiener und DACH-Kulturgeschichte."
    ],
    relatedId: "person:10-angelo-soliman",
  },
  {
    id: "vitrine:timbuktu",
    type: "vitrine",
    hall: "events",
    tourNum: "04",
    name: "3D-Vitrine: Kompass & Timbuktu-Manuskript",
    subtitle: "Mansa Musa & Gelehrsamkeit im Mali-Reich · Tour 04 Globale Freiheit",
    category: "3D-VITRINE · WELTGESCHICHTE",
    dates: "ab 1324",
    bio: "Vergoldeter Navigationskompass und versiegelte Gelehrten-Schriftrolle aus Timbuktu. Unter Mansa Musa wurde die westafrikanische Stadt zu einem der bedeutendsten Universitäts- und Wissenschaftszentren der mittelalterlichen Welt.",
    facts: [
      "In den Bibliotheken Timbuktus wurden Hunderttausende Manuskripte zu Astronomie, Mathematik, Medizin, Recht und Poesie gesammelt.",
      "Die Sankore-Universität zog Gelehrte aus ganz Afrika, dem Mittelmeerraum und dem Nahen Osten an.",
      "Viele der jahrhundertealten Handschriften werden bis heute von Familien und Archiven in Mali geschützt."
    ],
    relatedId: "person:01-mansa-musa",
  },
  {
    id: "vitrine:rednerpult",
    type: "vitrine",
    hall: "events",
    tourNum: "05",
    name: "3D-Vitrine: Rednerpult & Mikrofone (1963)",
    subtitle: "March on Washington · Tour 05 Weg zur Gleichberechtigung",
    category: "3D-VITRINE · BÜRGERRECHTE",
    dates: "28. August 1963",
    bio: "Das symbolische Rednerpult mit den historischen Chrom-Mikrofonen vor dem Lincoln Memorial in Washington, D.C. Am 28. August 1963 sprachen hier vor über 250.000 Menschen Dr. Martin Luther King Jr., John Lewis und viele weitere Stimmen der Bürgerrechtsbewegung.",
    facts: [
      "Organisiert wurde der historische Marsch maßgeblich von Bayard Rustin und A. Philip Randolph in nur acht Wochen.",
      "Mahalia Jackson rief Dr. King während der Rede zu: ‚Tell them about the dream, Martin!‘ — erst daraufhin improvisierte er den weltberühmten Teil.",
      "Der Marsch bereitete direkt den Weg für den Civil Rights Act (1964) und den Voting Rights Act (1965)."
    ],
    relatedId: "event:march-on-washington",
  },
  {
    id: "vitrine:gitarre",
    type: "vitrine",
    hall: "memorials",
    tourNum: "06",
    name: "3D-Vitrine: E-Gitarre & Goldene Schallplatte",
    subtitle: "Sister Rosetta Tharpe & Nina Simone · Tour 06 Musik & Literatur",
    category: "3D-VITRINE · MUSIK & KULTUR",
    dates: "20. Jahrhundert",
    bio: "Eine klassische Hollow-Body-E-Gitarre neben einer rotierenden Goldenen Schallplatte. Sie würdigt Sister Rosetta Tharpe — die ‚Patin des Rock ’n’ Roll‘ — sowie Nina Simone und Miriam Makeba, deren Musik weltweit Mut und Freiheit transportierte.",
    facts: [
      "Sister Rosetta Tharpe spielte bereits in den 1930er Jahren verzerrte E-Gitarren-Riffs und inspirierte Chuck Berry, Elvis Presley und Jimi Hendrix.",
      "Nina Simone verband klassische Klavierausbildung, Jazz und Soul zu unvergesslichen Hymnen der Bürgerrechtsbewegung.",
      "2018 wurde Sister Rosetta Tharpe posthum in die Rock and Roll Hall of Fame aufgenommen."
    ],
    relatedId: "person:20-sister-rosetta-tharpe",
  },
  {
    id: "vitrine:shuttle",
    type: "vitrine",
    hall: "jetztzeit",
    tourNum: "07",
    name: "3D-Vitrine: Space Shuttle Endeavour",
    subtitle: "Dr. Mae Jemison & Dr. Patricia Bath · Tour 07 Forschen & All",
    category: "3D-VITRINE · WISSENSCHAFT",
    dates: "12. September 1992",
    bio: "Ein 3D-Modell des NASA Space Shuttle Endeavour im Aufstieg. Am 12. September 1992 startete die Ärztin, Ingenieurin und Astronautin Dr. Mae Jemison an Bord von STS-47 als erste Schwarze Frau ins Weltall.",
    facts: [
      "Dr. Mae Jemison verbrachte über 190 Stunden im Orbit und führte Experimente in der Schwerelosigkeit durch.",
      "Als Hommage an Pionierin Bessie Coleman nahm sie ein Foto der ersten Schwarzen Pilotin mit in den Weltraum.",
      "Heute leitet sie unter anderem das 100-Year-Starship-Projekt und fördert weltweit junge Menschen in MINT-Fächern."
    ],
    relatedId: "person:mae-jemison",
  },
];

function buildArtifactModel(id) {
  const g = new THREE.Group();
  const gold = new THREE.MeshStandardMaterial({ color: 0xd9a74e, metalness: 0.82, roughness: 0.24 });
  const brass = new THREE.MeshStandardMaterial({ color: 0x9c6e2f, metalness: 0.78, roughness: 0.3 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x1b202d, metalness: 0.38, roughness: 0.42 });
  const chrome = new THREE.MeshStandardMaterial({ color: 0xdce2ec, metalness: 0.9, roughness: 0.16 });
  const wood = new THREE.MeshStandardMaterial({ color: 0x6b3a1e, roughness: 0.48, metalness: 0.1 });
  const cream = new THREE.MeshStandardMaterial({ color: 0xf4efe4, roughness: 0.4, metalness: 0.05 });

  if (id === "vitrine:bus2857") {
    // Detailed 1955 Montgomery Green & Cream City Bus Nr. 2857!
    const bus = new THREE.Group();
    const busGreen = new THREE.MeshStandardMaterial({ color: 0x1e5c45, roughness: 0.38, metalness: 0.22 });
    const glassWin = new THREE.MeshStandardMaterial({ color: 0x1d2b3a, roughness: 0.15, metalness: 0.55 });
    const tireMat = new THREE.MeshStandardMaterial({ color: 0x14161b, roughness: 0.85 });
    const headGlow = new THREE.MeshBasicMaterial({ color: 0xfff0b0 });

    const lowerBody = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.22, 0.38), busGreen);
    lowerBody.position.y = 0.2;
    const upperBody = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.2, 0.36), cream);
    upperBody.position.y = 0.4;
    const roof = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.05, 0.33), cream);
    roof.position.y = 0.52;

    // Side & front windows
    const sideWin = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.13, 0.37), glassWin);
    sideWin.position.y = 0.39;
    const frontWin = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.14, 0.3), glassWin);
    frontWin.position.set(0.455, 0.39, 0);

    // Chrome bumpers & headlights
    const bumpF = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.045, 0.4), chrome);
    bumpF.position.set(0.47, 0.11, 0);
    const bumpB = bumpF.clone();
    bumpB.position.x = -0.47;

    [-0.12, 0.12].forEach((hz) => {
      const hl = new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 10), headGlow);
      hl.position.set(0.47, 0.19, hz);
      bus.add(hl);
    });

    // 4 wheels
    const wheelGeo = new THREE.CylinderGeometry(0.085, 0.085, 0.055, 18);
    wheelGeo.rotateX(Math.PI / 2);
    [
      [-0.28, 0.085, 0.18],
      [-0.28, 0.085, -0.18],
      [0.28, 0.085, 0.18],
      [0.28, 0.085, -0.18],
    ].forEach(([wx, wy, wz]) => {
      const w = new THREE.Mesh(wheelGeo, tireMat);
      w.position.set(wx, wy, wz);
      bus.add(w);
    });

    // Road base plate
    const road = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.025, 0.56), dark);
    road.position.y = 0.012;
    bus.add(lowerBody, upperBody, roof, sideWin, frontWin, bumpF, bumpB, road);
    bus.position.y = -0.15;
    g.add(bus);
    g.userData.animate = (t) => { g.rotation.y = Math.sin(t * 0.45) * 0.45 + 0.35; };
  } else if (id === "vitrine:ampel") {
    // 1923 Traffic Signal + Glowing Carbon-Filament Lightbulb
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, 0.72, 12), dark);
    pole.position.set(-0.18, 0.12, 0);
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.44, 0.16), dark);
    box.position.set(-0.18, 0.38, 0);

    const redL = new THREE.Mesh(new THREE.SphereGeometry(0.045, 14, 14), new THREE.MeshBasicMaterial({ color: 0xff4444 }));
    redL.position.set(-0.18, 0.5, 0.08);
    const yelL = new THREE.Mesh(new THREE.SphereGeometry(0.045, 14, 14), new THREE.MeshBasicMaterial({ color: 0xffcc33 }));
    yelL.position.set(-0.18, 0.38, 0.08);
    const grnL = new THREE.Mesh(new THREE.SphereGeometry(0.045, 14, 14), new THREE.MeshBasicMaterial({ color: 0x33e688 }));
    grnL.position.set(-0.18, 0.26, 0.08);

    // Vintage Lightbulb beside it
    const sock = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.11, 16), gold);
    sock.position.set(0.22, 0.05, 0);
    const bulbGlass = new THREE.Mesh(
      new THREE.SphereGeometry(0.14, 20, 18),
      new THREE.MeshStandardMaterial({ color: 0xfff3cc, emissive: 0xe29a28, emissiveIntensity: 0.7, transparent: true, opacity: 0.72 })
    );
    bulbGlass.position.set(0.22, 0.22, 0);
    g.add(pole, box, redL, yelL, grnL, sock, bulbGlass);
    g.position.y = -0.15;
    g.userData.animate = (t) => {
      g.rotation.y = t * 0.4;
      const phase = Math.floor(t) % 3;
      redL.scale.setScalar(phase === 0 ? 1.25 : 0.7);
      yelL.scale.setScalar(phase === 1 ? 1.25 : 0.7);
      grnL.scale.setScalar(phase === 2 ? 1.25 : 0.7);
    };
  } else if (id === "vitrine:violine") {
    // Classical Viennese Violin + Leather Chronicle Book
    const body1 = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.05, 20), wood);
    body1.rotation.x = Math.PI / 2;
    body1.position.set(-0.12, 0.12, 0);
    const body2 = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.05, 20), wood);
    body2.rotation.x = Math.PI / 2;
    body2.position.set(-0.12, 0.29, 0);
    const neck = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.34, 0.03), dark);
    neck.position.set(-0.12, 0.5, 0);
    const bow = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.65, 8), gold);
    bow.rotation.z = -0.42;
    bow.position.set(0.06, 0.28, 0.05);
    // Chronicle book
    const book = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.08, 0.36), new THREE.MeshStandardMaterial({ color: 0x5c1f24, roughness: 0.6 }));
    book.position.set(0.24, 0.04, 0);
    const pages = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.06, 0.34), cream);
    pages.position.set(0.25, 0.04, 0);
    g.add(body1, body2, neck, bow, book, pages);
    g.position.y = -0.1;
    g.userData.animate = (t) => { g.rotation.y = t * 0.42; };
  } else if (id === "vitrine:timbuktu") {
    // Gilded Compass + Ancient Scroll
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.28, 0.06, 32), gold);
    disc.position.set(-0.1, 0.06, 0);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.022, 12, 48), brass);
    ring.rotation.x = 1.1;
    ring.position.set(-0.1, 0.26, 0);
    const needle = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.34, 6), new THREE.MeshBasicMaterial({ color: 0x5ed3c6 }));
    needle.rotation.z = Math.PI / 2;
    needle.position.set(-0.1, 0.12, 0);
    const scroll = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.46, 16), cream);
    scroll.rotation.z = Math.PI / 2.2;
    scroll.position.set(0.18, 0.16, 0.12);
    const seal = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.02, 16), new THREE.MeshStandardMaterial({ color: 0xb82828 }));
    seal.position.set(0.18, 0.22, 0.12);
    g.add(disc, ring, needle, scroll, seal);
    g.position.y = -0.05;
    g.userData.animate = (t) => { needle.rotation.y = t * 1.1; ring.rotation.z = t * 0.5; g.rotation.y = t * 0.3; };
  } else if (id === "vitrine:rednerpult") {
    // 1963 March on Washington Podium + Chrome Microphones
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.05, 0.36), wood);
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.54, 0.24), wood);
    body.position.y = 0.28;
    const desk = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.05, 0.34), wood);
    desk.position.y = 0.56;
    desk.rotation.x = 0.24;
    const seal = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.02, 20), gold);
    seal.rotation.x = Math.PI / 2;
    seal.position.set(0, 0.36, 0.13);
    g.add(base, body, desk, seal);
    [-0.1, 0, 0.1].forEach((mx) => {
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.16, 8), chrome);
      stem.position.set(mx, 0.64, 0.06);
      const mic = new THREE.Mesh(new THREE.CapsuleGeometry(0.022, 0.04, 6, 12), chrome);
      mic.position.set(mx, 0.73, 0.06);
      g.add(stem, mic);
    });
    g.position.y = -0.18;
    g.userData.animate = (t) => { g.rotation.y = Math.sin(t * 0.5) * 0.55; };
  } else if (id === "vitrine:gitarre") {
    // Vintage Electric Guitar + Rotating Gold Vinyl Record
    const guitar = new THREE.Group();
    const gBody = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.2, 0.055, 24), new THREE.MeshStandardMaterial({ color: 0xf4efe4, roughness: 0.3, metalness: 0.2 }));
    gBody.rotation.x = Math.PI / 2;
    const gNeck = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.42, 0.03), wood);
    gNeck.position.y = 0.34;
    const gHead = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.1, 0.03), gold);
    gHead.position.y = 0.58;
    guitar.add(gBody, gNeck, gHead);
    guitar.position.set(-0.18, 0.1, 0.06);
    guitar.rotation.z = 0.22;

    const vinyl = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.018, 36), gold);
    vinyl.rotation.x = Math.PI / 2.2;
    vinyl.position.set(0.22, 0.24, -0.04);
    const vLbl = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.024, 24), dark);
    vLbl.rotation.x = Math.PI / 2.2;
    vLbl.position.copy(vinyl.position);
    g.add(guitar, vinyl, vLbl);
    g.position.y = -0.1;
    g.userData.animate = (t) => { vinyl.rotation.y = t * 1.4; g.rotation.y = t * 0.38; };
  } else {
    // Space Shuttle Endeavour Orbiter + Orbital Arc
    const shuttle = new THREE.Group();
    const fus = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.1, 0.62, 16), cream);
    fus.rotation.z = Math.PI / 2;
    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.22, 16), dark);
    nose.rotation.z = -Math.PI / 2;
    nose.position.x = 0.42;
    const wings = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.022, 0.64), cream);
    wings.position.set(-0.08, -0.03, 0);
    const heat = new THREE.Mesh(new THREE.BoxGeometry(0.31, 0.015, 0.62), dark);
    heat.position.set(-0.08, -0.045, 0);
    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.24, 0.025), cream);
    tail.position.set(-0.24, 0.14, 0);
    const thrGlow = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.18, 12), new THREE.MeshBasicMaterial({ color: 0x5ed3c6 }));
    thrGlow.rotation.z = Math.PI / 2;
    thrGlow.position.x = -0.4;
    shuttle.add(fus, nose, wings, heat, tail, thrGlow);
    shuttle.rotation.set(0.15, 0.3, 0.38);
    shuttle.position.y = 0.22;

    const orbit = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.012, 10, 48), gold);
    orbit.rotation.x = 1.25;
    orbit.position.y = 0.16;
    g.add(shuttle, orbit);
    g.userData.animate = (t) => {
      shuttle.position.y = 0.22 + Math.sin(t * 2.2) * 0.04;
      g.rotation.y = t * 0.48;
    };
  }
  return g;
}

export function createVitrineShowcase(vitrine, x, z, plaqueTex) {
  const group = new THREE.Group();
  group.position.set(x, 0, z);

  const plinthMat = new THREE.MeshStandardMaterial({ color: 0x1b1e28, roughness: 0.42, metalness: 0.22 });
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xd4a44d, metalness: 0.85, roughness: 0.24 });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xdff6ff,
    transparent: true,
    opacity: 0.22,
    roughness: 0.08,
    metalness: 0.1,
    depthWrite: false,
  });

  // Museum Plinth
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.94, 1.38), plinthMat);
  plinth.position.y = 0.47;
  const brassTrim = new THREE.Mesh(new THREE.BoxGeometry(1.44, 0.055, 1.44), brassMat);
  brassTrim.position.y = 0.95;

  // Glass Showcase Box + Brass Corner Posts + Top Canopy Light
  const glassBox = new THREE.Mesh(new THREE.BoxGeometry(1.32, 1.08, 1.32), glassMat);
  glassBox.position.y = 1.52;
  const canopy = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.07, 1.4), plinthMat);
  canopy.position.y = 2.09;
  const canopyGlow = new THREE.Mesh(new THREE.PlaneGeometry(1.16, 1.16), new THREE.MeshBasicMaterial({ color: 0xfff3d4 }));
  canopyGlow.rotation.x = Math.PI / 2;
  canopyGlow.position.y = 2.05;

  [
    [-0.66, -0.66],
    [0.66, -0.66],
    [-0.66, 0.66],
    [0.66, 0.66],
  ].forEach(([cx, cz]) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1.12, 8), brassMat);
    post.position.set(cx, 1.52, cz);
    group.add(post);
  });

  // Detailed 3D Artifact inside the glass vitrine
  const artifact = buildArtifactModel(vitrine.id);
  artifact.position.y = 1.24;

  // Invisible click hitbox on the glass showcase -> steps visitor in front!
  const hitMesh = new THREE.Mesh(new THREE.BoxGeometry(1.46, 1.25, 1.46), new THREE.MeshBasicMaterial({ visible: false }));
  hitMesh.position.y = 1.52;
  hitMesh.userData.exhibit = vitrine;
  hitMesh.userData.hitKind = "art";

  // Dedicated Front Info-Tafel mounted on angled brass lectern -> click opens Split Overlay!
  const plaqueBack = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.56, 0.03), plinthMat);
  plaqueBack.position.set(0, 0.66, 0.78);
  plaqueBack.rotation.x = -0.32;

  const plaqueMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(0.82, 0.52),
    new THREE.MeshBasicMaterial({ map: plaqueTex })
  );
  plaqueMesh.position.set(0, 0.67, 0.8);
  plaqueMesh.rotation.x = -0.32;
  plaqueMesh.userData.exhibit = vitrine;
  plaqueMesh.userData.hitKind = "plaque";

  group.add(plinth, brassTrim, glassBox, canopy, canopyGlow, artifact, hitMesh, plaqueBack, plaqueMesh);

  return {
    group,
    hitMesh,
    plaqueMesh,
    animate: artifact.userData.animate || null,
  };
}
