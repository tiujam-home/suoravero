// Lisää index.html:n tyyli- ja skriptilinkkeihin sisällöstä lasketun version (esim. app.js?v=3f9c2a1b).
// Hosting käskee selainta säilyttämään .js- ja .css-tiedostot vuoden, mutta index.html haetaan aina uudelleen:
// kun tiedosto muuttuu, myös sen osoite muuttuu ja selain hakee uuden version.
// Ajetaan automaattisesti build-artifact.js:n mukana, tai erikseen: node demo/versioi.js
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

function versioi() {
  const dir = __dirname;
  const file = path.join(dir, 'index.html');
  let html = fs.readFileSync(file, 'utf8');
  for (const name of ['styles.css', 'data.js', 'app.js']) {
    const hash = crypto.createHash('sha1').update(fs.readFileSync(path.join(dir, name))).digest('hex').slice(0, 8);
    const re = new RegExp(`(["'])${name.replace('.', '\\.')}(\\?v=[0-9a-f]*)?\\1`, 'g');
    html = html.replace(re, `$1${name}?v=${hash}$1`);
  }
  fs.writeFileSync(file, html);
  return html;
}

module.exports = versioi;
if (require.main === module) {
  const html = versioi();
  console.log('index.html päivitetty:', (html.match(/\b[\w-]+\.(css|js)\?v=[0-9a-f]+/g) || []).join(', '));
}
