<?php
// Suoran veroäänestyksen tilastot. Avoin sivu ilman salasanaa; hakukoneita pyydetään jättämään se indeksoimatta.

require __DIR__ . '/laskuri-yhteiset.php';

header('Content-Type: text/html; charset=utf-8');
header('Cache-Control: no-store');
header('X-Robots-Tag: noindex');

$h = fn($s) => htmlspecialchars((string)$s, ENT_QUOTES, 'UTF-8');
$data = lue_luvut();
$fi = fn($n) => number_format((int)$n, 0, ',', "\u{00A0}");
?>
<!doctype html>
<html lang="fi">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>Tilastot – Suora veroäänestys</title>
<style>
  body{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;background:#F3F7F1;color:#2B2F2B;margin:0;padding:24px 16px;font-size:16px;line-height:1.45}
  main{max-width:760px;margin:0 auto}
  h1{font-size:24px;margin:0 0 4px}
  h2{font-size:18px;margin:28px 0 10px}
  p.s{color:#5E665E;margin:0 0 20px}
  .card{background:#fff;border-radius:16px;padding:16px 18px;box-shadow:0 1px 2px rgba(20,50,20,.06),0 8px 24px rgba(20,50,20,.07)}
  .kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px}
  .kpis div{background:#fff;border-radius:14px;padding:14px 16px;box-shadow:0 1px 2px rgba(20,50,20,.06)}
  .kpis b{display:block;font-size:28px;letter-spacing:-.02em}
  .kpis span{color:#5E665E;font-size:14px}
  table{width:100%;border-collapse:collapse;font-variant-numeric:tabular-nums}
  th,td{text-align:right;padding:8px 6px;border-bottom:1px solid #EEF2EC;font-size:15px}
  th:first-child,td:first-child{text-align:left}
  th{font-size:13px;color:#5E665E;font-weight:600}
  .scroll{overflow-x:auto}
</style>
</head>
<body>
<main>
  <h1>Suora veroäänestys – tilastot</h1>
  <p class="s">Nimettömät tapahtumamäärät. Ei evästeitä eikä henkilötietoja.</p>
<?php
    $y = $data['yhteensa'];
    $k = max(1, (int)($y['kaynti'] ?? 0));
    $vahv = (int)($y['vahvistettu_valtio'] ?? 0) + (int)($y['vahvistettu_kunta'] ?? 0);
    $paivat = array_reverse($data['paivat'], true);
    $sarakkeet = ['kaynti' => 'Käynnit', 'aloitettu_valtio' => 'Aloit. valtio', 'aloitettu_kunta' => 'Aloit. kunta', 'vahvistettu_valtio' => 'Vahv. valtio', 'vahvistettu_kunta' => 'Vahv. kunta', 'jaa' => 'Jaettu'];
?>
  <div class="kpis">
    <div><b><?= $fi($y['kaynti'] ?? 0) ?></b><span>käyntiä</span></div>
    <div><b><?= $fi($vahv) ?></b><span>vahvistettua jakoa</span></div>
    <div><b><?= $fi($y['jaa'] ?? 0) ?></b><span>kertaa "Jaa oma jakosi"</span></div>
    <div><b><?= round(100 * (int)($y['vahvistettu_valtio'] ?? 0) / $k) ?> %</b><span>käynneistä vahvisti valtion jaon</span></div>
  </div>

  <h2>Kaikki tapahtumat yhteensä</h2>
  <div class="card"><table>
    <thead><tr><th>Tapahtuma</th><th>Määrä</th></tr></thead>
    <tbody>
    <?php foreach (TAPAHTUMAT as $avain => $nimi): ?>
      <tr><td><?= $h($nimi) ?></td><td><?= $fi($y[$avain] ?? 0) ?></td></tr>
    <?php endforeach; ?>
    </tbody>
  </table></div>

  <h2>Päivittäin (uusin ensin)</h2>
  <div class="card scroll"><table>
    <thead><tr><th>Päivä</th><?php foreach ($sarakkeet as $nimi): ?><th><?= $h($nimi) ?></th><?php endforeach; ?></tr></thead>
    <tbody>
    <?php if (!$paivat): ?><tr><td colspan="<?= count($sarakkeet) + 1 ?>">Ei vielä tapahtumia.</td></tr><?php endif; ?>
    <?php foreach ($paivat as $pv => $luvut): ?>
      <tr><td><?= $h(date('j.n.Y', strtotime($pv))) ?></td><?php foreach ($sarakkeet as $avain => $_): ?><td><?= $fi($luvut[$avain] ?? 0) ?></td><?php endforeach; ?></tr>
    <?php endforeach; ?>
    </tbody>
  </table></div>
  <p class="s" style="margin-top:14px">Käynti lasketaan kerran selainistuntoa kohden. Aloitus, vahvistus, vertailu ja tulokset lasketaan kerran istunnossa, jakonappi ja nollaus joka painalluksella.</p>
</main>
</body>
</html>
