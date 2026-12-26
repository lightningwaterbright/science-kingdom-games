import { FormulaItem } from '../types/game';

export const FORMULARIUM: FormulaItem[] = [
  // H2 & H10
  {
    id: 'f-h2-1',
    chapter: 'H2 Stijfheid & Elastisch Gedrag',
    name: 'Normaalspanning & Technische Rek',
    formula: 'σeng = σz,t = F / A0  |  εeng = εz,t = ΔL / L0',
    variables: 'F = uitgeoefende trekkracht [N], A0 = initiële doorsnede [m²], L0 = beginlengte [m], ΔL = verlenging [m]',
    notes: 'In de cursus aangeduid met index "t" voor technisch (of "eng" engineering). Geldig zolang vervorming uniform is.',
    examTip: 'Verwar technische rek εz,t niet met ware rek εz,w! Bij kleine elastische rekken is het verschil verwaarloosbaar.'
  },
  {
    id: 'f-h2-2',
    chapter: 'H2 Stijfheid & Elastisch Gedrag',
    name: 'Wet van Hooke & Schuifmodulus',
    formula: 'σ = E · ε  |  τ = G · γ  |  G = E / [2(1 + ν)]',
    variables: 'E = elasticiteitsmodulus (Young) [Pa of GPa], G = schuifmodulus [GPa], ν = Poissonverhouding (dwarscontractiecoefficient) [-]',
    notes: 'Voor isotrope materialen geldt de relatie tussen E, G en ν. Typische waarde voor metalen: ν ≈ 0.3.',
    examTip: 'Stijfheid is een stofeigenschap bepaald door atomaire bindingen, NIET door koudvervormen of warmtebehandeling!'
  },
  {
    id: 'f-h2-3',
    chapter: 'H2 Stijfheid & Elastisch Gedrag',
    name: 'Dwarscontractie & Volumeverandering',
    formula: 'ν = - εtrans / εlong  |  ΔV / V0 ≈ εlong · (1 - 2ν)',
    variables: 'εtrans = dwarsrek [-], εlong = langsrek [-], ΔV/V0 = relatieve volumeverandering [-]',
    notes: 'Als ν = 0.5 (bv. rubber bij volumebehoud), dan is ΔV/V0 = 0 (onsamendrukbaar).',
    examTip: 'Bij zuiver elastische trek zet het volume altijd een beetje uit (want ν < 0.5 voor metalen).'
  },
  {
    id: 'f-h2-4',
    chapter: 'H2 Stijfheid & Elastisch Gedrag',
    name: 'Veralgemeende wet van Hooke (3D)',
    formula: 'εx = (1/E) [σx - ν(σy + σz)]',
    variables: 'σx, σy, σz = normaalspanningen in de drie hoofdassen, εx = rek in de x-richting',
    notes: 'Als een richting verhinderd wordt om te vervormen (bv. εy = 0), ontstaat daar een reactiespanning σy = ν(σx + σz)!',
    examTip: 'Cruciaal voor integratieoefeningen met ingeklemde platen of verhinderde dwarscontractie.'
  },
  {
    id: 'f-h2-5',
    chapter: 'H2 Stijfheid & Elastisch Gedrag',
    name: 'Resiliëntie (Elastische Energiecapaciteit)',
    formula: 'Ur = (1/2) · σy · εy = σy² / (2E)',
    variables: 'Ur = modulus van resiliëntie [J/m³], σy = vloeigrens [Pa], E = E-modulus [Pa]',
    notes: 'Oppervlakte onder het lineair elastische gedeelte van het trekdiagram. Belangrijk voor veren en schokdempers.',
    examTip: 'Hoge resiliëntie vereist een hoge vloeigrens σy én een lage E-modulus!'
  },

  // H3 & H4
  {
    id: 'f-h3-1',
    chapter: 'H3 Atomen & Bindingen',
    name: 'Bindingskracht, Energie & E-modulus',
    formula: 'F(r) = dE/dr  |  E0 ∝ (d²E/dr²)|r=r0',
    variables: 'E(r) = interactiepotentiaal, r0 = evenwichtsoverstand, E0 = elasticiteitsmodulus op atomaire schaal',
    notes: 'De kromming van de potentiaalkuil bij r0 bepaalt de stijfheid E! Een diepe, scherpe kuil = stijf materiaal met hoog smeltpunt.',
    examTip: 'Asymmetrie van de E(r)-curve veroorzaakt thermische uitzetting. Een zuiver symmetrische kuil zou α = 0 hebben.'
  },
  {
    id: 'f-h4-1',
    chapter: 'H4 Thermische Uitzetting & Smelttemperatuur',
    name: 'Thermische Rek & Verhinderde Uitzetting',
    formula: 'εth = α · ΔT  |  σth = - E · α · ΔT',
    variables: 'α = lineaire thermische uitzettingscoëfficiënt [1/K], ΔT = temperatuurverandering [K], σth = thermische spanning bij starre inklemming',
    notes: 'Als opwarming verhinderd wordt, ontstaat een drukkracht (negatieve spanning).',
    examTip: 'Let op bij speling: uitzetting vindt eerst vrij plaats tot de speling δ overbrugd is, pas daarna bouwt spanning op!'
  },

  // H5
  {
    id: 'f-h5-1',
    chapter: 'H5 Geleidbaarheid & Fourier',
    name: 'Soortelijke Weerstand & Wet van Fourier',
    formula: 'R = ρ · (L / A)  |  q = - k · (dT / dx)',
    variables: 'ρ = soortelijke weerstand [Ω·m], q = warmteflux [W/m²], k = warmtegeleidingscoëfficiënt [W/(m·K)]',
    notes: 'In metalen verzorgen vrije elektronen zowel elektrische als thermische geleiding (Wiedemann-Franz verhouding k/σ ≈ L·T).',
    examTip: 'Halfgeleiders hebben een kleine bandkloof Eg < 2.5 eV. Extrinsieke doping (p-type vs n-type) verhoogt geleidbaarheid enorm.'
  },

  // H7
  {
    id: 'f-h7-1',
    chapter: 'H7 Kristalstructuren',
    name: 'KVG (FCC) & KRG (BCC) Parameters',
    formula: 'KVG: a√2 = 4R, APF = 0.74, CN = 12  |  KRG: a√3 = 4R, APF = 0.68, CN = 8',
    variables: 'a = roosterparameter van eenheidscel, R = atoomstraal, APF = atomaire pakkingsfactor, CN = coördinatiegetal',
    notes: 'KVG (FCC) is dichtst gestapeld (vlakken {111}). KRG (BCC) is minder dicht gestapeld maar heeft 48 potentiële glijsystemen.',
    examTip: 'Allotropie van Fe: α-ferriet (KRG, 25-912°C) → γ-austeniet (KVG, 912-1394°C) → δ-ferriet (KRG, 1394-1538°C).'
  },

  // H10
  {
    id: 'f-h10-1',
    chapter: 'H10 Plasticiteit & Hardheid',
    name: 'Ware Spanning & Ware Rek (True Stress/Strain)',
    formula: 'σtrue = σeng · (1 + εeng)  |  εtrue = ln(1 + εeng)',
    variables: 'σtrue = ware spanning [MPa], εtrue = ware rek [-]',
    notes: 'Geldig tot het begin van insnoering (necking). Na het bereiken van Rm is de vervorming niet langer uniform over de meetlengte.',
    examTip: 'Bij insnoering treedt het maximale punt van de technische trekcurve op (treksterkte Rm of UTS).'
  },
  {
    id: 'f-h10-2',
    chapter: 'H10 Plasticiteit & Hardheid',
    name: 'Hollomon Rekverstevigingswet',
    formula: 'σtrue = K · (εtrue)^n',
    variables: 'K = verstevigingscoëfficiënt [MPa], n = verstevigingsexponent [-]',
    notes: 'Considère-criterium voor insnoering: diffuse insnoering start precies wanneer εtrue = n!',
    examTip: 'Een hogere n betekent dat het materiaal zich sterk verstevigt en necking lang uitstelt (goede vervormbaarheid in persen).'
  },

  // H11
  {
    id: 'f-h11-1',
    chapter: 'H11 Kristallografische Glijding & Versteviging',
    name: 'Wet van Schmid (Ontbonden Schuifspanning)',
    formula: 'τrss = σ · cos(φ) · cos(λ)',
    variables: 'φ = hoek tussen trekrichting en normaal van het glijvlak, λ = hoek tussen trekrichting en glijrichting',
    notes: 'Glijding start zodra τrss de kritieke ontbonden schuifspanning τCRSS bereikt. Schmid-factor m = cos(φ)cos(λ) ≤ 0.5.',
    examTip: 'Oriëntaties met m dicht bij 0.5 glijden het gemakkelijkst ("zachte" oriëntatie).'
  },
  {
    id: 'f-h11-2',
    chapter: 'H11 Kristallografische Glijding & Versteviging',
    name: 'Hall-Petch Relatie (Korrelverfijning)',
    formula: 'σy = σ0 + ky · d^(-1/2)',
    variables: 'σy = vloeigrens [MPa], σ0 = wrijvingsspanning, ky = Hall-Petch constante, d = gemiddelde korreldiameter [m]',
    notes: 'Korrelverfijning is het ENIGE verstevigingsmechanisme dat tegelijkertijd de sterkte verhoogt én de taaiheid/ductiliteit verbetert!',
    examTip: 'Dislocaties stapelen op aan korrelgrenzen; kleinere korrels betekenen kortere opstapelingen en dus meer weerstand tegen glijden.'
  },

  // H13
  {
    id: 'f-h13-1',
    chapter: 'H13 Diffusie',
    name: 'Arrhenius & Eerste Wet van Fick (Stationair)',
    formula: 'D = D0 · exp(-Q / (R · T))  |  J = - D · (dC / dx)',
    variables: 'D = diffusiecoëfficiënt [m²/s], Q = activeringsenergie [J/mol], R = 8.314 J/(mol·K), J = diffusieflux [atomen/(m²·s)]',
    notes: 'Interstitiële diffusie (zoals C in Fe) heeft een veel lagere activeringsenergie Q en verloopt ordes van grootte sneller dan vacaturediffusie.',
    examTip: 'Karakteristieke diffusielengte schaalt met x ≈ 2√(D·t).'
  },

  // H14
  {
    id: 'f-h14-1',
    chapter: 'H14 Fasentransformaties & Fe-C',
    name: 'Hefboomregel (Lever Rule)',
    formula: 'Wα = (Cβ - C0) / (Cβ - Cα)  |  Wβ = (C0 - Cα) / (Cβ - Cα)',
    variables: 'Wα, Wβ = massafracties van de evenwichtsfases, C0 = globale legeringssamenstelling, Cα, Cβ = samenstelling van de respectievelijke fasen',
    notes: 'Gebruik een isotherme tie-line (bindlijn). De fractie van de linkse fase is gelijk aan het rechtse deelstuk gedeeld door de totale hefboomlengte.',
    examTip: 'Eutectoïde reactie in Fe-C: γ (0.76% C, 727°C) → α (0.022% C) + Fe3C (6.67% C) = Perliet (lamellair).'
  },

  // H15
  {
    id: 'f-h15-1',
    chapter: 'H15 Composieten & Mengregels',
    name: 'UD-Composiet: Voigt (Iso-rek) & Reuss (Iso-spanning)',
    formula: 'E∥ = Vf·Ef + Vm·Em  |  1/E⊥ = (Vf/Ef) + (Vm/Em)',
    variables: 'E∥ = longitudinale stijfheid, E⊥ = transversale stijfheid, Vf = vezelvolumefractie, Vm = matrixvolumefractie (Vf + Vm = 1)',
    notes: 'In vezelrichting (longitudinaal) dragen vezel en matrix dezelfde rek (iso-rek), wat een hoge stijfheid oplevert. Transversaal is de stijfheid gedomineerd door de soepele matrix.',
    examTip: 'Beton: W/C (water/cement factor) bepaalt porositeit; de ITZ (interfacial transition zone) is de zwakste microscopische zone.'
  },

  // H16
  {
    id: 'f-h16-1',
    chapter: 'H16 Breukmechanica',
    name: 'Spanningsconcentratie & Spanningsintensiteit',
    formula: 'Kt = σmax / σ0 ≈ 1 + 2√(a/ρ)  |  KI = Y · σ · √(π·a)  (Breuk als KI ≥ KIc)',
    variables: 'Kt = elastische vormfactor, a = scheurlengte [m], ρ = kerfstraal [m], KIc = breuktaaiheid [MPa·√m], Y = geometriefactor',
    notes: 'Scherpe scheuren (ρ → 0) geven oneindige theoretische elastische spanning, daarom is de lineair-elastische breukmechanica (LEFM) nodig.',
    examTip: 'KIc is een stofeigenschap (in vlakke rek toestand). Let op de eenheid: MPa·m^(1/2) of N/mm^(3/2).'
  },

  // H17
  {
    id: 'f-h17-1',
    chapter: 'H17 Vermoeiing (Fatigue)',
    name: 'Wet van Paris & Wöhler / Basquin',
    formula: 'da/dN = C · (ΔK)^m  |  σa = σ\'f · (2Nf)^b',
    variables: 'da/dN = scheurgroei per cyclus [m/cyclus], ΔK = KI,max - KI,min, C en m = materiaaldataconstanten, Nf = cycli tot breuk',
    notes: 'Zone II van de vermoeiingscurve toont stabiele subkritische scheurgroei (zichtbaar als striaties op het breukvlak).',
    examTip: 'Drukrestspanningen aan het oppervlak (via kogelstralen / shot peening) vertragen scheurinitiatie aanzienlijk!'
  },

  // H18
  {
    id: 'f-h18-1',
    chapter: 'H18 Tijdsafhankelijk Gedrag (Kruip & Relaxatie)',
    name: 'Stationaire Kruip (Norton Wet)',
    formula: 'dε/dt = A · σ^n · exp(-Q / (R·T))',
    variables: 'dε/dt = stationaire secundaire kruipsnelheid, n = spannings-exponent (vaak 3-8 bij dislocatieklim), Q = activeringsenergie voor kruip',
    notes: 'Kruip treedt op bij T > 0.4 - 0.5 Tm. Coble-kruip verloopt langs korrelgrenzen; daarom zijn moderne turbineschoepen eenkristallen (geen korrelgrenzen!).',
    examTip: 'Spanningsrelaxatie: constante totale rek (εtot = εel + εkr = const), waardoor elastische spanning in de loop van de tijd afneemt.'
  },

  // H20 & H25
  {
    id: 'f-h20-1',
    chapter: 'H20 Corrosie & Degradatie',
    name: 'Elektrochemische Cel & Nernst',
    formula: 'E = E° - (R·T / (z·F)) · ln(Q)  |  Anode: M → M^(z+) + z e⁻',
    variables: 'E = elektrodepotentiaal [V], z = aantal overgedragen elektronen, F = Faraday-constante (96485 C/mol)',
    notes: 'De meest onedele metaal (meest negatieve potentiaal) vormt de ANODE en lost op. Opofferingsanode: zink offert zich op om staal te beschermen.',
    examTip: 'Gevaarlijkste situatie: KLINE ANODE + GROTE KATHODE leidt tot extreem hoge lokale stroomdichtheid en catastrofale versnelde corrosie!'
  },
  {
    id: 'f-h25-1',
    chapter: 'H25 Materiaalkeuze',
    name: 'Ashby Prestatie-indexen (Minimale Massa)',
    formula: 'Trekstaaf: M1 = σy / ρ  |  Balk in buiging: M2 = E^(1/2) / ρ  |  Plaat in buiging: M3 = E^(1/3) / ρ',
    variables: 'M = te maximaliseren index, σy = vloeigrens, E = Youngs modulus, ρ = volumieke massa (dichtheid)',
    notes: 'Op log(E) vs log(ρ) kaarten komen ontwerplijnen overeen met hellingen 1 (trek), 2 (balk) en 3 (plaat). Materialen boven de lijn scoren het best.',
    examTip: 'Vergeet productiekosten, CO2-voetafdruk en recycleerbaarheid niet bij integrale materiaalkeuze!'
  }
];
