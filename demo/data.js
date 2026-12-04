// Demon esimerkkidata. Kaikki luvut ovat keksittyjä, eivät todellisia.
// Jaot ovat pisteinä (yhteensä 10 = 100 %).

const ICONS = {
  heart: 'M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z',
  cap: 'M3 6l9-3 9 3-9 3zM7 8v5c0 1.7 2.2 3 5 3s5-1.3 5-3V8',
  road: 'M8 3L5 21M16 3l3 18M12 4v3M12 11v3M12 18v2',
  leaf: 'M5 19c0-8 6-13 14-14-1 8-6 14-14 14zM5 19l7-7',
  people: 'M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6M15 14.5c3 0 6 1.8 6 5M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM17 11.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
  shield: 'M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6z',
  case: 'M3 9a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2',
  music: 'M9 18V5l11-2v13M6 21a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM17 19a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
  hands: 'M7 11l4-4a2 2 0 0 1 3 0l5 5M3 13l5 5 2-1 3 3 2-1 3 1 3-3',
  globe: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3 12h18M12 3c2.5 2.5 3.5 5.5 3.5 9s-1 6.5-3.5 9c-2.5-2.5-3.5-5.5-3.5-9s1-6.5 3.5-9z',
  child: 'M12 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM6 22l2-8h8l2 8M8 14l-3-3M16 14l3-3',
  book: 'M4 19V5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2 2 2 0 0 0 2 2h13',
  ball: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 3v18M3 12h18',
  bus: 'M5 4h14a1 1 0 0 1 1 1v12H4V5a1 1 0 0 1 1-1zM4 11h16M7 20v-3M17 20v-3',
};

const PALETTE = {
  red: { bg: '#FDE7E4', fg: '#B8432F', bar: '#D9705C' },
  blue: { bg: '#E5EDFB', fg: '#3A5FA8', bar: '#5F86C8' },
  sand: { bg: '#EEEAE2', fg: '#6E5F43', bar: '#9C8A66' },
  green: { bg: '#E2F1E0', fg: '#2F7A2B', bar: '#5AA055' },
  violet: { bg: '#F1ECF8', fg: '#6A4C9C', bar: '#8A6CB8' },
  teal: { bg: '#E6EEF0', fg: '#3D6B75', bar: '#5B95A2' },
  amber: { bg: '#FBF0DE', fg: '#9A6A1C', bar: '#D19A3E' },
  pink: { bg: '#FBE6EF', fg: '#A03E6A', bar: '#C9678F' },
  orange: { bg: '#FDEDE2', fg: '#B25E25', bar: '#DE8A4E' },
  slate: { bg: '#ECEEF2', fg: '#4B5566', bar: '#7C8799' },
};

const LEVELS = {
  valtio: {
    label: 'Valtio',
    title: 'Valtion verot',
    icon: 'M3 21h18M5 21V10M19 21V10M9 21v-7M15 21v-7M12 3l9 5H3z',
    share: 0.58, // demo-oletus: osuus kaikista veroista
    election: 'eduskuntavaalien',
    // Pakolliset menot: maksetaan joka tapauksessa, joten ne eivät ole äänestettävissä (esimerkkiosuus).
    locked: { share: 0.15, items: ['Valtionvelan korot', 'EU-jäsenmaksu', 'Muut sitovat sopimukset'] },
    cats: [
      { id: 'terveys', name: 'Terveys ja sote', icon: 'heart', c: 'red' },
      { id: 'sosiaali', name: 'Sosiaaliturva ja eläkkeet', icon: 'people', c: 'violet' },
      { id: 'koulutus', name: 'Koulutus ja tutkimus', icon: 'cap', c: 'blue' },
      { id: 'infra', name: 'Infrastruktuuri ja liikenne', icon: 'road', c: 'sand' },
      { id: 'turva', name: 'Turvallisuus ja puolustus', icon: 'shield', c: 'teal' },
      { id: 'tyo', name: 'Työ, elinkeinot ja asuminen', icon: 'case', c: 'amber' },
      { id: 'ymparisto', name: 'Ympäristö ja ilmasto', icon: 'leaf', c: 'green' },
      { id: 'kulttuuri', name: 'Kulttuuri, liikunta, nuoriso', icon: 'music', c: 'pink' },
      { id: 'jarjestot', name: 'Kolmas sektori ja järjestöt', icon: 'hands', c: 'orange' },
      { id: 'kv', name: 'Kansainvälinen toiminta', icon: 'globe', c: 'slate' },
    ],
    current:   [2.5, 3.5, 1.5, 0.8, 1.0, 0.3, 0.1, 0.1, 0.1, 0.1],
    voterAvg:  [2.8, 1.6, 1.9, 1.0, 0.9, 0.5, 0.7, 0.3, 0.2, 0.1],
    parties: {
      A: { profile: [3, 1, 2, 1, 1, 0, 1, 0, 1, 0], result: 34 },
      B: { profile: [2, 3, 1, 1, 2, 1, 0, 0, 0, 0], result: 41 },
      C: { profile: [1, 1, 2, 2, 1, 1, 2, 0, 0, 0], result: 25 },
    },
  },
  kunta: {
    label: 'Kunta',
    title: 'Kunnan verot',
    icon: 'M3 21h18M4 21V9l6-4 6 4v12M16 21v-8h4v8M8 12h4M8 16h4',
    share: 0.42,
    election: 'kuntavaalien',
    locked: { share: 0.10, items: ['Lainojen korot ja lyhennykset', 'Lakisääteiset vastuut'] },
    cats: [
      { id: 'paivakodit', name: 'Päiväkodit', icon: 'child', c: 'red' },
      { id: 'koulut', name: 'Koulut', icon: 'cap', c: 'blue' },
      { id: 'kirjastot', name: 'Kirjastot', icon: 'book', c: 'violet' },
      { id: 'kadut', name: 'Kadut ja puistot', icon: 'road', c: 'sand' },
      { id: 'liikunta', name: 'Liikuntapaikat', icon: 'ball', c: 'teal' },
      { id: 'kulttuuri', name: 'Kulttuuri ja tapahtumat', icon: 'music', c: 'pink' },
      { id: 'joukkoliikenne', name: 'Joukkoliikenne', icon: 'bus', c: 'amber' },
      { id: 'ymparisto', name: 'Ympäristö ja viheralueet', icon: 'leaf', c: 'green' },
      { id: 'nuoriso', name: 'Nuorisotyö', icon: 'people', c: 'orange' },
      { id: 'jarjestot', name: 'Paikalliset järjestöt', icon: 'hands', c: 'slate' },
    ],
    current:   [2.6, 3.4, 0.4, 1.2, 0.6, 0.4, 0.8, 0.3, 0.2, 0.1],
    voterAvg:  [2.2, 2.6, 0.8, 1.0, 0.9, 0.5, 0.9, 0.6, 0.4, 0.1],
    parties: {
      A: { profile: [2, 2, 1, 1, 1, 0, 1, 1, 1, 0], result: 30 },
      B: { profile: [2, 3, 0, 2, 1, 0, 1, 0, 1, 0], result: 38 },
      C: { profile: [1, 2, 1, 1, 1, 1, 2, 1, 0, 0], result: 32 },
    },
  },
};

// Sektorien lisätiedot jakosivulle: mitä sektori kattaa ja miten sen budjetti suunnilleen jakautuu sisällä.
// Osuudet (%) ovat yksinkertaistettuja, suuntaa-antavia esimerkkejä, eivät virallisia talousarviolukuja.
const INFO = {
  valtio: {
    terveys: { d: 'Hyvinvointialueiden rahoitus, jolla järjestetään terveys- ja sosiaalipalvelut ja pelastustoimi, sekä Kelan sairausvakuutus ja lääkekorvaukset.',
      parts: [['Hyvinvointialueiden rahoitus', 80], ['Lääke- ja sairauskulukorvaukset', 12], ['Terveyden edistäminen ja tutkimus', 8]] },
    sosiaali: { d: 'Kelan ja valtion maksamat tulonsiirrot: eläkkeet, työttömyysturva, perhe-etuudet ja asumisen tuet.',
      parts: [['Kansan- ja takuueläkkeet', 35], ['Työttömyysturva', 22], ['Lapsiperheiden tuet', 18], ['Asumistuki', 15], ['Toimeentulotuki ja muut', 10]] },
    koulutus: { d: 'Koulutuksen valtionosuudet varhaiskasvatuksesta korkeakouluihin, opintotuki sekä tutkimuksen ja innovaatioiden rahoitus.',
      parts: [['Yliopistot ja ammattikorkeakoulut', 35], ['Tutkimus ja innovaatiot', 20], ['Perusopetus ja lukiot', 18], ['Ammatillinen koulutus', 15], ['Opintotuki', 12]] },
    infra: { d: 'Maanteiden, rautateiden ja vesiväylien ylläpito ja rakentaminen, joukkoliikenteen tuki sekä tietoliikenneyhteydet.',
      parts: [['Väylien kunnossapito', 40], ['Uudet väylähankkeet', 30], ['Joukkoliikenteen tuki', 15], ['Tietoliikenne ja digitalisaatio', 15]] },
    turva: { d: 'Maanpuolustus ja sisäinen turvallisuus: puolustusvoimat, poliisi, rajavartiolaitos, oikeuslaitos ja hätäkeskukset.',
      parts: [['Puolustusvoimat', 60], ['Poliisi', 17], ['Oikeuslaitos ja vankeinhoito', 10], ['Rajavartiolaitos', 8], ['Hätäkeskukset ja muu', 5]] },
    tyo: { d: 'Työllisyyspalvelut, yritysten ja viennin tuki, maa- ja metsätalous sekä kohtuuhintaisen asumisen rahoitus.',
      parts: [['Työllisyyspalvelut', 35], ['Maa- ja metsätalous', 25], ['Yritys- ja vientituet', 25], ['Asuntotuotanto', 15]] },
    ymparisto: { d: 'Luonnonsuojelu, ilmastotoimet ja energiamurroksen tuki, vesistöjen ja Itämeren suojelu sekä ympäristövalvonta.',
      parts: [['Ilmasto ja energiamurros', 40], ['Luonnonsuojelu', 30], ['Vesistöt ja Itämeri', 15], ['Ympäristövalvonta', 15]] },
    kulttuuri: { d: 'Taiteen ja kulttuurilaitosten, urheilun ja liikunnan sekä nuorisotyön valtionrahoitus.',
      parts: [['Taide ja kulttuurilaitokset', 45], ['Liikunta ja urheilu', 25], ['Museot ja kulttuuriperintö', 15], ['Nuorisotyö', 15]] },
    jarjestot: { d: 'Avustukset järjestöille, jotka tekevät sosiaali- ja terveystyötä, kansalaistoimintaa ja vapaaehtoistyötä.',
      parts: [['Sote-järjestöjen avustukset', 60], ['Kansalaisjärjestöjen avustukset', 25], ['Vapaaehtoistoiminta', 15]] },
    kv: { d: 'Kehitysyhteistyö, ulkoasiainhallinto ja edustustot ulkomailla sekä osallistuminen kansainväliseen kriisinhallintaan.',
      parts: [['Kehitysyhteistyö', 55], ['Ulkoasiainhallinto ja edustustot', 30], ['Kriisinhallinta', 15]] },
  },
  kunta: {
    paivakodit: { d: 'Varhaiskasvatus ja esiopetus kunnan omissa ja ostetuissa päiväkodeissa sekä perhepäivähoidossa.',
      parts: [['Henkilöstö', 70], ['Tilat', 15], ['Ruoka ja tarvikkeet', 10], ['Muut kulut', 5]] },
    koulut: { d: 'Perusopetus ja lukiot: opetus, kouluruoka, koulukuljetukset, oppimateriaalit ja koulurakennukset.',
      parts: [['Opettajat ja henkilöstö', 65], ['Tilat', 17], ['Kouluruoka', 8], ['Oppimateriaalit', 5], ['Koulukuljetukset', 5]] },
    kirjastot: { d: 'Pää- ja lähikirjastot, kirjastoautot, kokoelmat sekä kirjastojen tapahtumat ja palvelut.',
      parts: [['Henkilöstö', 55], ['Tilat', 25], ['Kokoelmat', 15], ['Tapahtumat', 5]] },
    kadut: { d: 'Katujen rakentaminen ja kunnossapito, talvihoito, katuvalaistus sekä puistojen hoito.',
      parts: [['Kunnossapito ja talvihoito', 45], ['Uudet kadut', 30], ['Puistot', 20], ['Katuvalaistus', 5]] },
    liikunta: { d: 'Uimahallit, jäähallit, kentät ja ulkoilureitit sekä liikuntaseurojen avustukset.',
      parts: [['Uimahallit', 35], ['Kentät ja jäähallit', 30], ['Seurojen avustukset', 20], ['Ulkoilureitit', 15]] },
    kulttuuri: { d: 'Teatterit, orkesterit ja museot, kaupungin tapahtumat sekä kulttuuritoimijoiden avustukset.',
      parts: [['Teatterit ja orkesterit', 45], ['Museot', 20], ['Avustukset', 20], ['Tapahtumat', 15]] },
    joukkoliikenne: { d: 'Kunnan osuus bussi- ja raitioliikenteen kustannuksista, joista osa katetaan lipputuloilla.',
      parts: [['Bussiliikenne', 50], ['Raitiotie', 35], ['Lippujen alennukset', 15]] },
    ymparisto: { d: 'Viheralueet ja luontokohteet, ympäristönsuojelu ja kunnan ilmastotyö.',
      parts: [['Viheralueet', 45], ['Ympäristönsuojelu', 25], ['Ilmastotyö', 20], ['Luontokohteet', 10]] },
    nuoriso: { d: 'Nuorisotalot, etsivä nuorisotyö, harrastusmahdollisuudet ja nuorten kesätyöt.',
      parts: [['Nuorisotalot', 40], ['Harrastukset ja kesätyöt', 25], ['Etsivä nuorisotyö', 25], ['Avustukset', 10]] },
    jarjestot: { d: 'Avustukset paikallisille yhdistyksille ja seuroille, jotka tekevät työtä kuntalaisten hyväksi.',
      parts: [['Sosiaali- ja terveysyhdistykset', 40], ['Kulttuuri- ja liikuntaseurat', 35], ['Asukasyhdistykset', 25]] },
  },
};

const PARTIES = {
  // Värit tummennettu niin, että valkoinen kirjain erottuu (kontrasti vähintään 4,5:1).
  A: { name: 'Puolue A', color: '#2F7A2B', tagline: 'Terveys ja koulutus edellä' },
  B: { name: 'Puolue B', color: '#3A65A0', tagline: 'Turvaa ja huolenpitoa' },
  C: { name: 'Puolue C', color: '#985634', tagline: 'Investoinnit ja ympäristö' },
};

const DEMO = {
  municipality: 'Tampere',
  defaultTax: 8400,
  participation: 38,
  closes: '8.12.2026',
  year: 2027,
};
