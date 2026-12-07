<?php
require_once __DIR__ . '/lib/bootstrap.php';

$pdo = get_pdo();
$admin = get_current_user($pdo);
if (!$admin || $admin['role'] !== 'admin') {
    json_response(['error' => 'Admin required'], 403);
}

$secret = get_setting_secret($pdo, 'webhook_secret');
json_response([
    'webhookPath' => '/api/webhook-gpay-sms.php',
    'webhookSecret' => $secret,
]);
