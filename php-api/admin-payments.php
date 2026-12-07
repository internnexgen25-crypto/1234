<?php
require_once __DIR__ . '/lib/bootstrap.php';

$pdo = get_pdo();
$admin = get_current_user($pdo);
if (!$admin || $admin['role'] !== 'admin') {
    json_response(['error' => 'Admin login required.'], 403);
}

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $payRows = $pdo->query('SELECT * FROM payments ORDER BY created_at DESC')->fetchAll();
    $payments = array_map(static function ($p) {
        return [
            'id' => $p['id'],
            'userId' => $p['user_id'],
            'userEmail' => $p['user_email'],
            'userName' => $p['user_name'],
            'qrRefCode' => $p['qr_ref_code'],
            'amountInr' => (int)$p['amount_inr'],
            'utr' => $p['utr'],
            'userSmsText' => $p['user_sms_text'] ?? '',
            'adminSmsMatch' => $p['admin_sms_match'] ?? null,
            'status' => $p['status'],
            'note' => $p['note'] ?? null,
            'createdAt' => $p['created_at'],
            'reviewedAt' => $p['reviewed_at'] ?? null,
        ];
    }, $payRows);

    $userRows = $pdo->query("SELECT id, name, email, phone, qr_ref_code, unlocked, unlocked_at, created_at FROM users WHERE role <> 'admin' ORDER BY created_at DESC")->fetchAll();
    $users = array_map(static function ($u) {
        return [
            'id' => $u['id'],
            'name' => $u['name'],
            'email' => $u['email'],
            'phone' => $u['phone'],
            'qrRefCode' => $u['qr_ref_code'],
            'unlocked' => (int)$u['unlocked'] === 1,
            'unlockedAt' => $u['unlocked_at'] ?? null,
            'createdAt' => $u['created_at'],
        ];
    }, $userRows);

    json_response(['payments' => $payments, 'users' => $users]);
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_response(['error' => 'Method not allowed'], 405);
}

$body = read_json_body();
$action = (string)($body['action'] ?? '');
$now = gmdate('Y-m-d H:i:s');

if ($action === 'approve' || $action === 'reject') {
    $paymentId = trim((string)($body['paymentId'] ?? ''));
    $note = trim((string)($body['note'] ?? ''));

    $stmt = $pdo->prepare('SELECT * FROM payments WHERE id = ? LIMIT 1');
    $stmt->execute([$paymentId]);
    $payment = $stmt->fetch();
    if (!$payment) {
        json_response(['error' => 'Record not found.'], 404);
    }

    $newStatus = $action === 'approve' ? 'approved' : 'rejected';
    $upd = $pdo->prepare('UPDATE payments SET status = ?, reviewed_at = ?, reviewed_by = ?, note = COALESCE(NULLIF(?, ""), note) WHERE id = ?');
    $upd->execute([$newStatus, $now, $admin['email'], $note, $paymentId]);

    if ($action === 'approve') {
        $uUpd = $pdo->prepare('UPDATE users SET unlocked = 1, unlocked_at = ? WHERE id = ?');
        $uUpd->execute([$now, $payment['user_id']]);
    }

    json_response(['ok' => true]);
}

if ($action === 'unlock_user') {
    $userId = trim((string)($body['userId'] ?? ''));
    $unlock = !empty($body['unlock']) ? 1 : 0;
    $uUpd = $pdo->prepare('UPDATE users SET unlocked = ?, unlocked_at = ? WHERE id = ?');
    $uUpd->execute([$unlock, $unlock ? $now : null, $userId]);
    json_response(['ok' => true]);
}

if ($action === 'verify_sms') {
    $smsMessage = trim((string)($body['smsMessage'] ?? ''));
    if ($smsMessage === '') {
        json_response(['error' => 'Paste the received GPay or bank credit SMS message first.'], 400);
    }
    try {
        $result = verify_and_unlock_from_sms($pdo, $smsMessage, $admin['email']);
        json_response(array_merge(['ok' => true], $result));
    } catch (RuntimeException $e) {
        if ($e->getMessage() === 'NO_SIGNALS') {
            json_response(['error' => 'No 12-digit UTR number or SK reference code found in this message.'], 400);
        }
        if ($e->getMessage() === 'AMOUNT_MISMATCH') {
            json_response(['error' => 'The rupee amount in this message does not match ₹11.'], 400);
        }
        json_response(['error' => 'Unable to process SMS verification.'], 500);
    }
}

json_response(['error' => 'Unsupported action'], 400);
