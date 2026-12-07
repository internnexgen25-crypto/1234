<?php
require_once __DIR__ . '/lib/bootstrap.php';

$ref = strtoupper(trim((string)($_GET['ref'] ?? '')));
if (!preg_match('/^SK[A-Z0-9]{4,14}$/', $ref)) {
    json_response(['error' => 'Invalid payment reference'], 404);
}

$pdo = get_pdo();
$stmt = $pdo->prepare('SELECT qr_ref_code, unlocked, role FROM users WHERE UPPER(qr_ref_code) = ? LIMIT 1');
$stmt->execute([$ref]);
$user = $stmt->fetch();

if (!$user) {
    json_response(['error' => 'Payment reference not found'], 404);
}

$upiLink = build_per_account_upi_link($user['qr_ref_code']);
json_response([
    'qrRefCode' => $user['qr_ref_code'],
    'amountInr' => UNLOCK_PRICE_INR,
    'unlocked' => ((int)$user['unlocked'] === 1) || ($user['role'] === 'admin'),
    'upiLink' => $upiLink,
    'payeeName' => MERCHANT_UPI_PN,
    'payeeUpi' => MERCHANT_UPI_PA,
]);
