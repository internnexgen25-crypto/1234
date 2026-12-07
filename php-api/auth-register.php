<?php
require_once __DIR__ . '/lib/bootstrap.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_response(['error' => 'Method not allowed'], 405);
}

$pdo = get_pdo();
$body = read_json_body();

$name = trim((string)($body['name'] ?? ''));
$email = strtolower(trim((string)($body['email'] ?? '')));
$phone = trim((string)($body['phone'] ?? ''));
$password = (string)($body['password'] ?? '');

if (mb_strlen($name) < 2) {
    json_response(['error' => 'Please enter your full name.'], 400);
}
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    json_response(['error' => 'Please enter a valid email address.'], 400);
}
if (strlen($password) < 6) {
    json_response(['error' => 'Password must be at least 6 characters.'], 400);
}

$chk = $pdo->prepare('SELECT 1 FROM users WHERE email = ? LIMIT 1');
$chk->execute([$email]);
if ($chk->fetchColumn()) {
    json_response(['error' => 'An account with this email already exists. Please sign in.'], 409);
}

$id = uuidv4();
$qrRefCode = generate_unique_qr_ref($pdo);
$hash = password_hash($password, PASSWORD_DEFAULT);
$now = gmdate('Y-m-d H:i:s');

$ins = $pdo->prepare(
    'INSERT INTO users (id, name, email, phone, password_hash, role, unlocked, qr_ref_code, created_at)
     VALUES (?, ?, ?, ?, ?, ?, 0, ?, ?)'
);
$ins->execute([$id, $name, $email, $phone, $hash, 'user', $qrRefCode, $now]);

$secret = get_setting_secret($pdo, 'session_secret');
$token = sign_session_token($id, $secret);
set_session_cookie($token);

$stmt = $pdo->prepare('SELECT * FROM users WHERE id = ? LIMIT 1');
$stmt->execute([$id]);
$user = $stmt->fetch();

json_response(['user' => to_public_user($pdo, $user)], 201);
