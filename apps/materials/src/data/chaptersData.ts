import { SectorData } from '../types/game';

export const SECTORS: SectorData[] = [
  {
    id: 'sector-1',
    number: 1,
    title: 'De Mechanische Kern',
    subtitle: 'Stijfheid, Trekproef & Plasticiteit',
    chapters: ['H2 Stijfheid & Elastisch Gedrag', 'H10 Plasticiteit, Trekgedrag & Hardheid'],
    stationSystem: 'Trekstangen & Primair Drukchassis',
    description: 'De hoofdtandwielen en structurele trekbalken van Station Chronos hebben zware schokgolven te verduren gekregen. Herstel de mechanische integriteit door spanning, rek, de wet van Hooke, Poisson-dwarscontractie en plastische rekversteviging toe te passen.',
    rewardXP: 350,
    narrativeBriefing: {
      speaker: 'Ir. Veda (Hoofdingenieur)',
      text: 'Ingenieur! De kunstmatige zwaartekrachtrotor vertoont alarmerende elastische rekken. We moeten direct bepalen of onze structurele stangen binnen het elastisch gebied blijven of al plastisch vervormen. Analyseer de trekcurven en pas de veralgemeende wet van Hooke toe!',
      criticalWarning: 'Onthoud: stijfheid E is de atomaire veerconstante (weerstand tegen elastische vervorming), terwijl sterkte (Rm of Re) de weerstand tegen plastische deformatie of breuk is!'
    },
    steps: [
      {
        id: 's1-step-1',
        title: 'Stijfheid vs. Sterkte vs. Elasticiteit',
        context: 'Twee ingenieursassistenten ruziën over een vervangende trekstaaf voor de reactorophanging. Assistent A beweert dat koudwalsen de E-modulus van staal verhoogt. Assistent B stelt dat warmtebehandeling de stijfheid E verdubbelt.',
        theorySnippet: 'Stijfheid (E-modulus) wordt fundamenteel bepaald door de sterkte en kromming van de atomaire bindingen (d²E/dr² bij r0). Koudvervormen verhoogt weliswaar de vloeigrens Re (sterkte) via dislocatie-opstopping, maar verandert de E-modulus van staal nauwelijks (E ≈ 210 GPa blijft constant)!',
        formula: 'σeng = E · εeng  (lineair elastisch gebied)',
        taskType: 'multiple-choice',
        question: 'Welke stelling over stijfheid, sterkte en elasticiteit is volgens de materiaalkunde correct?',
        choices: [
          {
            id: 'c1',
            text: 'Warmtebehandeling en koudvervormen kunnen de E-modulus (stijfheid) met meer dan 50% verhogen.',
            isCorrect: false,
            explanation: 'Fout! De E-modulus is een stofeigenschap direct gekoppeld aan de bindingsenergiecurve tussen de atomen; microstructuurwijzigingen veranderen E nauwelijks.'
          },
          {
            id: 'c2',
            text: 'De E-modulus is nagenoeg onafhankelijk van koudvervorming; rekversteviging verhoogt enkel de vloeigrens (sterkte).',
            isCorrect: true,
            explanation: 'Exact! Koudvervormen introduceert dislocaties die elkaar blokkeren, wat Re (sterkte) verhoogt, maar de atomaire veerconstante E blijft ongewijzigd.'
          },
          {
            id: 'c3',
            text: 'Elasticiteit betekent dat een materiaal niet kan breken bij hoge spanningen.',
            isCorrect: false,
            explanation: 'Fout! Elasticiteit betekent enkel dat de vervorming volledig omkeerbaar is bij ontlasten.'
          }
        ],
        explanation: 'De E-modulus (stijfheid) is inherent aan de chemische bindingen van het element/kristalrooster. Vloeigrens en treksterkte daarentegen zijn microstructuurgevoelig (korrelgrootte, dislocatiedichtheid, precipitaten).'
      },
      {
        id: 's1-step-2',
        title: 'Dwarscontractie & Poissonverhouding',
        context: 'Een cilindrische titanium trekstang (L0 = 2000 mm, diameter d0 = 40 mm) wordt belast met een trekkracht. De langsrek bedraagt εlong = +0.002 (0.20%). Voor dit titanium geldt ν = 0.34.',
        theorySnippet: 'De Poissonverhouding is gedefinieerd als ν = - εtrans / εlong. Bij trek wordt de staaf langer (εlong > 0) en dunner (εtrans < 0). De relatieve volumeverandering voor kleine rekken is ΔV/V0 ≈ εlong · (1 - 2ν).',
        formula: 'εtrans = - ν · εlong  |  Δd = d0 · εtrans',
        taskType: 'calculation',
        question: 'Bereken de diameterverandering Δd van de titanium staaf (in micrometer, µm). Let op: voer de absolute waarde in.',
        correctNumericValue: 27.2,
        tolerance: 0.05,
        unit: 'µm',
        hint: 'εtrans = -0.34 × 0.002 = -0.00068. Δd = 40 mm × (-0.00068) = -0.0272 mm = -27.2 µm.',
        explanation: 'De dwarscontractie levert εtrans = -ν · εlong = -0.34 · 0.002 = -0.00068. Vermenigvuldigd met de begindiameter d0 = 40 mm geeft dit Δd = -0.0272 mm, oftewel een insnoering van 27.2 µm.'
      },
      {
        id: 's1-step-3',
        title: 'Technische vs. Ware Spanning & Hollomon-wet',
        context: 'In de trekbanksimulator trekken we een staalmonster. Vlak voor de treksterkte Rm bereikt wordt bij uniforme rek, meet de sensor een technische rek εeng = 0.15 (15%) en een technische spanning σeng = 450 MPa.',
        theorySnippet: 'Bij grote plastische vervormingen verandert de werkelijke dwarsdoorsnede A aanzienlijk. Tot aan insnoering (necking) geldt wegens constant volume (A0·L0 = A·L): σtrue = σeng · (1 + εeng) en εtrue = ln(1 + εeng). Volgens de wet van Hollomon geldt bovendien σtrue = K · (εtrue)^n.',
        formula: 'σtrue = σeng · (1 + εeng)  |  εtrue = ln(1 + εeng)',
        taskType: 'calculation',
        question: 'Bereken de WARE spanning σtrue (in MPa) bij deze meettoestand.',
        correctNumericValue: 517.5,
        tolerance: 0.02,
        unit: 'MPa',
        hint: 'σtrue = 450 MPa × (1 + 0.15) = 450 × 1.15 = 517.5 MPa.',
        explanation: 'Doordat de doorsnede inkrimpt (A < A0), moet dezelfde kracht F gedragen worden door een kleiner oppervlak, waardoor de ware spanning (517.5 MPa) aanzienlijk hoger is dan de technische spanning (450 MPa).'
      },
      {
        id: 's1-step-4',
        title: 'Considère Criterium voor Insnoering',
        context: 'De hoofdingenieur wil weten wanneer een plaat tijdens het dieptrekken lokaal begint in te snoeren (nekken). Het materiaal volgt de wet van Hollomon: σtrue = 800 · (εtrue)^0.22 MPa.',
        theorySnippet: 'Volgens het criterium van Considère treedt diffuse insnoering (het maximum in de technische trekcurve dσeng/dεeng = 0) exact op wanneer dσtrue/dεtrue = σtrue. Voor een Hollomon-materiaal σtrue = K·ε^n leidt dit tot de fundamentele regel: εtrue,necking = n!',
        formula: 'dσtrue / dεtrue = σtrue  ==>  εtrue = n  bij de treksterkte Rm',
        taskType: 'multiple-choice',
        question: 'Bij welke ware rek εtrue vangt de insnoering aan voor dit materiaal?',
        choices: [
          {
            id: 'c1',
            text: 'εtrue = 0.22 (exact gelijk aan de verstevigingsexponent n)',
            isCorrect: true,
            explanation: 'Correct! Dit is het befaamde Considère-criterium: de plastische versteviging kan de geometrische dwarsdoorsnedeverkleining net niet meer compenseren zodra εtrue = n.'
          },
          {
            id: 'c2',
            text: 'εtrue = 800 / 0.22 = 3636',
            isCorrect: false,
            explanation: 'Fout! 800 is de K-waarde (in MPa), niet de rek.'
          },
          {
            id: 'c3',
            text: 'εtrue = 0.002 (de 0.2% proefrekgrens)',
            isCorrect: false,
            explanation: 'Fout! 0.002 is de conventionele grens voor Rp0.2 (het begin van vloeien), niet van insnoering.'
          }
        ],
        explanation: 'De verstevigingsexponent n geeft direct de maximale gelijkmatige rek aan die een metaal kan ondergaan vóór insnoering plaatsvindt.'
      }
    ]
  },

  {
    id: 'sector-2',
    number: 2,
    title: 'De Atomaire Matrix',
    subtitle: 'Bindingen, Kristalroosters & Miller-indices',
    chapters: ['H3 De Opbouw van Materie', 'H6 Orde en Chaos', 'H7 Beschrijving van Kristalstructuren'],
    stationSystem: 'Warp-spoelen & Diamant-vensters',
    description: 'In Sector 2 ontmoeten we de microscopische fundamenten: primaire en secundaire bindingen, de potentiaalkuil, KVG (FCC), KRG (BCC), HDP (HCP), pakkingsfactoren en Miller-indices van vlakken en richtingen.',
    rewardXP: 380,
    narrativeBriefing: {
      speaker: 'Dr. Aris (AI)',
      text: 'Sensorwaarschuwing: Het kristalrooster van de deflectorspoel is onderhevig aan allotrope fasen. Als ijzer van KRG overgaat naar KVG, treedt er een volumeverandering op door het verschil in atomaire pakkingsfactor (0.68 vs 0.74)! Herbereken de Miller-indices en kristalparameters om een breuk te vermijden.',
      criticalWarning: 'Onthoud: KVG (FCC) heeft de dichtste stapeling (APF = 0.74) en 12 coördinatiegetal. KRG (BCC) heeft APF = 0.68 en CN = 8!'
    },
    steps: [
      {
        id: 's2-step-1',
        title: 'De Potentiaalkuil & Atomaire Eigenschappen',
        context: 'Je bestudeert de interactiepotentiaal E(r) tussen twee atomen. De diepte van de kuil E0 en de kromming (d²E/dr² bij r0) bepalen de macroscopische materiaaleigenschappen.',
        theorySnippet: '1) Diepe kuil (grote E0) → Hoge smelttemperatuur Tm en hoge bindingsenergie.\n2) Hoge kromming bij r0 → Hoge elasticiteitsmodulus E (stijfheid).\n3) Asymmetrie van de kuil → Thermische uitzetting α! Als atomen warmer worden en trillen, schuift hun gemiddelde positie naar rechts op door de asymmetrische afstoting.',
        formula: 'F(r) = dE/dr  |  E0 ∝ (d²E/dr²)|r0',
        taskType: 'multiple-choice',
        question: 'Welk materiaal zal de LAAGSTE lineaire thermische uitzettingscoëfficiënt α en de HOOGSTE E-modulus hebben?',
        choices: [
          {
            id: 'c1',
            text: 'Een polymeer met zwakke secundaire Van der Waals-bindingen tussen de ketens.',
            isCorrect: false,
            explanation: 'Fout! Zwakke bindingen hebben een ondiepe, sterk asymmetrische kuil, resulterend in lage E en zeer hoge thermische uitzetting.'
          },
          {
            id: 'c2',
            text: 'Een keramiek met sterke covalente/ionische bindingen (zeer diepe en scherpe potentiaalkuil).',
            isCorrect: true,
            explanation: 'Uitstekend! Covalente en ionische bindingen (bv. diamant, Al2O3, SiC) hebben extreem diepe, steile en symmetrische kuilen, resulterend in gigantische E-modulus, hoog smeltpunt en zeer lage α.'
          },
          {
            id: 'c3',
            text: 'Een zacht loodrooster (Pb) met lage bindingsenergie.',
            isCorrect: false,
            explanation: 'Fout! Lood heeft een lage smelttemperatuur, lage stijfheid en relatief hoge uitzetting.'
          }
        ],
        explanation: 'De thermische uitzetting is direct gekoppeld aan de asymmetrie van de potentiële energiekromme: hoe dieper en stijver de binding, hoe minder uitzetting.'
      },
      {
        id: 's2-step-2',
        title: 'KVG (FCC) vs. KRG (BCC) Geometrie',
        context: 'Puur ijzer (Fe) is bij kamertemperatuur KRG (BCC, α-ferriet) met roosterconstante a = 0.2866 nm. Boven 912°C transformeert het allotroop naar KVG (FCC, γ-austeniet).',
        theorySnippet: 'Voor KRG (Body-Centered Cubic / Kubisch Ruimtelijk Gecentreerd):\n- Atomen raken elkaar langs de ruimtediagonaal: a · √3 = 4 · R\n- Aantal atomen per eenheidscel: 8 hoekatomen × 1/8 + 1 middenatoom = 2 atomen\n- Atomaire pakkingsfactor APF = (2 · 4/3 π R³) / a³ ≈ 0.68\nVoor KVG (Face-Centered Cubic / Kubisch Vlakgecentreerd):\n- Atomen raken elkaar langs de vlakdiagonaal: a · √2 = 4 · R\n- 4 atomen per cel, APF = 0.74',
        formula: 'a_KRG · √3 = 4 · R  ==>  R = (a · √3) / 4',
        taskType: 'calculation',
        question: 'Bereken de atoomstraal R van α-ijzer (KRG) met roosterparameter a = 0.2866 nm (in nanometer).',
        correctNumericValue: 0.1241,
        tolerance: 0.03,
        unit: 'nm',
        hint: 'R = (0.2866 nm × √3) / 4 = (0.2866 × 1.73205) / 4 = 0.1241 nm.',
        explanation: 'In het KRG rooster raken de atomen elkaar over de lichaamsdiagonaal van lengte a√3, die gelijk is aan 4R (één straal in elke hoek plus de volledige diameter 2R van het centrale atoom). Dit geeft R = 0.1241 nm (124.1 pm).'
      },
      {
        id: 's2-step-3',
        title: 'Miller-indices van Richtingen & Vlakken',
        context: 'De deflectorspoel moet kristallografisch uitgelijnd worden. Een roosterrichting loopt van de oorsprong (0,0,0) naar het punt met coördinaten x = 1, y = 1/2, z = 0.',
        theorySnippet: 'Om de Miller-indices van een richting [u v w] te bepalen:\n1. Bepaal de vectorkomponenten van eindpunt min beginpunt.\n2. Verminder of vermenigvuldig met de kleinste gemeenschappelijke noemer om gehele getallen te verkrijgen.\n3. Plaats tussen rechte haken [u v w]. Negatieve waarden krijgen een overstreping (streepje erboven).',
        formula: 'Vector (1, 1/2, 0) · 2 = [2 1 0]',
        taskType: 'multiple-choice',
        question: 'Wat zijn de Miller-indices van deze kristalrichting?',
        choices: [
          {
            id: 'c1',
            text: '[2 1 0]',
            isCorrect: true,
            explanation: 'Correct! (1, 1/2, 0) vermenigvuldigd met 2 levert de kleinste gehele getallen [2 1 0].'
          },
          {
            id: 'c2',
            text: '(1 2 0)',
            isCorrect: false,
            explanation: 'Fout! Ronde haakjes (h k l) worden gebruikt voor vlakken, niet voor richtingen.'
          },
          {
            id: 'c3',
            text: '[1 0.5 0]',
            isCorrect: false,
            explanation: 'Fout! Miller-indices moeten altijd gehele getallen zijn.'
          }
        ],
        explanation: 'Richtingen worden aangeduid met rechte haken [u v w] van gehele getallen. Vlakken met ronde haakjes (h k l) op basis van de reciproke snijpunten.'
      }
    ]
  },

  {
    id: 'sector-3',
    number: 3,
    title: 'Thermodynamica & Geleiding',
    subtitle: 'Thermische Uitzetting, Weerstand & Bandgaten',
    chapters: ['H4 Thermische Uitzetting & Smelttemperatuur', 'H5 Elektrische en Thermische Geleidbaarheid'],
    stationSystem: 'Thermische Schilding & Cryogene Superconductors',
    description: 'De buitenschil van Station Chronos ervaart temperatuursschommelingen van -150°C tot +300°C. Analyseer verhinderde uitzetting met een speling, de wet van Fourier, energiebanden en extrinsieke halfgeleiders.',
    rewardXP: 390,
    narrativeBriefing: {
      speaker: 'Ir. Veda (Hoofdingenieur)',
      text: 'Het hitteschild zit opgesloten tussen twee starre steunen. Als de uitzetting verhinderd wordt, ontstaan er enorme drukspanningen die knik kunnen veroorzaken! Bovendien moeten we de juiste halfgeleiders voor de temperatuursensoren selecteren.',
      criticalWarning: 'Pas op: Bij speling δ zet het materiaal eerst ongehinderd uit tot de speling dicht is: ΔL_vrij = α · L0 · ΔT. Pas voor de resterende uitzetting ontstaat elastische drukspanning σ = -E · (ΔL_rest / L0)!'
    },
    steps: [
      {
        id: 's3-step-1',
        title: 'Integratieoefening: Uitzetting met een Speling',
        context: 'Een stalen balk (L0 = 5.0 m, E = 200 GPa, α = 12 × 10⁻⁶ K⁻¹) bevindt zich tussen twee starre wanden met een initiële speling δ = 1.2 mm bij T1 = 20°C. De temperatuur stijgt naar T2 = 70°C (dus ΔT = 50 K).',
        theorySnippet: '1. Vrije thermische uitzetting: ΔL_th = α · L0 · ΔT.\n2. Als ΔL_th > δ, botst de balk tegen de wand. De verhinderde rek is ε_verhinderd = (ΔL_th - δ) / L0.\n3. De resulterende thermische drukspanning bedraagt σ = - E · ε_verhinderd.',
        formula: 'ΔL_th = α · L0 · ΔT  |  σ = - E · [(ΔL_th - δ) / L0]',
        taskType: 'calculation',
        question: 'Bereken de thermische drukspanning in de balk bij 70°C (in MPa, absolute waarde invoeren).',
        correctNumericValue: 72.0,
        tolerance: 0.04,
        unit: 'MPa',
        hint: 'ΔL_th = 12e-6 × 5000 mm × 50 = 3.0 mm. Speling δ = 1.2 mm. Verhinderde verlenging = 3.0 - 1.2 = 1.8 mm. ε = 1.8 / 5000 = 0.00036. σ = 200000 MPa × 0.00036 = 72.0 MPa.',
        explanation: 'Vrije uitzetting zou 3.0 mm bedragen. Na 1.2 mm vrije expansie wordt de overige 1.8 mm volledig tegengehouden door de starre wanden. Dit induceert een drukspanning van E · (1.8 mm / 5000 mm) = 72 MPa.'
      },
      {
        id: 's3-step-2',
        title: 'Energiebanden & Halfgeleiders',
        context: 'Voor de stralingsdetectoren moeten we silicium (Si, valentie 4) doteren om een N-type halfgeleider te creëren.',
        theorySnippet: 'In bandtheorie:\n- Metalen: Geleidingsband en valentieband overlappen (of gedeeltelijk gevulde band) → vrije elektronen.\n- Isolatoren: Grote bandkloof Eg > 3-5 eV; thermische excitatie bij kamertemperatuur is verwaarloosbaar.\n- Halfgeleiders: Matige bandkloof Eg ≈ 1.1 eV (Si).\n- N-type doping: Pentavalent atoom (bijv. Fosfor P of Arseen As, 5 valentie-elektronen) levert een extra vrij donor-elektron.\n- P-type doping: Trivalent atoom (bijv. Boor B, 3 valentie-elektronen) creëert een positief gat (acceptor).',
        formula: 'N-type = pentavalent donor (elektronen) | P-type = trivalent acceptor (gaten)',
        taskType: 'multiple-choice',
        question: 'Met welk element moeten we silicium doteren om een N-type halfgeleider te verkrijgen?',
        choices: [
          {
            id: 'c1',
            text: 'Boor (B, groep III, 3 valentie-elektronen)',
            isCorrect: false,
            explanation: 'Fout! Boor heeft slechts 3 valentie-elektronen en fungeert als acceptor (creëert gaten, dus P-type).'
          },
          {
            id: 'c2',
            text: 'Fosfor (P, groep V, 5 valentie-elektronen)',
            isCorrect: true,
            explanation: 'Exact! Fosfor deelt 4 elektronen in covalente bindingen met het Si-rooster, en het 5e elektron kan gemakkelijk losraken naar de geleidingsband (donor = N-type).'
          },
          {
            id: 'c3',
            text: 'Koolstof (C, groep IV, 4 valentie-elektronen)',
            isCorrect: false,
            explanation: 'Fout! Koolstof is isovalent met silicium en levert geen extra ladingsdragers op.'
          }
        ],
        explanation: 'Groep V elementen (P, As, Sb) met 5 valentie-elektronen doneren elektronen (N-type, negatieve ladingsdragers).'
      }
    ]
  },

  {
    id: 'sector-4',
    number: 4,
    title: 'Microstructuur & Fasetransformaties',
    subtitle: 'Dislocaties, Schmid, Diffusie & Fe-C',
    chapters: ['H11 Kristallografische Glijding & Versteviging', 'H13 Diffusie', 'H14 Fasentransformaties & Warmtebehandelingen'],
    stationSystem: 'Aandrijfasen & Thermochemisch Hardingslab',
    description: 'Hier ontrafelen we de beweging van dislocaties (de wet van Schmid), Fickse diffusie voor het opkolen van tandwielen, en het legendarische ijzer-koolstof fasediagram met de hefboomregel, perliet, austeniet en afschrikken tot martensiet!',
    rewardXP: 450,
    narrativeBriefing: {
      speaker: 'Ir. Veda (Hoofdingenieur)',
      text: 'Onze zware tandwielen moeten een keihard, slijtvast oppervlak hebben (martensiet door opkolen) maar een taaie kern (ferriet/perliet) om schokken op te vangen. We moeten de diffusietijd van koolstof berekenen met Fick en de fasefracties bepalen met de hefboomregel!',
      criticalWarning: 'Onthoud: Martensiet ontstaat door diffussieloze afschuiftransformatie bij snel afschrikken (quenching) van austeniet! Het koolstof raakt gevangen in een oververzadigd BCT rooster.'
    },
    steps: [
      {
        id: 's4-step-1',
        title: 'De Wet van Schmid & Glijsystemen',
        context: 'Een cilindrisch eenkristal wordt belast met een trekspanning σ = 120 MPa. Een glijsysteem heeft een glijvlaknormaal onder een hoek φ = 60° met de trekas, en een glijrichting onder een hoek λ = 45° met de trekas.',
        theorySnippet: 'De ontbonden schuifspanning op het glijvlak in de glijrichting is τrss = σ · cos(φ) · cos(λ). Glijding treedt op zodra τrss ≥ τCRSS (kritieke ontbonden schuifspanning). De maximale Schmid-factor is 0.5 (wanneer φ = λ = 45°).',
        formula: 'τrss = σ · cos(φ) · cos(λ)',
        taskType: 'calculation',
        question: 'Bereken de ontbonden schuifspanning τrss (in MPa) op dit glijsysteem.',
        correctNumericValue: 42.43,
        tolerance: 0.04,
        unit: 'MPa',
        hint: 'cos(60°) = 0.5; cos(45°) = √2 / 2 ≈ 0.7071. τrss = 120 × 0.5 × 0.7071 = 42.43 MPa.',
        explanation: 'De ontbonden schuifspanning bedraagt τrss = 120 · cos(60°) · cos(45°) = 120 · 0.5 · 0.7071 = 42.43 MPa. Als τCRSS lager is dan deze waarde, zal het kristal op dit glijsysteem plastisch vervormen.'
      },
      {
        id: 's4-step-2',
        title: 'Tweede Wet van Fick: Opkolen van Tandwielen',
        context: 'Om een tandwiel van laagkoolstofstaal (C0 = 0.20 gew% C) aan het oppervlak slijtvast te maken, wordt het opgekoold bij 950°C in een koolstofrijke atmosfeer (Cs = 1.20 gew% C). De diffusiecoëfficiënt is D = 1.6 × 10⁻¹¹ m²/s.',
        theorySnippet: 'Volgens de 2de wet van Fick schaalt de diffusiediepte x met de diffusietijd t via de karakteristieke relatie: x² ∝ D · t, oftewel t ∝ x² / D. Als je de diffusiediepte x wilt verdubbelen, moet de procestijd verviervoudigen (2² = 4)!',
        formula: 't2 / t1 = (x2 / x1)²  (bij constante temperatuur)',
        taskType: 'multiple-choice',
        question: 'Als een effectieve hardingsdiepte van 0.5 mm wordt bereikt na 4 uur bij 950°C, hoe lang duurt het dan om bij dezelfde temperatuur een diepte van 1.0 mm te bereiken?',
        choices: [
          {
            id: 'c1',
            text: '8 uur (lineaire toename)',
            isCorrect: false,
            explanation: 'Fout! Diffusie is geen lineair proces; de concentratiegradiënt dC/dx vlakt af naarmate de tijd vordert.'
          },
          {
            id: 'c2',
            text: '16 uur (kwadratische toename: t ∝ x²)',
            isCorrect: true,
            explanation: 'Geweldig! Omdat x verdubbelt (factor 2), neemt de vereiste tijd toe met factor 2² = 4. Dus 4 uur × 4 = 16 uur!'
          },
          {
            id: 'c3',
            text: '64 uur',
            isCorrect: false,
            explanation: 'Fout! Dat zou een vierdemachtsafhankelijkheid veronderstellen.'
          }
        ],
        explanation: 'Uit de foutfunctie-oplossing (erf) van Ficks 2de wet volgt direct dat x / √(D·t) constant is voor een gekozen concentratie, dus t schaalt met x².'
      },
      {
        id: 's4-step-3',
        title: 'Fe-C Diagram & De Hefboomregel',
        context: 'We koelen langzaam een staallegering met koolstofgehalte C0 = 0.40 gew% C (hypoeutectoïd) af tot net boven de eutectoïde temperatuur (727°C). Bij deze temperatuur bestaat het mengsel uit pro-eutectoïd ferriet (α met Cα = 0.022% C) en austeniet (γ met Cγ = 0.76% C).',
        theorySnippet: 'De hefboomregel (lever rule):\nMassafractie pro-eutectoïd ferriet Wα = (Cγ - C0) / (Cγ - Cα)\nMassafractie austeniet Wγ = (C0 - Cα) / (Cγ - Cα)\nLet op: de fractie van de linkse fase (α) wordt berekend met het RECHTSE hefboomdeel!',
        formula: 'Wα = (Cγ - C0) / (Cγ - Cα) = (0.76 - 0.40) / (0.76 - 0.022)',
        taskType: 'calculation',
        question: 'Bereken de massafractie pro-eutectoïd ferriet Wα (als decimaal getal tussen 0 en 1, bv. 0.45).',
        correctNumericValue: 0.488,
        tolerance: 0.03,
        unit: '-',
        hint: 'Wα = (0.76 - 0.40) / (0.76 - 0.022) = 0.36 / 0.738 ≈ 0.488 (oftewel 48.8%).',
        explanation: 'Met de hefboomregel: Wα = (0.76 - 0.40) / (0.76 - 0.022) = 0.36 / 0.738 = 0.4878 ≈ 0.49. Dus 48.8% van de microstructuur bestaat uit primair ferriet, en de resterende 51.2% is austeniet dat bij verdere afkoeling transformeert tot perliet.'
      }
    ]
  },

  {
    id: 'sector-5',
    number: 5,
    title: 'Macromoleculen & Composieten',
    subtitle: 'Polymeren, Mengregels & Beton',
    chapters: ['H12 Polymeren', 'H15 Artificiële Materialen en Composieten'],
    stationSystem: 'Zonnepaneelarmen & Biologische Habitatmodules',
    description: 'Sector 5 beheert de composietliggers van koolstofvezel (CFRP) en de straalbestendige betonschilden van de habitat. Beheers de drie klassen van polymeren (thermoplast, thermoharder, elastomeer), de mengregels van Voigt en Reuss, en de water/cementfactor van beton.',
    rewardXP: 420,
    narrativeBriefing: {
      speaker: 'Dr. Aris (AI)',
      text: 'De habitatbalken zijn opgebouwd uit unidirectionele koolstofvezelcomposieten. In de vezelrichting (longitudinaal) geldt de iso-rek aanname van Voigt. Loodrecht daarop (transversaal) domineert de matrix volgens Reuss (iso-spanning). Optimaliseer de vezelvolumefractie!',
      criticalWarning: 'Onthoud bij beton: een lagere water/cementverhouding (W/C) vermindert de capillaire porositeit en verhoogt de druksterkte drastisch, maar verlaagt de verwerkbaarheid!'
    },
    steps: [
      {
        id: 's5-step-1',
        title: 'Thermoplasten vs. Thermoharders vs. Elastomeren',
        context: 'We moeten een afdichtingsring kiezen die bij -40°C tot +120°C gigantische omkeerbare elastische rekken kan ondergaan, en een structurele isolatorkast die niet mag smelten of vloeien bij hoge temperaturen.',
        theorySnippet: '1. Thermoplasten: Lineaire of vertakte ketens verbonden door secundaire bindingen (Van der Waals/waterstofbruggen). Worden zacht bij opwarming boven Tg (en smelten bij Tm indien semikristallijn); recycleerbaar.\n2. Thermoharders: Driedimensionaal netwerk met sterke covalente crosslinks. Niet hersmeltbaar; ontleden bij oververhitting; bros en stijf (bv. epoxy, bakeliet).\n3. Elastomeren: Gekrulde polymeerketens met lichte chemische crosslinking (vulkanisatie). Enorme omkeerbare rek door ontrollen van ketens (entropie-elasticiteit!).',
        formula: 'Thermoplast: secundaire bindingen | Thermoharder: dicht covalent netwerk | Elastomeer: licht gecrosslinkte kluwens',
        taskType: 'multiple-choice',
        question: 'Waarom kan een thermoharder (zoals uitgehard epoxy) na productie niet opnieuw worden gesmolten en hervormd?',
        choices: [
          {
            id: 'c1',
            text: 'Omdat de ketens enkel met zwakke Van der Waals-krachten verbonden zijn.',
            isCorrect: false,
            explanation: 'Fout! Dat is de definitie van een thermoplast.'
          },
          {
            id: 'c2',
            text: 'Omdat de ketens een permanent 3D-netwerk vormen via sterke covalente dwarsverbindingen (crosslinks) die pas bij thermische degradatie verbreken.',
            isCorrect: true,
            explanation: 'Juist! De covalente bindingen tussen de ketens verhinderen afglijden; bij verhitting zal het materiaal verkolen/ontleden vóór het ooit vloeit.'
          },
          {
            id: 'c3',
            text: 'Omdat de glasovergangstemperatuur Tg altijd onder 0 Kelvin ligt.',
            isCorrect: false,
            explanation: 'Fout! Tg kan juist ver boven kamertemperatuur liggen.'
          }
        ],
        explanation: 'Het dichte driedimensionale covalente netwerk van thermoharders maakt hersmelten onmogelijk.'
      },
      {
        id: 's5-step-2',
        title: 'UD-Composiet: Longitudinale Stijfheid (Voigt / Iso-rek)',
        context: 'Een unidirectionele koolstofvezel-epoxy composietlat (CFRP) wordt longitudinaal (in de vezelrichting) op trek belast. Gegevens:\n- Koolstofvezels: Ef = 240 GPa, volumefractie Vf = 0.60 (60%)\n- Epoxymatrix: Em = 3.5 GPa, volumefractie Vm = 0.40 (40%)',
        theorySnippet: 'Onder longitudinale belasting ondergaan vezels en matrix exact dezelfde rek (iso-rek toestand: εc = εf = εm). Volgens de mengregel van Voigt is de resulterende elasticiteitsmodulus het gewogen gemiddelde: Ec,long = Vf · Ef + Vm · Em.',
        formula: 'Ec,long = Vf · Ef + Vm · Em',
        taskType: 'calculation',
        question: 'Bereken de longitudinale stijfheid Ec,long van de composiet (in GPa).',
        correctNumericValue: 145.4,
        tolerance: 0.02,
        unit: 'GPa',
        hint: 'Ec = 0.60 × 240 GPa + 0.40 × 3.5 GPa = 144 + 1.4 = 145.4 GPa.',
        explanation: 'In vezelrichting dragen de stijve koolstofvezels vrijwel alle belasting (144 GPa van de 145.4 GPa is afkomstig van de vezels), resulterend in een zeer hoge modulus van 145.4 GPa.'
      },
      {
        id: 's5-step-3',
        title: 'Microstructuur van Beton: W/C-factor & ITZ',
        context: 'Tijdens het storten van de habitatfundering wil een technicus extra water toevoegen om het verse beton vloeibaarder en makkelijker verpompbaar te maken. De W/C-factor zou stijgen van 0.40 naar 0.65.',
        theorySnippet: 'Voor volledige hydratatie van cement is theoretisch slechts W/C ≈ 0.25 - 0.30 nodig. Al het overtollige water creëert capillaire poriën in het verharde cementsteen.\n- Een hogere W/C verhoogt de porositeit exponentieel en verlaagt de druksterkte drastisch.\n- Bovendien verzwakt overtollig water de ITZ (Interfacial Transition Zone: de overgangszone tussen aggregaatkorrels en cementpasta), wat leidt tot vroegtijdige microscheuren.',
        formula: 'Sterkte f_c ∝ 1 / (W/C)²',
        taskType: 'multiple-choice',
        question: 'Wat is het directe gevolg van het verhogen van de W/C-verhouding van 0.40 naar 0.65 op het verharde beton?',
        choices: [
          {
            id: 'c1',
            text: 'De druksterkte daalt aanzienlijk en de permeabiliteit (gevoeligheid voor vloeistofindringing) stijgt sterk.',
            isCorrect: true,
            explanation: 'Exact! Overtollig water verdampt of blijft achter in grote capillaire holtes, waardoor de porositeit toeneemt en de druksterkte met wel 40-50% kan kelderen.'
          },
          {
            id: 'c2',
            text: 'De druksterkte stijgt omdat er meer water beschikbaar is voor kristalbinding.',
            isCorrect: false,
            explanation: 'Fout! Boven W/C ≈ 0.35 draagt extra water niet bij aan hydratatie, maar creëert het enkel verzwakkende poriën.'
          },
          {
            id: 'c3',
            text: 'De ITZ (overgangszone) wordt dichter en sterker.',
            isCorrect: false,
            explanation: 'Fout! Juist rond de toeslagkorrels hoopt zich extra water op (bleeding), waardoor de ITZ extra poreus en zwak wordt.'
          }
        ],
        explanation: 'De water-cementfactor is de belangrijkste parameter voor de uiteindelijke sterkte en duurzaamheid van beton.'
      }
    ]
  },

  {
    id: 'sector-6',
    number: 6,
    title: 'Breukmechanica & Duurzaamheid',
    subtitle: 'Bros vs. Ductiel, Kerfwerking, Vermoeiing & Kruip',
    chapters: ['H16 Breukgedrag', 'H17 Vermoeiing', 'H18 Tijdsafhankelijk Gedrag'],
    stationSystem: 'Luchtsluizen & Gasturbine Rotorbladen',
    description: 'Catastrofale breuken treden vaak plotseling op zonder waarschuwing! Leer spanningsconcentraties rond kerven berekenen, pas de breukmechanica (KIc) toe, modelleer vermoeiingsscheurgroei met de wet van Paris, en voorkom kruip in hete turbinebladen.',
    rewardXP: 480,
    narrativeBriefing: {
      speaker: 'Dr. Aris (AI)',
      text: 'Alarmfase 1! Een microscheur met lengte 2a = 4 mm is gedetecteerd in de drukwand van de hoofdhangar. De wand staat onder cyclische trekspanning door de drukcycli van de luchtsluis. We moeten direct controleren of KI < KIc geldt en de resterende levensduur met de wet van Paris inschatten!',
      criticalWarning: 'Onthoud: Scherpe kerven met kleine kromtestraal ρ creëren gigantische spanningsconcentraties Kt ≈ 1 + 2√(a/ρ)! Vermijd altijd scherpe binnenhoeken in het ontwerp.'
    },
    steps: [
      {
        id: 's6-step-1',
        title: 'Spanningsconcentratiefactor Kt bij een Kerf',
        context: 'In een inspectieluik bevindt zich een elliptische kerf met halve lengte a = 9 mm en kerfwortelstraal ρ = 0.25 mm. De nominale trekspanning bedraagt σ0 = 100 MPa.',
        theorySnippet: 'Volgens Inglis wordt de elastische spanningsconcentratiefactor aan de tip van een elliptische kerf benaderd door: Kt = σmax / σ0 ≈ 1 + 2 · √(a / ρ). Hoe scherper de kerf (kleinere straal ρ), hoe groter de lokale spanningspiek!',
        formula: 'Kt = 1 + 2 · √(a / ρ)  |  σmax = Kt · σ0',
        taskType: 'calculation',
        question: 'Bereken de maximale lokale elastische spanning σmax (in MPa) aan de kerfwortel.',
        correctNumericValue: 1300,
        tolerance: 0.02,
        unit: 'MPa',
        hint: '√(a/ρ) = √(9 / 0.25) = √36 = 6. Kt = 1 + 2 × 6 = 13. σmax = 13 × 100 MPa = 1300 MPa.',
        explanation: 'Door de scherpe kerf (ρ = 0.25 mm) is de spanningsconcentratiefactor Kt = 13! De lokale spanning stijgt naar 1300 MPa, wat ruimschoots de vloeigrens overschrijdt en lokale plastische vloei of scheurinitiatie veroorzaakt.'
      },
      {
        id: 's6-step-2',
        title: 'Breukcriterium van Griffith/Irwin (KIc)',
        context: 'In een aluminium drukwand (KIc = 32 MPa·√m) ontstaat een centrale doorgaande scheur met totale lengte 2a = 8 mm (dus halve scheurlengte a = 4 mm = 0.004 m). Geometriefactor Y = 1.0.',
        theorySnippet: 'In de lineair-elastische breukmechanica (LEFM) is de spanningsintensiteitsfactor voor Mode I (trek) gegeven door: KI = Y · σ · √(π · a). Breek treedt catastrofaal en instabiel op zodra KI ≥ KIc (vlakke rek breuktaaiheid).',
        formula: 'KI = Y · σ · √(π · a)  ==>  σ_breuk = KIc / [Y · √(π · a)]',
        taskType: 'calculation',
        question: 'Bereken de kritieke breukspanning σ_breuk (in MPa) waarbij de scheur instabiel catastrofaal uitscheurt.',
        correctNumericValue: 285.4,
        tolerance: 0.03,
        unit: 'MPa',
        hint: '√(π × 0.004 m) = √(0.012566) ≈ 0.1121 m^(1/2). σ_breuk = 32 / (1.0 × 0.1121) ≈ 285.4 MPa.',
        explanation: 'De kritieke breukspanning bedraagt σ_breuk = 32 / √(π · 0.004) = 32 / 0.1121 = 285.4 MPa. Zodra de trekspanning in de wand deze waarde overschrijdt, breekt de plaat plotseling bros door snelle scheurgroei.'
      },
      {
        id: 's6-step-3',
        title: 'Vermoeiing & Wet van Paris (Scheurgroei)',
        context: 'De luchtsluis doorloopt tienduizenden drukcycli. Op het breukvlak van een bezweken bout observeren we microscopische parallelle lijntjes (striaties / beach marks).',
        theorySnippet: 'Vermoeiing verloopt in 3 stadia:\nStadium I: Scheurinitiatie aan een oppervlakte-imperfectie of kerf.\nStadium II: Stabiele subkritische scheurgroei per cyclus volgens de wet van Paris: da/dN = C · (ΔK)^m.\nStadium III: Plotse restbreuk zodra de resterende netto doorsnede overbelast raakt of KI,max = KIc.\nStriaties corresponderen met de scheurvoortgang tijdens één enkele spanningscyclus!',
        formula: 'da/dN = C · (ΔK)^m  (Wet van Paris)',
        taskType: 'multiple-choice',
        question: 'Wat is de meest effectieve methode om vermoeiingsscheur-initiatie aan het oppervlak van een as te voorkomen?',
        choices: [
          {
            id: 'c1',
            text: 'Kogelstralen (shot peening) om gunstige druk-restspanningen aan het oppervlak te introduceren.',
            isCorrect: true,
            explanation: 'Uitmuntend! Scheuren kunnen enkel openen onder trekspanning. Drukrestspanningen aan het oppervlak houden microscheuren dicht en verhogen de vermoeiingsgrens aanzienlijk!'
          },
          {
            id: 'c2',
            text: 'Het oppervlak opruwen zodat scheuren afbuigen.',
            isCorrect: false,
            explanation: 'Fout! Een ruw oppervlak creëert juist talloze microkerven die als initiatiepunten fungeren.'
          },
          {
            id: 'c3',
            text: 'De gemiddelde trekspanning σm zo hoog mogelijk maken.',
            isCorrect: false,
            explanation: 'Fout! Een hogere trekspanning versnelt vermoeiing drastisch (zie Goodman-relatie).'
          }
        ],
        explanation: 'Oppervlaktebehandelingen die druk-restspanningen genereren (shot peening, dieprollen, nitreren) zijn dé gouden standaard tegen vermoeiingsfalen.'
      },
      {
        id: 's6-step-4',
        title: 'Kruip in Gasturbinebladen (Coble vs. Eenkristallen)',
        context: 'De turbinebladen van de reactor draaien bij 1050°C (ruim boven 0.5 Tm van de nikkelsuperlegering) onder zware centrifugale trekspanning.',
        theorySnippet: 'Bij hoge homologe temperatuur (T > 0.4-0.5 Tm) treedt tijdsafhankelijke plastische vervorming op (kruip). Belangrijke mechanismen:\n1. Dislocatieklim (hoge spanning)\n2. Nabarro-Herring diffusiekruip (diffusie door het rooster)\n3. Coble-kruip (diffusie langs korrelgrenzen - dominant bij lagere temperaturen en fijne korrels)\n4. Korrelgrensafglijding.',
        formula: 'Kruip bij T > 0.4 Tm  |  Coble kruipsnelheid ∝ 1/d³',
        taskType: 'multiple-choice',
        question: 'Waarom worden moderne gasturbineschoepen gefabriceerd als EENKRISTAL (zonder enige korrelgrenzen)?',
        choices: [
          {
            id: 'c1',
            text: 'Omdat het ontbreken van korrelgrenzen Coble-kruip en korrelgrensafglijding volledig elimineert.',
            isCorrect: true,
            explanation: 'Precies! Korrelgrenzen zijn bij hoge temperatuur de zwakste zones voor holtevorming en diffusietransport. Een eenkristal heeft geen korrelgrenzen en is daardoor superieur bestand tegen kruip!'
          },
          {
            id: 'c2',
            text: 'Omdat eenkristallen goedkoper zijn om massaal te gieten.',
            isCorrect: false,
            explanation: 'Fout! Eenkristalgieten met een helix-kiemselecteur is juist een van de duurste gietprocessen ter wereld.'
          },
          {
            id: 'c3',
            text: 'Omdat eenkristallen een dubbel zo hoge E-modulus hebben in alle richtingen.',
            isCorrect: false,
            explanation: 'Fout! Eenkristallen zijn juist sterk anisotroop.'
          }
        ],
        explanation: 'Korrelgrenzen zijn diffusie-snelwegen bij hoge temperatuur; het elimineren ervan (SX = single crystal) revolutioneerde de gasturbine-efficiëntie.'
      }
    ]
  },

  {
    id: 'sector-7',
    number: 7,
    title: 'Degradatie & Meesterkeuze',
    subtitle: 'Corrosie, Opofferingsanodes & Ashby-selectie',
    chapters: ['H20 Aantasting en Degradatie van Materialen', 'H25 Materiaalkeuze'],
    stationSystem: 'Buitenste Romp & Primaire Materiaalselectie',
    description: 'Het sluitstuk van je opleiding! Beheers elektrochemische corrosie, galvanische koppels, passivering, en selecteer de optimale legeringen met Ashby-ontwerpindexen voor minimale massa en maximale prestatie.',
    rewardXP: 500,
    narrativeBriefing: {
      speaker: 'Ir. Veda (Hoofdingenieur)',
      text: 'Gefeliciteerd met het bereiken van de buitenromp, Ingenieur! Er lekt condenswater met ionen over een constructie waar koperen bouten door een aluminium plaat zijn geboord. Dit galvanische koppel kan catastrofale putcorrosie veroorzaken! Bereken het potentiaalverschil en kies het juiste materiaal met de Ashby-prestatie-index.',
      criticalWarning: 'Levensgevaarlijke ontwerpfout: Een kleine anode gekoppeld aan een grote kathode resulteert in een gigantische lokale corrosiesnelheid!'
    },
    steps: [
      {
        id: 's7-step-1',
        title: 'Galvano-corrosie & Oppervlakteverhouding',
        context: 'In een vochtige, zouthoudende omgeving verbindt een technicus stalen platen (Fe, E° ≈ -0.44 V) met koperen klinknagels (Cu, E° ≈ +0.34 V). Een andere technicus verbindt koperen platen met stalen klinknagels.',
        theorySnippet: 'In een galvanische cel:\n- Het meest onedele metaal (meest negatieve potentiaal E°) wordt de ANODE en oxideert/lost op: M → M^(z+) + z e⁻.\n- Het edelere metaal vormt de KATHODE waar zuurstofreductie plaatsvindt.\n- De totale stroom moet gelijk zijn: I_anode = I_kathode, dus i_anode · A_anode = i_kathode · A_kathode.\n- Als A_anode ZEER KLEIN is vergeleken met A_kathode (bijv. stalen nagels in koperen plaat), is de anodische stroomdichtheid i_anode gigantisch hoog, met snelle doorroesting tot gevolg!',
        formula: 'Anode (onedel): oxidatie / oplossen | Kathode (edel): reductie | Gevaar: A_anode << A_kathode',
        taskType: 'multiple-choice',
        question: 'Welke combinatie is catastrofaal gevaarlijk en leidt tot snelle breuk van de verbinding?',
        choices: [
          {
            id: 'c1',
            text: 'Stalen klinknagels (kleine anode) in grote koperen platen (grote kathode).',
            isCorrect: true,
            explanation: 'Absoluut juist! Staal is onedeler dan koper en vormt de anode. Doordat het oppervlak van de klinknagels piepklein is t.o.v. de reusachtige koperen platen, lossen de nagels razendsnel op en breken ze binnen de kortste keren af!'
          },
          {
            id: 'c2',
            text: 'Koperen klinknagels (kleine kathode) in grote stalen platen (grote anode).',
            isCorrect: false,
            explanation: 'Niet catastrofaal: het staal lost weliswaar op, maar doordat het stalen oppervlak reusachtig is, is de corrosiesnelheid per mm² minimaal en nauwelijks merkbaar.'
          },
          {
            id: 'c3',
            text: 'Twee identieke stalen platen aan elkaar gelast met staal.',
            isCorrect: false,
            explanation: 'Fout! Zonder potentiaalverschil tussen verschillende metalen treedt geen galvanische corrosie op.'
          }
        ],
        explanation: 'De ongunstige oppervlakteverhouding (kleine anode + grote kathode) is een klassieke oorzaak van plotselinge constructiefalen.'
      },
      {
        id: 's7-step-2',
        title: 'Ashby Prestatie-index voor een Lichte Buigbalk',
        context: 'We ontwerpen een stijve draagbalk met vierkante doorsnede voor een ruimteschip. De balk wordt belast op buiging en moet zo licht mogelijk zijn (minimale massa m) bij een voorgeschreven buigstijfheid S.',
        theorySnippet: 'Voor een balk in buiging hangt de massa af van de lengte L, doorsnede A = b² en dichtheid ρ: m = ρ · b² · L.\nDe buigstijfheid is evenredig met E · I, met I = b⁴ / 12.\nEliminatie van de vrije ontwerpparameter b levert: m ∝ (ρ / E^(1/2)).\nOm de massa te minimaliseren, moeten we de prestatie-index M = E^(1/2) / ρ MAXIMALISEREN!',
        formula: 'Trekstaaf: M = E / ρ  |  Balk in buiging: M = E^(1/2) / ρ  |  Plaat in buiging: M = E^(1/3) / ρ',
        taskType: 'multiple-choice',
        question: 'Welke Ashby-materiaalindex moet gemaximaliseerd worden voor een minimale massa van een balk belast op buiging bij voorgeschreven stijfheid?',
        choices: [
          {
            id: 'c1',
            text: 'M = E^(1/2) / ρ',
            isCorrect: true,
            explanation: 'Correct! Omdat de stijfheid met b⁴ schaalt en het oppervlak met b², resulteert de eliminatie van de doorsnede in de exponent 1/2 voor de E-modulus.'
          },
          {
            id: 'c2',
            text: 'M = E / ρ',
            isCorrect: false,
            explanation: 'Fout! M = E / ρ geldt voor een zuivere trekstaaf (éénassige rek), niet voor een buigbalk.'
          },
          {
            id: 'c3',
            text: 'M = E^(1/3) / ρ',
            isCorrect: false,
            explanation: 'Fout! M = E^(1/3) / ρ geldt voor een vlakke plaat in buiging waarbij de breedte vaststaat en enkel de dikte varieert.'
          }
        ],
        explanation: 'De Ashby-index M = E^(1/2) / ρ toont aan dat materialen zoals CFRP (koolstofvezel) en hout/aluminium uitzonderlijk hoog scoren voor lichte buigconstructies.'
      }
    ]
  }
];

export const BADGES = [
  {
    id: 'badge-mechanic',
    title: 'Meester van de Rekcurve',
    description: 'Sector 1 voltooid: volledige beheersing van Hooke, Poisson, technische vs ware spanning en Considère.',
    icon: 'Activity',
    sectorReq: 'sector-1'
  },
  {
    id: 'badge-crystal',
    title: 'Kristallografisch Architect',
    description: 'Sector 2 voltooid: KVG, KRG, Miller-indices en potentiaalkuilen succesvol geanalyseerd.',
    icon: 'Boxes',
    sectorReq: 'sector-2'
  },
  {
    id: 'badge-thermo',
    title: 'Thermisch Bewaarder',
    description: 'Sector 3 voltooid: thermische spanning met speling en energiebanden opgelost.',
    icon: 'Flame',
    sectorReq: 'sector-3'
  },
  {
    id: 'badge-phase',
    title: 'Hefboom Virtuoos',
    description: 'Sector 4 voltooid: Fe-C diagram, Ficks diffusiewetten en afschrikken tot martensiet beheerst.',
    icon: 'GitFork',
    sectorReq: 'sector-4'
  },
  {
    id: 'badge-composite',
    title: 'Macromoleculair Ingenieur',
    description: 'Sector 5 voltooid: mengregels van Voigt/Reuss en microstructuur van beton doorgrond.',
    icon: 'Layers',
    sectorReq: 'sector-5'
  },
  {
    id: 'badge-fracture',
    title: 'Breuk & Vermoeiing Dompteur',
    description: 'Sector 6 voltooid: kerfwerking Kt, spanningsintensiteit KIc en de wet van Paris gemeesterd.',
    icon: 'ShieldAlert',
    sectorReq: 'sector-6'
  },
  {
    id: 'badge-master',
    title: 'Grootmeester Materiaalkunde',
    description: 'Alle 7 sectoren hersteld! Station Chronos is gered en jij bent klaar voor het examen.',
    icon: 'Award',
    sectorReq: 'sector-7'
  }
];
