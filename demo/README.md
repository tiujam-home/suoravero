# Suora veroäänestys – klikattava demo

Konseptidemo, ei Verohallinnon palvelu. Kaikki luvut ja puolueet ovat keksittyjä.

## Käynnistys

```
node demo/serve.js
```

Avaa sitten http://localhost:5173 (mieluiten puhelinkokoisessa ikkunassa).

## Tiedostot

- `index.html` – sivun runko
- `styles.css` – ilme (vero.fi:n vihreä, pehmeämpänä)
- `data.js` – kategoriat, puolueprofiilit, vaalitulokset ja esimerkkibudjetit
- `app.js` – näkymät ja logiikka; tila tallentuu selaimen localStorageen
- `serve.js` – pieni paikallinen palvelin ilman riippuvuuksia

## Näkymät

1. Koti – oma veroarvio (muokattava), valtion ja kunnan äänestykset
2. Pisteiden jako – 10 pistettä, erikseen valtio ja kunta
3. Puoluevertailu – osuvuus %, oma jako vs. puolueen jako, puolueen jaon käyttö pohjana
4. Vahvistus – yhteenveto ja selitys siitä, mitä tapahtuu, jos ei äänestä
5. Tulokset – kuka jakoi verot (itse vs. puolueiden kautta), kansan budjetti vs. nykyinen

## Suunnitteluperiaate: vapaa, oma valinta ensin

Demo painottaa käyttäjän omaa pohdintaa puoluevalinnan sijaan. Puolueen jaon näkeminen ennen omaa jakoa ankkuroisi valintaa, joten:

- Jakonäkymässä ei ole oikotietä puolueen jakoon. Tyhjässä näkymässä kehotetaan miettimään itse ja kerrotaan, että puolueisiin voi verrata oman jaon jälkeen.
- Puoluevertailu on vapaaehtoinen: kun pisteet on jaettu, pääpainike vie suoraan vahvistukseen ja vertailu on toissijainen linkki. Vertailussa pääpainike on "Jatka omalla jaolla", ja puolueen jakoon vaihtaminen on toissijainen linkki. Vertailu esitetään tietona, ei suosituksena.
- Tulokset avautuvat vasta, kun oma jako on vahvistettu, jotta muiden valinnat eivät ohjaa omaa.
- Pisteitä siirretään puolikkaina (½ pistettä = 5 %), jotta pieniäkin osuuksia voi antaa. Kun kaikki on jaettu, +-painike neuvoo vähentämään ensin toisesta kohteesta.
- Oman jaon voi jakaa tulossivulta (jakovalikko tai leikepöytä).
- Jos käyttäjä vaihtaa puolueen jakoon, näkyvissä on "Pohjana Puolue X:n jako", tieto muokkauksesta ja mahdollisuus tyhjentää ja aloittaa alusta.
- Vahvistusnäkymä kertoo, onko jako oma vai puolueen pohjalta (sellaisenaan tai muokattuna).

Lopullinen budjetti = osallistumisaste × äänestäneiden jako + (1 − osallistumisaste) × puolueprofiilit vaalituloksen suhteessa.
