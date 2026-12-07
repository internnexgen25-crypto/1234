<?php
require_once __DIR__ . '/lib/bootstrap.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_response(['error' => 'Method not allowed'], 405);
}

$pdo = get_pdo();
$user = get_current_user($pdo);
if (!$user) {
    json_response(['error' => 'Please sign in to submit your GPay payment details.'], 401);
}

if ((int)$user['unlocked'] === 1 || $user['role'] === 'admin') {
    json_response([
        'message' => 'Your account already has full access to all 20 Kathas.',
        'user' => to_public_user($pdo, $user),
    ]);
}

$body = read_json_body();
$rawUtr = trim((string)($body['utr'] ?? ''));
$smsText = trim((string)($body['smsText'] ?? ''));

$signals = extract_payment_signals($smsText);
$cleanedUtr = preg_replace('/\D/', '', $rawUtr);
$resolvedUtr = preg_match('/^\d{12}$/', $cleanedUtr)
    ? $cleanedUtr
    : ($signals['utrs'][0] ?? '');

if ($resolvedUtr === '' && mb_strlen($smsText) < 10) {
    json_response([
        'error' => 'Please enter your 12-digit UPI Ref / UTR number or paste the full GPay / bank confirmation message.'
    ], 400);
}

if ($cleanedUtr !== '' && !preg_match('/^\d{12}$/', $cleanedUtr)) {
    json_response(['error' => 'UPI Ref / UTR number must be exactly 12 digits.'], 400);
}

if ($resolvedUtr !== '') {
    $dup = $pdo->prepare("SELECT 1 FROM payments WHERE utr = ? AND user_id <> ? AND status <> 'rejected' LIMIT 1");
    $dup->execute([$resolvedUtr, $user['id']]);
    if ($dup->fetchColumn()) {
        json_response(['error' => 'This UTR number has already been submitted by another account.'], 409);
    }
}

$pid = uuidv4();
$now = gmdate('Y-m-d H:i:s');
$utrVal = $resolvedUtr !== '' ? $resolvedUtr : 'SMS-SUBMITTED';

$ins = $pdo->prepare(
    "INSERT INTO payments (id, user_id, user_email, user_name, qr_ref_code, amount_inr, utr, user_sms_text, status, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?)"
);
$ins->execute([
    $pid,
    $user['id'],
    $user['email'],
    $user['name'],
    $user['qr_ref_code'],
    UNLOCK_PRICE_INR,
    $utrVal,
    mb_substr($smsText, 0, 600),
    $now,
]);

json_response([
    'payment' => [
        'id' => $pid,
        'utr' => $utrVal,
        'status' => 'pending',
        'qrRefCode' => $user['qr_ref_code'],
    ],
    'user' => to_public_user($pdo, $user),
]);
