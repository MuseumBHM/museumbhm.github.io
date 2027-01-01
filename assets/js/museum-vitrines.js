/* ==========================================================================
   MuseumBHM 3D — 7 Signature Live 3D Museum Display Vitrines
   One detailed 3D artifact showcase per Guided Tour, distributed across
   the 4 connected museum halls — each with its own clickable Info-Tafel!
   ========================================================================== */

import * as THREE from "../vendor/three.module.min.js";
import {
  getWoodTextures,
  getLeatherTextures,
  getContactShadowTexture,
} from "./pbr-studio.js?v=ue5-pbr-v4";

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

function makeBusSignTexture() {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 64;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#11161d";
  ctx.fillRect(0, 0, 256, 64);
  ctx.strokeStyle = "#d8b468";
  ctx.lineWidth = 3;
  ctx.strokeRect(3, 3, 250, 58);
  ctx.fillStyle = "#ffecaa";
  ctx.font = "800 22px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("2857 · CLEVELAND AVE", 128, 34);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeRoadTexture() {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#22262f";
  ctx.fillRect(0, 0, 256, 128);
  ctx.fillStyle = "#d9a944";
  for (let x = 14; x < 245; x += 48) {
    ctx.fillRect(x, 60, 28, 8);
  }
  ctx.fillStyle = "rgba(255,255,255,0.22)";
  ctx.fillRect(0, 6, 256, 4);
  ctx.fillRect(0, 118, 256, 4);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function buildArtifactModel(id) {
  const g = new THREE.Group();
  const woodTex = getWoodTextures("#7D4420", "#42200C");
  const walnutTex = getWoodTextures("#4B2A18", "#26140A");
  const leatherTex = getLeatherTextures("#5E2226", "#381114");

  const gold = new THREE.MeshStandardMaterial({ color: 0xe6b858, metalness: 0.92, roughness: 0.18 });
  const brass = new THREE.MeshStandardMaterial({ color: 0xc28f3d, metalness: 0.88, roughness: 0.24 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x181c26, metalness: 0.45, roughness: 0.38 });
  const chrome = new THREE.MeshStandardMaterial({ color: 0xedf2f8, metalness: 0.96, roughness: 0.1 });
  const woodLacquer = new THREE.MeshPhysicalMaterial({
    map: woodTex,
    roughness: 0.28,
    metalness: 0.04,
    clearcoat: 0.85,
    clearcoatRoughness: 0.14,
  });
  const walnutLacquer = new THREE.MeshPhysicalMaterial({
    map: walnutTex,
    roughness: 0.34,
    metalness: 0.05,
    clearcoat: 0.65,
    clearcoatRoughness: 0.22,
  });
  const cream = new THREE.MeshPhysicalMaterial({
    color: 0xf5efe3,
    roughness: 0.24,
    metalness: 0.04,
    clearcoat: 0.72,
    clearcoatRoughness: 0.16,
  });

  if (id === "vitrine:bus2857") {
    // AAA 1955 GM TDH-3612 Montgomery City Lines Bus Nr. 2857!
    const bus = new THREE.Group();
    const busGreen = new THREE.MeshPhysicalMaterial({
      color: 0x1b6146,
      roughness: 0.22,
      metalness: 0.18,
      clearcoat: 0.95,
      clearcoatRoughness: 0.1,
    });
    const winGlass = new THREE.MeshPhysicalMaterial({
      color: 0x1a2c3e,
      roughness: 0.06,
      metalness: 0.15,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.52,
    });
    const seatMat = new THREE.MeshStandardMaterial({ color: 0x6b3c23, roughness: 0.65 });
    const tireMat = new THREE.MeshStandardMaterial({ color: 0x14161a, roughness: 0.88 });
    const headGlow = new THREE.MeshBasicMaterial({ color: 0xfff2ba });
    const tailGlow = new THREE.MeshBasicMaterial({ color: 0xff3b3b });

    // Lower Green Skirt & Upper Cream Shell
    const lowerBody = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.21, 0.39), busGreen);
    lowerBody.position.y = 0.2;
    const beltTrim = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.024, 0.405), chrome);
    beltTrim.position.y = 0.305;

    // Window Pillars + Recessed Translucent Windows + Interior Bus Seats!
    const upperFront = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.18, 0.37), cream);
    upperFront.position.set(0.45, 0.4, 0);
    const upperBack = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.18, 0.37), cream);
    upperBack.position.set(-0.45, 0.4, 0);
    const windowGlassShell = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.155, 0.365), winGlass);
    windowGlassShell.position.y = 0.395;

    // Window mullions along both sides
    for (let px = -0.32; px <= 0.32; px += 0.16) {
      [-0.186, 0.186].forEach((pz) => {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.175, 0.014), cream);
        post.position.set(px, 0.4, pz);
        bus.add(post);
      });
    }

    // Interior Rows of Seats visible through glass!
    for (let sx = -0.3; sx <= 0.26; sx += 0.14) {
      [-0.1, 0.1].forEach((sz) => {
        const seat = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.095, 0.095), seatMat);
        seat.position.set(sx, 0.33, sz);
        bus.add(seat);
      });
    }

    // Sculpted Curved Roof Crown + Roof Vents
    const roofBase = new THREE.Mesh(new THREE.BoxGeometry(0.94, 0.045, 0.37), cream);
    roofBase.position.y = 0.505;
    const roofCrown = new THREE.Mesh(new THREE.CylinderGeometry(0.175, 0.175, 0.9, 18, 1, false, 0, Math.PI), cream);
    roofCrown.rotation.z = Math.PI / 2;
    roofCrown.rotation.x = -Math.PI / 2;
    roofCrown.scale.set(1, 1, 0.32);
    roofCrown.position.y = 0.525;
    [-0.22, 0.18].forEach((vx) => {
      const vent = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.025, 0.12), chrome);
      vent.position.set(vx, 0.575, 0);
      bus.add(vent);
    });

    // Authentic Glowing Destination Sign ("2857 · CLEVELAND AVE")
    const signBox = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.055, 0.28), dark);
    signBox.position.set(0.475, 0.505, 0);
    const signFace = new THREE.Mesh(
      new THREE.PlaneGeometry(0.25, 0.046),
      new THREE.MeshBasicMaterial({ map: makeBusSignTexture() })
    );
    signFace.rotation.y = Math.PI / 2;
    signFace.position.set(0.498, 0.505, 0);

    // Split Panoramic Front Windshield + Chrome Grill + Bumpers + Lights
    const frontGlass = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.145, 0.31), winGlass);
    frontGlass.position.set(0.478, 0.39, 0);
    const windshieldBar = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.15, 0.014), chrome);
    windshieldBar.position.set(0.482, 0.39, 0);

    const bumpF = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.042, 0.42), chrome);
    bumpF.position.set(0.495, 0.105, 0);
    const bumpB = bumpF.clone();
    bumpB.position.x = -0.495;

    [-0.125, 0.125].forEach((hz) => {
      const hlRing = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.02, 14), chrome);
      hlRing.rotation.z = Math.PI / 2;
      hlRing.position.set(0.482, 0.19, hz);
      const hl = new THREE.Mesh(new THREE.SphereGeometry(0.025, 12, 12), headGlow);
      hl.position.set(0.492, 0.19, hz);
      const tl = new THREE.Mesh(new THREE.SphereGeometry(0.02, 10, 10), tailGlow);
      tl.position.set(-0.488, 0.19, hz);
      bus.add(hlRing, hl, tl);
    });

    // 4 Rubber Tires with Recessed Chrome Hubcaps
    const wheelGeo = new THREE.CylinderGeometry(0.088, 0.088, 0.06, 22);
    wheelGeo.rotateX(Math.PI / 2);
    const hubGeo = new THREE.CylinderGeometry(0.048, 0.048, 0.066, 16);
    hubGeo.rotateX(Math.PI / 2);
    [
      [-0.29, 0.088, 0.185],
      [-0.29, 0.088, -0.185],
      [0.29, 0.088, 0.185],
      [0.29, 0.088, -0.185],
    ].forEach(([wx, wy, wz]) => {
      const w = new THREE.Mesh(wheelGeo, tireMat);
      w.position.set(wx, wy, wz);
      const hub = new THREE.Mesh(hubGeo, chrome);
      hub.position.set(wx, wy, wz);
      bus.add(w, hub);
    });

    // Textured Street Asphalt Base with Yellow Center Line
    const road = new THREE.Mesh(
      new THREE.BoxGeometry(1.08, 0.03, 0.6),
      new THREE.MeshStandardMaterial({ map: makeRoadTexture(), roughness: 0.82 })
    );
    road.position.y = 0.015;
    bus.add(
      lowerBody,
      beltTrim,
      upperFront,
      upperBack,
      windowGlassShell,
      roofBase,
      roofCrown,
      signBox,
      signFace,
      frontGlass,
      windshieldBar,
      bumpF,
      bumpB,
      road
    );
    bus.position.y = -0.16;
    g.add(bus);
    g.userData.animate = (t) => {
      g.rotation.y = Math.sin(t * 0.45) * 0.5 + 0.35;
    };
  } else if (id === "vitrine:ampel") {
    // 1923 Garrett Morgan Cast-Iron Traffic Signal + Blown-Glass Latimer Carbon-Filament Bulb
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 0.07, 16), dark);
    base.position.set(-0.2, 0.035, 0);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.044, 0.72, 16), dark);
    pole.position.set(-0.2, 0.38, 0);
    const housing = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.46, 0.17), brass);
    housing.position.set(-0.2, 0.52, 0);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.09, 4), dark);
    cap.rotation.y = Math.PI / 4;
    cap.position.set(-0.2, 0.79, 0);

    const makeLens = (y, hex) => {
      const visor = new THREE.Mesh(
        new THREE.CylinderGeometry(0.052, 0.052, 0.06, 14, 1, true, 0, Math.PI),
        dark
      );
      visor.rotation.z = Math.PI / 2;
      visor.rotation.y = Math.PI / 2;
      visor.position.set(-0.2, y + 0.015, 0.1);
      const lens = new THREE.Mesh(new THREE.SphereGeometry(0.045, 16, 14), new THREE.MeshBasicMaterial({ color: hex }));
      lens.position.set(-0.2, y, 0.088);
      g.add(visor, lens);
      return lens;
    };
    const redL = makeLens(0.65, 0xff4040);
    const yelL = makeLens(0.52, 0xffcc2a);
    const grnL = makeLens(0.39, 0x2de88a);

    // Sculpted Pear-Shaped Blown-Glass Latimer Lightbulb (LatheGeometry!)
    const sock = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.054, 0.12, 20), gold);
    sock.position.set(0.24, 0.12, 0);
    const bulbPts = [
      new THREE.Vector2(0.052, 0.0),
      new THREE.Vector2(0.058, 0.06),
      new THREE.Vector2(0.115, 0.14),
      new THREE.Vector2(0.145, 0.24),
      new THREE.Vector2(0.125, 0.34),
      new THREE.Vector2(0.065, 0.4),
      new THREE.Vector2(0.0, 0.415),
    ];
    const bulbGlass = new THREE.Mesh(
      new THREE.LatheGeometry(bulbPts, 28),
      new THREE.MeshPhysicalMaterial({
        color: 0xfff5d6,
        emissive: 0xd98a1c,
        emissiveIntensity: 0.45,
        roughness: 0.06,
        metalness: 0.05,
        clearcoat: 1.0,
        transparent: true,
        opacity: 0.58,
      })
    );
    bulbGlass.position.set(0.24, 0.17, 0);

    // Glowing Carbon Loop Filament inside the glass!
    const filament = new THREE.Mesh(
      new THREE.TorusGeometry(0.055, 0.008, 8, 24, Math.PI * 1.45),
      new THREE.MeshBasicMaterial({ color: 0xffe484 })
    );
    filament.position.set(0.24, 0.36, 0);
    filament.rotation.z = -Math.PI * 0.22;

    g.add(base, pole, housing, cap, sock, bulbGlass, filament);
    g.position.y = -0.18;
    g.userData.animate = (t) => {
      g.rotation.y = t * 0.38;
      const phase = Math.floor(t) % 3;
      redL.scale.setScalar(phase === 0 ? 1.28 : 0.68);
      yelL.scale.setScalar(phase === 1 ? 1.28 : 0.68);
      grnL.scale.setScalar(phase === 2 ? 1.28 : 0.68);
    };
  } else if (id === "vitrine:violine") {
    // Authentic Carved Concert Violin (ExtrudeGeometry) + Bow + Gilded Vienna Chronicle
    const vShape = new THREE.Shape();
    vShape.moveTo(0, -0.22);
    vShape.bezierCurveTo(0.18, -0.22, 0.19, -0.05, 0.08, 0.0);
    vShape.bezierCurveTo(0.15, 0.05, 0.14, 0.19, 0, 0.2);
    vShape.bezierCurveTo(-0.14, 0.19, -0.15, 0.05, -0.08, 0.0);
    vShape.bezierCurveTo(-0.19, -0.05, -0.18, -0.22, 0, -0.22);

    const vBody = new THREE.Mesh(
      new THREE.ExtrudeGeometry(vShape, { depth: 0.048, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.01, bevelSegments: 4 }),
      woodLacquer
    );
    vBody.position.set(-0.14, 0.26, -0.024);

    const fingerboard = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.36, 0.026), dark);
    fingerboard.position.set(-0.14, 0.48, 0.03);
    const scroll = new THREE.Mesh(new THREE.TorusGeometry(0.022, 0.01, 10, 18), woodLacquer);
    scroll.position.set(-0.14, 0.67, 0.02);
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.012, 0.022), cream);
    bridge.position.set(-0.14, 0.22, 0.045);
    const tailpiece = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.11, 0.016), dark);
    tailpiece.position.set(-0.14, 0.11, 0.042);

    // 4 Fine Metallic Violin Strings
    [-0.012, -0.004, 0.004, 0.012].forEach((sx) => {
      const str = new THREE.Mesh(new THREE.CylinderGeometry(0.0018, 0.0018, 0.54, 6), chrome);
      str.position.set(-0.14 + sx, 0.38, 0.052);
      g.add(str);
    });

    // Horsehair Bow
    const bowStick = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.008, 0.68, 10), woodLacquer);
    bowStick.rotation.z = -0.36;
    bowStick.position.set(0.05, 0.32, 0.06);
    const bowHair = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.003, 0.64, 6), cream);
    bowHair.rotation.z = -0.36;
    bowHair.position.set(0.065, 0.31, 0.06);

    // Gilded Leather Vienna Chronicle Book
    const bookCover = new THREE.Mesh(
      new THREE.BoxGeometry(0.3, 0.085, 0.38),
      new THREE.MeshStandardMaterial({ map: leatherTex.map, bumpMap: leatherTex.bumpMap, bumpScale: 0.015, roughness: 0.52 })
    );
    bookCover.position.set(0.24, 0.045, 0);
    const bookPages = new THREE.Mesh(new THREE.BoxGeometry(0.275, 0.062, 0.355), cream);
    bookPages.position.set(0.255, 0.045, 0);
    const bookGold = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.09, 0.22), gold);
    bookGold.position.set(0.24, 0.045, 0);

    g.add(vBody, fingerboard, scroll, bridge, tailpiece, bowStick, bowHair, bookCover, bookPages, bookGold);
    g.position.y = -0.12;
    g.userData.animate = (t) => {
      g.rotation.y = t * 0.4;
    };
  } else if (id === "vitrine:timbuktu") {
    // Engraved Brass Astrolabe + Spinning Compass + Illuminated Timbuktu Manuscript
    const baseDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.28, 0.055, 36), brass);
    baseDisc.position.set(-0.1, 0.04, 0);
    const dialPlate = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.062, 32), dark);
    dialPlate.position.set(-0.1, 0.042, 0);
    const ringOuter = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.022, 14, 48), gold);
    ringOuter.rotation.x = 1.05;
    ringOuter.position.set(-0.1, 0.3, 0);
    const ringInner = new THREE.Mesh(new THREE.TorusGeometry(0.23, 0.016, 12, 40), brass);
    ringInner.rotation.y = 0.7;
    ringInner.position.set(-0.1, 0.3, 0);
    const needle = new THREE.Mesh(
      new THREE.ConeGeometry(0.036, 0.36, 6),
      new THREE.MeshPhysicalMaterial({ color: 0x5ed3c6, emissive: 0x165e58, roughness: 0.15, clearcoat: 1.0 })
    );
    needle.rotation.z = Math.PI / 2;
    needle.position.set(-0.1, 0.1, 0);

    // Illuminated Parchment Scroll with Gold Finials & Red Seal
    const scroll = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.48, 20), cream);
    scroll.rotation.z = Math.PI / 2.2;
    scroll.position.set(0.2, 0.16, 0.1);
    const seal = new THREE.Mesh(
      new THREE.CylinderGeometry(0.045, 0.045, 0.022, 18),
      new THREE.MeshPhysicalMaterial({ color: 0xb02222, roughness: 0.3, clearcoat: 0.7 })
    );
    seal.position.set(0.2, 0.225, 0.1);
    g.add(baseDisc, dialPlate, ringOuter, ringInner, needle, scroll, seal);
    g.position.y = -0.06;
    g.userData.animate = (t) => {
      needle.rotation.y = t * 1.1;
      ringOuter.rotation.z = t * 0.45;
      ringInner.rotation.x = t * 0.6;
      g.rotation.y = t * 0.28;
    };
  } else if (id === "vitrine:rednerpult") {
    // 1963 March on Washington Burled-Walnut Lectern + 4 Ribbed-Chrome Shure-55 Microphones
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.055, 0.4), walnutLacquer);
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.54, 0.26), walnutLacquer);
    body.position.y = 0.29;
    const desk = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.05, 0.36), walnutLacquer);
    desk.position.y = 0.57;
    desk.rotation.x = 0.24;
    const paper = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.012, 0.24), cream);
    paper.position.set(0, 0.6, 0.0);
    paper.rotation.x = 0.24;
    const seal = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.022, 24), gold);
    seal.rotation.x = Math.PI / 2;
    seal.position.set(0, 0.37, 0.14);
    g.add(base, body, desk, paper, seal);

    [-0.14, -0.048, 0.048, 0.14].forEach((mx, idx) => {
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.01, 0.17 + (idx % 2) * 0.03, 10), chrome);
      stem.position.set(mx, 0.66, 0.07);
      const micHead = new THREE.Mesh(new THREE.CapsuleGeometry(0.024, 0.045, 8, 16), chrome);
      micHead.position.set(mx, 0.76 + (idx % 2) * 0.025, 0.07);
      const micBand = new THREE.Mesh(new THREE.TorusGeometry(0.024, 0.004, 8, 18), dark);
      micBand.rotation.x = Math.PI / 2;
      micBand.position.copy(micHead.position);
      g.add(stem, micHead, micBand);
    });
    g.position.y = -0.18;
    g.userData.animate = (t) => {
      g.rotation.y = Math.sin(t * 0.48) * 0.55;
    };
  } else if (id === "vitrine:gitarre") {
    // Sister Rosetta Tharpe Sculpted Double-Cutaway Electric Guitar + Clearcoat Gold Vinyl LP
    const guitar = new THREE.Group();
    const gShape = new THREE.Shape();
    gShape.moveTo(0, -0.22);
    gShape.bezierCurveTo(0.2, -0.22, 0.21, -0.04, 0.1, 0.02);
    gShape.bezierCurveTo(0.16, 0.09, 0.14, 0.2, 0.04, 0.18);
    gShape.lineTo(0.03, 0.13);
    gShape.lineTo(-0.03, 0.13);
    gShape.lineTo(-0.04, 0.18);
    gShape.bezierCurveTo(-0.14, 0.2, -0.16, 0.09, -0.1, 0.02);
    gShape.bezierCurveTo(-0.21, -0.04, -0.2, -0.22, 0, -0.22);

    const gBody = new THREE.Mesh(
      new THREE.ExtrudeGeometry(gShape, { depth: 0.048, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.008, bevelSegments: 4 }),
      cream
    );
    gBody.position.z = -0.024;
    const gNeck = new THREE.Mesh(new THREE.BoxGeometry(0.046, 0.44, 0.028), walnutLacquer);
    gNeck.position.set(0, 0.34, 0.01);
    const gHead = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.11, 0.028), gold);
    gHead.position.set(0, 0.59, 0.01);
    const pickup1 = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.042, 0.016), chrome);
    pickup1.position.set(0, 0.02, 0.035);
    const pickup2 = pickup1.clone();
    pickup2.position.y = -0.065;
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.022, 0.018), gold);
    bridge.position.set(0, -0.13, 0.035);
    guitar.add(gBody, gNeck, gHead, pickup1, pickup2, bridge);
    guitar.position.set(-0.18, 0.14, 0.06);
    guitar.rotation.z = 0.22;

    const vinyl = new THREE.Mesh(
      new THREE.CylinderGeometry(0.25, 0.25, 0.016, 48),
      new THREE.MeshPhysicalMaterial({ color: 0xe6b856, metalness: 0.94, roughness: 0.14, clearcoat: 1.0 })
    );
    vinyl.rotation.x = Math.PI / 2.2;
    vinyl.position.set(0.22, 0.26, -0.04);
    const vLbl = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.088, 0.022, 24), dark);
    vLbl.rotation.x = Math.PI / 2.2;
    vLbl.position.copy(vinyl.position);
    g.add(guitar, vinyl, vLbl);
    g.position.y = -0.1;
    g.userData.animate = (t) => {
      vinyl.rotation.y = t * 1.4;
      g.rotation.y = t * 0.36;
    };
  } else {
    // Space Shuttle Endeavour (STS-47) — Sculpted Delta Wings, Cockpit Windows, OMS Pods & SSME Nozzles
    const shuttle = new THREE.Group();
    const fus = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.102, 0.64, 24), cream);
    fus.rotation.z = Math.PI / 2;
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.088, 20, 16), cream);
    nose.scale.set(2.3, 1, 1);
    nose.position.x = 0.32;
    const noseCap = new THREE.Mesh(new THREE.SphereGeometry(0.045, 16, 12), dark);
    noseCap.scale.set(1.8, 0.9, 0.9);
    noseCap.position.x = 0.48;

    // Cockpit Windows
    const cockpit = new THREE.Mesh(
      new THREE.BoxGeometry(0.075, 0.036, 0.105),
      new THREE.MeshPhysicalMaterial({ color: 0x0e1826, roughness: 0.05, clearcoat: 1.0 })
    );
    cockpit.position.set(0.32, 0.058, 0);

    // Swept Delta Wings (ExtrudeGeometry!)
    const wShape = new THREE.Shape();
    wShape.moveTo(0.24, 0.07);
    wShape.lineTo(-0.28, 0.36);
    wShape.lineTo(-0.32, 0.32);
    wShape.lineTo(-0.32, -0.32);
    wShape.lineTo(-0.28, -0.36);
    wShape.lineTo(0.24, -0.07);
    wShape.closePath();
    const wings = new THREE.Mesh(
      new THREE.ExtrudeGeometry(wShape, { depth: 0.022, bevelEnabled: true, bevelThickness: 0.005, bevelSize: 0.005 }),
      cream
    );
    wings.rotation.x = Math.PI / 2;
    wings.position.set(0, -0.028, 0);

    const heatShield = new THREE.Mesh(
      new THREE.ExtrudeGeometry(wShape, { depth: 0.012, bevelEnabled: false }),
      dark
    );
    heatShield.rotation.x = Math.PI / 2;
    heatShield.scale.set(0.98, 0.98, 1);
    heatShield.position.set(0, -0.046, 0);

    // Vertical Tail Fin + Twin OMS Pods + 3 SSME Main Engine Nozzles
    const tailShape = new THREE.Shape();
    tailShape.moveTo(-0.08, 0);
    tailShape.lineTo(-0.28, 0.27);
    tailShape.lineTo(-0.34, 0.27);
    tailShape.lineTo(-0.3, 0);
    tailShape.closePath();
    const tail = new THREE.Mesh(new THREE.ExtrudeGeometry(tailShape, { depth: 0.024, bevelEnabled: false }), cream);
    tail.position.set(0, 0.05, -0.012);

    [-0.072, 0.072].forEach((oz) => {
      const oms = new THREE.Mesh(new THREE.CapsuleGeometry(0.036, 0.12, 8, 14), cream);
      oms.rotation.z = Math.PI / 2;
      oms.position.set(-0.26, 0.048, oz);
      shuttle.add(oms);
    });

    [
      [-0.35, 0.035, 0],
      [-0.35, -0.025, -0.045],
      [-0.35, -0.025, 0.045],
    ].forEach(([nx, ny, nz]) => {
      const nozzle = new THREE.Mesh(new THREE.ConeGeometry(0.034, 0.085, 14), dark);
      nozzle.rotation.z = -Math.PI / 2;
      nozzle.position.set(nx, ny, nz);
      shuttle.add(nozzle);
    });

    const thrGlow = new THREE.Mesh(
      new THREE.ConeGeometry(0.068, 0.22, 16),
      new THREE.MeshBasicMaterial({ color: 0x5ed3c6, transparent: true, opacity: 0.78 })
    );
    thrGlow.rotation.z = Math.PI / 2;
    thrGlow.position.x = -0.48;
    shuttle.add(fus, nose, noseCap, cockpit, wings, heatShield, tail, thrGlow);
    shuttle.rotation.set(0.15, 0.3, 0.38);
    shuttle.position.y = 0.22;

    const orbit = new THREE.Mesh(new THREE.TorusGeometry(0.44, 0.012, 12, 56), gold);
    orbit.rotation.x = 1.25;
    orbit.position.y = 0.16;
    g.add(shuttle, orbit);
    g.userData.animate = (t) => {
      shuttle.position.y = 0.22 + Math.sin(t * 2.2) * 0.04;
      g.rotation.y = t * 0.45;
    };
  }

  g.traverse((obj) => {
    if (obj.isMesh) {
      obj.castShadow = true;
      obj.receiveShadow = true;
    }
  });
  return g;
}

export function createVitrineShowcase(vitrine, x, z, plaqueTex) {
  const group = new THREE.Group();
  group.position.set(x, 0, z);

  const walnutTex = getWoodTextures("#27211E", "#151210");
  const plinthMat = new THREE.MeshPhysicalMaterial({
    map: walnutTex,
    roughness: 0.38,
    metalness: 0.12,
    clearcoat: 0.45,
  });
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xe2b45a, metalness: 0.92, roughness: 0.18 });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xeaf8ff,
    transparent: true,
    opacity: 0.17,
    roughness: 0.04,
    metalness: 0.08,
    clearcoat: 1.0,
    clearcoatRoughness: 0.02,
    depthWrite: false,
  });

  // Grounded Soft AO Contact Shadow on Museum Floor
  const aoFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(2.15, 2.15),
    new THREE.MeshBasicMaterial({
      map: getContactShadowTexture(),
      transparent: true,
      depthWrite: false,
      opacity: 0.8,
    })
  );
  aoFloor.rotation.x = -Math.PI / 2;
  aoFloor.position.y = 0.012;

  // Beveled Museum Plinth with Brass Base & Top Molding
  const baseKick = new THREE.Mesh(new THREE.BoxGeometry(1.46, 0.08, 1.46), brassMat);
  baseKick.position.y = 0.04;
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.88, 1.38), plinthMat);
  plinth.position.y = 0.5;
  plinth.castShadow = true;
  plinth.receiveShadow = true;
  const brassTrim = new THREE.Mesh(new THREE.BoxGeometry(1.44, 0.055, 1.44), brassMat);
  brassTrim.position.y = 0.96;

  // Clearcoat Physical Glass Showcase + Mitered Brass Corner Posts + Recessed LED Canopy
  const glassBox = new THREE.Mesh(new THREE.BoxGeometry(1.32, 1.08, 1.32), glassMat);
  glassBox.position.y = 1.53;
  const canopy = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.075, 1.42), plinthMat);
  canopy.position.y = 2.1;
  const canopyTrim = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.026, 1.45), brassMat);
  canopyTrim.position.y = 2.065;
  const canopyGlow = new THREE.Mesh(
    new THREE.PlaneGeometry(1.16, 1.16),
    new THREE.MeshBasicMaterial({ color: 0xfff6dc })
  );
  canopyGlow.rotation.x = Math.PI / 2;
  canopyGlow.position.y = 2.055;

  [
    [-0.66, -0.66],
    [0.66, -0.66],
    [-0.66, 0.66],
    [0.66, 0.66],
  ].forEach(([cx, cz]) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.019, 0.019, 1.12, 12), brassMat);
    post.position.set(cx, 1.53, cz);
    group.add(post);
  });

  // High-Detail 3D Hero Artifact inside the glass vitrine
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

  group.add(
    aoFloor,
    baseKick,
    plinth,
    brassTrim,
    glassBox,
    canopy,
    canopyTrim,
    canopyGlow,
    artifact,
    hitMesh,
    plaqueBack,
    plaqueMesh
  );

  return {
    group,
    hitMesh,
    plaqueMesh,
    animate: artifact.userData.animate || null,
  };
}

