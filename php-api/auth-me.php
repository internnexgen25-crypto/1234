<?php
require_once __DIR__ . '/lib/bootstrap.php';

$pdo = try_get_pdo();
if (!$pdo) {
    json_response(['user' => null, 'qr' => null, 'dbConfigured' => false]);
}

$user = get_current_user($pdo);
if (!$user) {
    json_response(['user' => null, 'qr' => null, 'dbConfigured' => true]);
}

$publicUser = to_public_user($pdo, $user);
$upiLink = build_per_account_upi_link($user['qr_ref_code']);

json_response([
    'user' => $publicUser,
    'dbConfigured' => true,
    'qr' => [
        'upiLink' => $upiLink,
        'amountInr' => UNLOCK_PRICE_INR,
        'qrRefCode' => $user['qr_ref_code'],
    ],
]);
