// Kokoaa demon yhdeksi tiedostoksi julkaisua varten: node demo/build-artifact.js
// Tulos: demo/dist/suora-veroaanestys.html (ilman <html>/<head>/<body>-runkoa, jonka julkaisu lisää itse).
const fs = require('fs');
const path = require('path');

const dir = __dirname;
// Päivitetään samalla index.html:n versiotunnisteet (selainvälimuisti, ks. versioi.js).
require('./versioi')();
const read = f => fs.readFileSync(path.join(dir, f), 'utf8');
const body = read('index.html').match(/<body>([\s\S]*?)<script/)[1].trim();

const out = `<title>Suora veroäänestys</title>
<meta name="claude:viewport-fit-sides" content="cover">
<meta name="theme-color" content="#006600">
<style>
${read('styles.css')}
</style>
${body}
<script>
${read('data.js')}
</script>
<script>
${read('app.js')}
</script>
`;

fs.mkdirSync(path.join(dir, 'dist'), { recursive: true });
fs.writeFileSync(path.join(dir, 'dist', 'suora-veroaanestys.html'), out);
console.log('Kirjoitettu demo/dist/suora-veroaanestys.html', out.length, 'merkkiä');
