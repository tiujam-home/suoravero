<?php
// Suoran veroäänestyksen laskuri.
// Kasvattaa nimettömiä tapahtumalaskureita: ei evästeitä, ei IP-osoitteita, ei käyttäjätietoja.
// Demo lähettää tapahtumat POST-pyyntöinä (navigator.sendBeacon), esim. e=kaynti.

require __DIR__ . '/laskuri-yhteiset.php';

header('Content-Type: text/plain; charset=utf-8');
header('Cache-Control: no-store');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    header('Allow: POST');
    exit('Vain POST');
}

// Hyväksytään vain saman sivuston lähettämät pyynnöt, jos selain kertoo alkuperän.
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if ($origin !== '' && parse_url($origin, PHP_URL_HOST) !== ($_SERVER['HTTP_HOST'] ?? '')) {
    http_response_code(403);
    exit('Väärä alkuperä');
}

$e = $_POST['e'] ?? '';
if (!is_string($e) || !array_key_exists($e, TAPAHTUMAT)) {
    http_response_code(400);
    exit('Tuntematon tapahtuma');
}

$fp = fopen(LUVUT_TIEDOSTO, 'c+');
if (!$fp || !flock($fp, LOCK_EX)) {
    http_response_code(500);
    exit('Tallennus ei onnistu');
}
$data = lue_luvut_kahvasta($fp);

$paiva = (new DateTime('now', new DateTimeZone('Europe/Helsinki')))->format('Y-m-d');
$data['yhteensa'][$e] = ($data['yhteensa'][$e] ?? 0) + 1;
$data['paivat'][$paiva][$e] = ($data['paivat'][$paiva][$e] ?? 0) + 1;

// Päiväkohtaiset luvut säilytetään 180 päivältä, kokonaismäärät aina.
ksort($data['paivat']);
$data['paivat'] = array_slice($data['paivat'], -180, null, true);

ftruncate($fp, 0);
rewind($fp);
fwrite($fp, SUOJA . json_encode($data, JSON_UNESCAPED_UNICODE));
fflush($fp);
flock($fp, LOCK_UN);
fclose($fp);

http_response_code(204);
