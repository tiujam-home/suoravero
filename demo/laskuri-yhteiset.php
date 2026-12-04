<?php
// Laskurin ja tilastosivun yhteiset asetukset. Tätä tiedostoa ei ole tarkoitus avata selaimessa.
if (basename($_SERVER['SCRIPT_FILENAME'] ?? '') === basename(__FILE__)) { http_response_code(404); exit; }

// Sallitut tapahtumat ja niiden nimet tilastosivulla. Muut nimet hylätään.
const TAPAHTUMAT = [
    'kaynti'             => 'Käynnit (selainistunnot)',
    'aloitettu_valtio'   => 'Valtion jako aloitettu',
    'aloitettu_kunta'    => 'Kunnan jako aloitettu',
    'vahvistettu_valtio' => 'Valtion jako vahvistettu',
    'vahvistettu_kunta'  => 'Kunnan jako vahvistettu',
    'vertailu'           => 'Puoluevertailu avattu',
    'puolueen_pohja'     => 'Puolueen jako otettu pohjaksi',
    'tulokset'           => 'Tulokset katsottu',
    'jaa'                => '"Jaa oma jakosi" painettu',
    'jaettu'             => 'Jaettu linkki avattu',
    'verosumma'          => 'Oma verosumma syötetty',
    'nollaus'            => 'Demo nollattu',
    'tietoa'             => 'Tietoa konseptista avattu',
];

// Luvut tallennetaan .php-tiedostoon, joka alkaa exit-rivillä: selaimella avattuna se ei näytä mitään,
// vaikka palvelin ei noudattaisi .htaccess-sääntöjä.
const LUVUT_TIEDOSTO = __DIR__ . '/laskuri-luvut.php';
const SUOJA = "<?php exit; ?>\n";

function lue_luvut_kahvasta($fp): array {
    rewind($fp);
    $raw = stream_get_contents($fp);
    $json = substr($raw, 0, strlen(SUOJA)) === SUOJA ? substr($raw, strlen(SUOJA)) : ''; // toimii myös PHP 7:ssä
    $data = json_decode($json, true);
    if (!is_array($data)) $data = [];
    return ['yhteensa' => $data['yhteensa'] ?? [], 'paivat' => $data['paivat'] ?? []];
}

function lue_luvut(): array {
    if (!is_file(LUVUT_TIEDOSTO)) return ['yhteensa' => [], 'paivat' => []];
    $fp = fopen(LUVUT_TIEDOSTO, 'r');
    if (!$fp) return ['yhteensa' => [], 'paivat' => []];
    flock($fp, LOCK_SH);
    $data = lue_luvut_kahvasta($fp);
    flock($fp, LOCK_UN);
    fclose($fp);
    return $data;
}
