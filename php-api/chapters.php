<?php
require_once __DIR__ . '/lib/bootstrap.php';

$lang = (string)($_GET['lang'] ?? 'en');
$chapters = load_chapters_json($lang);

$pdo = try_get_pdo();
$user = $pdo ? get_current_user($pdo) : null;
$hasFullAccess = $user && (((int)$user['unlocked'] === 1) || ($user['role'] === 'admin'));

$previews = [];
foreach ($chapters as $c) {
    $id = (int)$c['id'];
    $isFree = $id <= FREE_KATHA_LIMIT;
    $previews[] = [
        'id' => $id,
        'slug' => $c['slug'],
        'title' => $c['title'],
        'subtitle' => $c['subtitle'],
        'summary' => $c['summary'],
        'durationMinutes' => $c['durationMinutes'],
        'image' => $c['media']['image'],
        'sanskritMantra' => $c['mantra']['sanskrit'],
        'isFree' => $isFree,
        'unlocked' => $isFree || $hasFullAccess,
    ];
}

json_response([
    'chapters' => $previews,
    'hasFullAccess' => (bool)$hasFullAccess,
]);
