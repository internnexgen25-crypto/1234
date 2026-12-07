<?php
require_once __DIR__ . '/lib/bootstrap.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_response(['error' => 'Method not allowed'], 405);
}

$pdo = get_pdo();
$expectedSecret = get_setting_secret($pdo, 'webhook_secret');

$headers = function_exists('getallheaders') ? getallheaders() : [];
$headerSecret = '';
foreach ($headers as $k => $v) {
    $lk = strtolower((string)$k);
    if ($lk === 'x-webhook-secret') {
        $headerSecret = (string)$v;
        break;
    }
    if ($lk === 'authorization') {
        $headerSecret = preg_replace('/^Bearer\s+/i', '', (string)$v);
        break;
    }
}
if ($headerSecret === '' && isset($_SERVER['HTTP_X_WEBHOOK_SECRET'])) {
    $headerSecret = (string)$_SERVER['HTTP_X_WEBHOOK_SECRET'];
}

$body = read_json_body();
$provided = $headerSecret !== '' ? $headerSecret : (string)($body['secret'] ?? '');

if ($expectedSecret === '' || $provided === '' || !hash_equals($expectedSecret, $provided)) {
    json_response(['error' => 'Unauthorized webhook secret.'], 401);
}

$smsMessage = '';
foreach (['message', 'text', 'body', 'sms', 'notification'] as $field) {
    if (isset($body[$field]) && is_string($body[$field]) && trim($body[$field]) !== '') {
        $smsMessage = trim($body[$field]);
        break;
    }
}

if ($smsMessage === '') {
    json_response(['error' => 'Missing SMS/notification message text.'], 400);
}

try {
    $result = verify_and_unlock_from_sms($pdo, $smsMessage, 'auto-sms-webhook');
    json_response(array_merge(['ok' => true], $result));
} catch (RuntimeException $e) {
    if ($e->getMessage() === 'NO_SIGNALS') {
        json_response(['ok' => true, 'ignored' => true, 'reason' => 'No 12-digit UTR or SK ref found in message.']);
    }
    if ($e->getMessage() === 'AMOUNT_MISMATCH') {
        json_response(['ok' => true, 'ignored' => true, 'reason' => 'Message amount did not match ₹11.']);
    }
    json_response(['error' => 'Webhook processing error.'], 500);
}
