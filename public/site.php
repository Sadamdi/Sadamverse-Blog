<?php
// Serves the pages, robots.txt and sitemap.xml with the address of the domain they were opened on, so each of
// the two domains points search engines at itself (canonical, og:url, sitemap, robots). .htaccess sends those
// requests here. Deploy writes the two addresses into hosts.txt (main first); without them the file goes out as built.
$types = [
  'index.html' => 'text/html; charset=utf-8',
  'playground.html' => 'text/html; charset=utf-8',
  'robots.txt' => 'text/plain; charset=utf-8',
  'sitemap.xml' => 'application/xml; charset=utf-8',
];
$f = isset($_GET['f']) ? (string) $_GET['f'] : 'index.html';
if (!isset($types[$f]) || !is_file(__DIR__ . '/' . $f)) {
  http_response_code(404);
  exit;
}
$body = file_get_contents(__DIR__ . '/' . $f);
$sites = [];
foreach ((array) @file(__DIR__ . '/hosts.txt', FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES) as $line) {
  $line = rtrim(trim($line), '/');
  if (preg_match('#^https://[a-z0-9.-]+$#i', $line)) $sites[] = $line;
}
$host = strtolower(preg_replace('/:\d+$/', '', isset($_SERVER['HTTP_HOST']) ? $_SERVER['HTTP_HOST'] : ''));
// The files are built with the main address. On the second domain the two addresses swap places,
// so its pages name itself and list the main domain as the other one.
if (count($sites) === 2 && $host !== '' && $host === strtolower(parse_url($sites[1], PHP_URL_HOST))) {
  $body = strtr($body, [$sites[0] => $sites[1], $sites[1] => $sites[0]]);
}
// Each domain shows only its own Search Console tag (data-site: 0 = main, 1 = second).
if (count($sites) === 2) {
  $own = $host === strtolower(parse_url($sites[1], PHP_URL_HOST)) ? '1' : '0';
  $body = preg_replace('#<meta name="google-site-verification"[^>]*data-site="' . (1 - $own) . '"[^>]*>#', '', $body);
}
header('Content-Type: ' . $types[$f]);
header('Cache-Control: no-cache, must-revalidate');
echo $body;
