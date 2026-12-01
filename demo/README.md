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
5. Tulokset – kansan budjetti vs. nykyinen, osallistumisasteen liukusäädin

Lopullinen budjetti = osallistumisaste × äänestäneiden jako + (1 − osallistumisaste) × puolueprofiilit vaalituloksen suhteessa.
