<?php
// Live numbers for the stats terminal on the home page.
// views: the GitHub profile-view counter (komarev), bumped once per visit.
// repos / commits: public GitHub data, cached for an hour to stay under the API limit.
header('Content-Type: application/json');
header('Cache-Control: no-store');
$user = 'Sadamdi';
function get($url) {
  $ctx = stream_context_create(['http' => ['timeout' => 6, 'header' => "User-Agent: sadamverse-stats\r\nAccept: application/vnd.github+json\r\n"]]);
  return @file_get_contents($url, false, $ctx);
}
$out = [];
$svg = get("https://komarev.com/ghpvc/?username=$user");
if ($svg && preg_match_all('/>([\d,\.]+)</', $svg, $m)) $out['views'] = (int) str_replace([',', '.'], '', end($m[1]));
$cache = __DIR__ . '/stats-cache.json';
$gh = (is_file($cache) && time() - filemtime($cache) < 3600) ? json_decode(file_get_contents($cache), true) : null;
if (!$gh) {
  $u = json_decode(get("https://api.github.com/users/$user") ?: 'null', true);
  $c = json_decode(get("https://api.github.com/search/commits?q=author:$user&per_page=1") ?: 'null', true);
  if (isset($u['public_repos'])) {
    $gh = ['repos' => $u['public_repos'], 'commits' => $c['total_count'] ?? null];
    @file_put_contents($cache, json_encode($gh));
  } elseif (is_file($cache)) $gh = json_decode(file_get_contents($cache), true);
}
if ($gh) $out += $gh;
// site visits: our own counter, +1 when the page asks with ?hit=1 (the page sends it once per browser session)
$vf = __DIR__ . '/visits.json';
$fp = @fopen($vf, 'c+');
$visits = 0;
if ($fp && flock($fp, LOCK_EX)) {
  $visits = (int) (json_decode(stream_get_contents($fp), true)['n'] ?? 0);
  if (isset($_GET['hit'])) {
    $visits++;
    ftruncate($fp, 0); rewind($fp); fwrite($fp, json_encode(['n' => $visits]));
  }
  flock($fp, LOCK_UN); fclose($fp);
}
$out['site_visits'] = $visits;
$out['total_views'] = ($out['views'] ?? 0) + $visits;
echo json_encode($out);
