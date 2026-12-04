// Demon data. Jaot ovat pisteinä (yhteensä 10 = 100 %).
// Nykyinen budjetti (current) ja lukitut osuudet perustuvat virallisiin talousarvioihin:
//  - valtio: talousarvio 2026, ajantasainen yhdistelmä (valtiovarainministeriö 5.11.2026), budjetti.vm.fi
//  - kunta: Tampereen talousarvio 2026 (valtuusto 10.11.2025), lautakuntien ja palveluryhmien nettomenot
// Ryhmittely sektoreihin on kuvattu Tietoa-sivulla. Puolueet, äänestäjien keskiarvot, vaalitulokset
// ja osallistumisaste ovat keksittyjä.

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
    // Lukitut menot 20,7 % (19,0 / 91,8 mrd €): sitovia, tai kunnille menevät valtionosuudet,
    // jotka jaetaan kunnan puolella.
    locked: { share: 0.207, items: ['Valtion henkilöstön eläkkeet', 'Kuntien valtionosuudet', 'Valtionvelan korot', 'EU-jäsenmaksu', 'Valtion yleishallinto ja verotus', 'Ahvenanmaan siirrot'] },
    cats: [
      { id: 'terveys', name: 'Terveys ja sote', icon: 'heart', c: 'red' },
      { id: 'sosiaali', name: 'Sosiaaliturva ja eläkkeet', icon: 'people', c: 'violet' },
      { id: 'koulutus', name: 'Koulutus ja tutkimus', icon: 'cap', c: 'blue' },
      { id: 'infra', name: 'Infrastruktuuri ja liikenne', icon: 'road', c: 'sand' },
      { id: 'turva', name: 'Turvallisuus ja puolustus', icon: 'shield', c: 'teal' },
      { id: 'tyo', name: 'Työ, elinkeinot ja asuminen', icon: 'case', c: 'amber' },
      { id: 'ymparisto', name: 'Ympäristö ja ilmasto', icon: 'leaf', c: 'green' },
      { id: 'kulttuuri', name: 'Kulttuuri, liikunta ja nuoriso', icon: 'music', c: 'pink' },
      { id: 'jarjestot', name: 'Kolmas sektori ja järjestöt', icon: 'hands', c: 'orange' },
      { id: 'kv', name: 'Kansainvälinen toiminta', icon: 'globe', c: 'slate' },
    ],
    // Talousarvio 2026: 29,7 / 11,9 / 8,2 / 3,4 / 10,2 / 6,3 / 0,23 / 1,4 / 0,27 / 1,2 mrd € (yht. 72,9 mrd €).
    current:   [4.08, 1.63, 1.13, 0.47, 1.40, 0.87, 0.03, 0.19, 0.04, 0.16],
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
    // Lukitut menot 18,7 % (182 / 974 milj. €): hallinto ja yhteiset menot sekä lainojen korot.
    locked: { share: 0.187, items: ['Kaupungin hallinto ja yhteiset menot', 'Lainojen korot'] },
    // Sektorit noudattavat Tampereen talousarvion ryhmiä, koska talousarvio ei erittele menoja tarkemmin.
    cats: [
      { id: 'paivakodit', name: 'Päiväkodit ja esiopetus', icon: 'child', c: 'red' },
      { id: 'peruskoulut', name: 'Peruskoulut', icon: 'cap', c: 'blue' },
      { id: 'toinenaste', name: 'Lukiot, työllisyys ja elinkeinot', icon: 'case', c: 'orange' },
      { id: 'kulttuuri', name: 'Kirjastot, museot ja kulttuuri', icon: 'book', c: 'violet' },
      { id: 'liikunta', name: 'Liikunta ja nuoriso', icon: 'ball', c: 'teal' },
      { id: 'kaupunkiymparisto', name: 'Kadut, puistot ja kaupunkiympäristö', icon: 'road', c: 'green' },
      { id: 'joukkoliikenne', name: 'Joukkoliikenne', icon: 'bus', c: 'amber' },
    ],
    // Talousarvio 2026, nettomenot: 188,8 / 236,7 / 149,8 / 69,2 / 55,0 / 54,2 / 38,0 milj. € (yht. 791,7 milj. €).
    current:   [2.38, 2.99, 1.89, 0.87, 0.70, 0.69, 0.48],
    voterAvg:  [2.4, 2.8, 1.2, 1.1, 1.0, 0.8, 0.7],
    parties: {
      A: { profile: [2, 3, 1, 1, 1, 1, 1], result: 30 },
      B: { profile: [3, 3, 2, 0, 1, 1, 0], result: 38 },
      C: { profile: [2, 2, 1, 1, 1, 1, 2], result: 32 },
    },
  },
};

// Sektorien lisätiedot jakosivulle: mitä sektori kattaa ja miten sen menot jakautuvat.
// Valtio: osuudet (%) talousarvion 2026 momenttien ja lukujen summista. Kunta: Tampereen talousarvio ei
// erittele palveluryhmiä tarkemmin, joten siinä näytetään, miten menot katetaan (hd vaihtaa otsikon).
const INFO = {
  valtio: {
    terveys: { d: 'Hyvinvointialueiden rahoitus, jolla ne järjestävät sosiaali- ja terveyspalvelut sekä pelastustoimen, Kelan lääke- ja sairauskulukorvaukset sekä terveyden edistäminen, tutkimus ja valvonta.',
      parts: [['Hyvinvointialueiden rahoitus', 91], ['Sairausvakuutus: lääke- ja sairauskulut', 6], ['Muu terveydenhuolto, tutkimus ja valvonta', 3]] },
    sosiaali: { d: 'Valtion osuus kansaneläkkeistä ja yrittäjien eläkkeistä, työttömyysturva, perhe-etuudet, asumistuki ja perustoimeentulotuki.',
      parts: [['Kansaneläkkeet ja muut eläkkeet', 46], ['Työttömyysturva', 16], ['Perhe-etuudet', 14], ['Asumistuki', 9], ['Perustoimeentulotuki', 9], ['Kelan toimintakulut ja muut', 6]] },
    koulutus: { d: 'Yliopistojen ja ammattikorkeakoulujen rahoitus, opetuksen valtionosuudet varhaiskasvatuksesta toiselle asteelle, opintotuki ja tutkimusrahoitus.',
      parts: [['Yliopistot', 28], ['Ammatillinen ja lukiokoulutus', 17], ['Opintotuki', 16], ['Ammattikorkeakoulut', 13], ['Varhaiskasvatus, perusopetus ja vapaa sivistystyö', 11], ['Tutkimus (Suomen Akatemia ym.)', 9], ['Virastot ja muut', 6]] },
    infra: { d: 'Maanteiden, rautateiden ja vesiväylien kunnossapito ja kehittäminen, joukkoliikenteen ja yhteysalusliikenteen ostot sekä liikenteen tuet.',
      parts: [['Väylien kunnossapito', 43], ['Hallinto ja arvonlisäverot', 24], ['Väyläverkon kehittäminen', 19], ['Liikenteen tuet', 10], ['Joukkoliikenteen ostot', 4]] },
    turva: { d: 'Puolustusvoimat ja puolustushankinnat, poliisi, rajavartiolaitos, oikeuslaitos ja vankeinhoito, pelastustoimi sekä maahanmuuton hallinto.',
      parts: [['Puolustusvoimien toiminta', 26], ['Puolustusmateriaali', 15], ['Monitoimihävittäjät', 13], ['Oikeuslaitos ja vankeinhoito', 13], ['Muu puolustus (arvonlisäverot, jäsenmaksut ym.)', 11], ['Poliisi', 11], ['Maahanmuutto, pelastus ja muu sisäinen turvallisuus', 7], ['Rajavartiolaitos', 4]] },
    tyo: { d: 'Maa- ja metsätalouden tuet, yritysten tutkimus-, innovaatio- ja energiatuet, työllisyys ja kotoutuminen sekä valtion tukema asuntotuotanto.',
      parts: [['Maa- ja metsätalous', 41], ['Yritysten tutkimus-, innovaatio- ja energiatuet', 24], ['Työllisyys ja kotoutuminen', 18], ['Elinkeinovirastot ja yritysrahoitus', 13], ['Asuminen', 4]] },
    ymparisto: { d: 'Luonnonsuojelualueet, Itämeren ja vesien suojelu sekä ympäristöhallinto. Ilmasto- ja energiatuet ovat talousarviossa elinkeinojen alla.',
      parts: [['Luonnonsuojelu', 46], ['Ympäristöhallinto', 39], ['Vesistöt ja Itämeri', 9], ['Muut ympäristömenot', 6]] },
    kulttuuri: { d: 'Yleisradion rahoitus, taide- ja kulttuurilaitokset, kirjastot ja museot, liikunta ja urheilu sekä nuorisotyö.',
      parts: [['Yleisradio', 43], ['Taide ja kulttuuri', 41], ['Liikunta ja urheilu', 11], ['Nuorisotyö', 5]] },
    jarjestot: { d: 'Valtionavustukset sosiaali- ja terveysjärjestöille (STEA). Kulttuuri-, liikunta- ja nuorisojärjestöjen avustukset ovat omissa sektoreissaan.',
      parts: [['Sosiaali- ja terveysjärjestöjen avustukset', 100]] },
    kv: { d: 'Kehitysyhteistyö ja tuki Ukrainalle, ulkoasiainhallinto ja edustustot, kansainväliset jäsenmaksut, humanitaarinen apu ja kriisinhallinta.',
      parts: [['Kehitysyhteistyö', 52], ['Ulkoasiainhallinto ja edustustot', 26], ['Jäsenmaksut ja humanitaarinen apu', 16], ['Kriisinhallinta', 6]] },
  },
  kunta: {
    paivakodit: { d: 'Kunnallinen ja yksityinen varhaiskasvatus, esiopetus ja kotihoidon tuki. Menot 199,4 milj. €.',
      hd: 'Miten menot katetaan', parts: [['Verovarat', 95], ['Asiakasmaksut ja muut tulot', 5]] },
    peruskoulut: { d: 'Perusopetus: opetus, oppimisen tuki, kouluruoka, koulukuljetukset ja koulujen tilat. Menot 251,2 milj. €.',
      hd: 'Miten menot katetaan', parts: [['Verovarat', 94], ['Myyntitulot ja muut tulot', 6]] },
    toinenaste: { d: 'Lukiokoulutus, kaupungin työllisyyspalvelut sekä elinkeino- ja osaamispalvelut. Ammatillinen koulutus (Tredu) rahoitetaan valtionosuuksilla, joten se ei ole tässä mukana. Menot 154,8 milj. €.',
      hd: 'Miten menot katetaan', parts: [['Verovarat', 97], ['Tulot', 3]] },
    kulttuuri: { d: 'Kaupunginkirjasto, museot, työväenopisto, kulttuuripalvelut ja kulttuuriavustukset. Menot 81,2 milj. €.',
      hd: 'Miten menot katetaan', parts: [['Verovarat', 85], ['Pääsyliput, kurssimaksut ja muut tulot', 15]] },
    liikunta: { d: 'Uimahallit, liikuntapaikat ja ulkoilureitit, seura-avustukset sekä nuorisotalot ja nuorisotyö. Menot 62,8 milj. €.',
      hd: 'Miten menot katetaan', parts: [['Verovarat', 88], ['Käyttömaksut ja muut tulot', 12]] },
    kaupunkiymparisto: { d: 'Katujen ja puistojen ylläpito, kaavoitus, liikennesuunnittelu ja rakennusvalvonta. Menot 88,6 milj. €.',
      hd: 'Miten menot katetaan', parts: [['Verovarat', 61], ['Luvat, maksut ja muut tulot', 39]] },
    joukkoliikenne: { d: 'Nysse-bussit ja raitiotie. Menot 114,4 milj. €, joista lipputulot kattavat noin kaksi kolmasosaa.',
      hd: 'Miten menot katetaan', parts: [['Lipputulot ja muut tulot', 67], ['Verovarat', 33]] },
  },
};
// Lähde näytetään lisätiedoissa.
const SOURCES = {
  valtio: 'Lähde: valtion talousarvio 2026 (VM, ajantasainen yhdistelmä 5.11.2026).',
  kunta: 'Lähde: Tampereen talousarvio 2026.',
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
