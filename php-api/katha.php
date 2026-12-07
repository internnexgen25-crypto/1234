<?php
require_once __DIR__ . '/lib/bootstrap.php';

$id = (int)($_GET['id'] ?? 1);
if ($id < 1 || $id > 20) {
    json_response(['error' => 'Chapter not found'], 404);
}

$lang = (string)($_GET['lang'] ?? 'en');
$chapters = load_chapters_json($lang);

$chapter = null;
foreach ($chapters as $c) {
    if ((int)$c['id'] === $id) {
        $chapter = $c;
        break;
    }
}

if (!$chapter) {
    json_response(['error' => 'Chapter not found'], 404);
}

$isFree = $id <= FREE_KATHA_LIMIT;
$pdo = try_get_pdo();
$user = $pdo ? get_current_user($pdo) : null;
$hasFullAccess = $user && (((int)$user['unlocked'] === 1) || ($user['role'] === 'admin'));
$unlocked = $isFree || $hasFullAccess;

$preview = [
    'id' => $id,
    'slug' => $chapter['slug'],
    'title' => $chapter['title'],
    'subtitle' => $chapter['subtitle'],
    'summary' => $chapter['summary'],
    'durationMinutes' => $chapter['durationMinutes'],
    'image' => $chapter['media']['image'],
    'sanskritMantra' => $chapter['mantra']['sanskrit'],
    'isFree' => $isFree,
    'unlocked' => $unlocked,
];

if (!$unlocked) {
    json_response([
        'unlocked' => false,
        'isFree' => false,
        'preview' => $preview,
        'chapter' => null,
    ]);
}

json_response([
    'unlocked' => true,
    'isFree' => $isFree,
    'preview' => $preview,
    'chapter' => $chapter,
]);
