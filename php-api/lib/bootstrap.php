<?php
declare(strict_types=1);

define('FREE_KATHA_LIMIT', 5);
define('UNLOCK_PRICE_INR', 11);
define('MERCHANT_UPI_PA', 'dharam.mehra4-1@okhdfcbank');
define('MERCHANT_UPI_PN', 'dharam mehra');
define('MERCHANT_UPI_AID', 'uGICAgIDdyZqfVg');
define('SESSION_COOKIE_NAME', 'shivkatha_session');
define('SESSION_MAX_AGE', 60 * 60 * 24 * 30);

function json_response(array $data, int $status = 200): void {
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store, no-cache, must-revalidate');
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function read_json_body(): array {
    $raw = file_get_contents('php://input');
    if (!$raw) return [];
    $decoded = json_decode($raw, true);
    return is_array($decoded) ? $decoded : [];
}

function load_env_file(string $path): array {
    if (!is_file($path) || !is_readable($path)) return [];
    $vars = [];
    $lines = file($path, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
    if (!$lines) return [];
    foreach ($lines as $line) {
        $trimmed = trim($line);
        if ($trimmed === '' || $trimmed[0] === '#') continue;
        $pos = strpos($trimmed, '=');
        if ($pos === false) continue;
        $key = trim(substr($trimmed, 0, $pos));
        $val = trim(substr($trimmed, $pos + 1));
        if ((str_starts_with($val, '"') && str_ends_with($val, '"')) ||
            (str_starts_with($val, "'") && str_ends_with($val, "'"))) {
            $val = substr($val, 1, -1);
        }
        $vars[$key] = $val;
    }
    return $vars;
}

function get_app_config(): array {
    static $cached = null;
    if ($cached !== null) return $cached;

    $fileCfg = require dirname(__DIR__) . '/config.php';
    $envVars = array_merge(
        load_env_file(dirname(__DIR__, 2) . '/.env'),
        load_env_file(dirname(__DIR__) . '/.env')
    );

    $pick = static function (string $envKey, string $cfgKey, $default = '') use ($envVars, $fileCfg) {
        if (isset($envVars[$envKey]) && $envVars[$envKey] !== '') {
            return $envVars[$envKey];
        }
        $sys = getenv($envKey);
        if ($sys !== false && $sys !== '') {
            return $sys;
        }
        if (isset($fileCfg[$cfgKey]) && $fileCfg[$cfgKey] !== '') {
            return $fileCfg[$cfgKey];
        }
        return $default;
    };

    $cached = [
        'db_host' => (string)$pick('DB_HOST', 'db_host', ''),
        'db_name' => (string)$pick('DB_NAME', 'db_name', ''),
        'db_user' => (string)$pick('DB_USER', 'db_user', ''),
        'db_pass' => (string)$pick('DB_PASS', 'db_pass', ''),
        'db_port' => (int)$pick('DB_PORT', 'db_port', 3306),
        'admin_email' => strtolower(trim((string)$pick('ADMIN_EMAIL', 'admin_email', 'dharam.mehra@shivkatha.local'))),
        'admin_password' => (string)$pick('ADMIN_PASSWORD', 'admin_password', 'ShivAdmin@11'),
        'session_secret' => (string)$pick('SESSION_SECRET', 'session_secret', ''),
        'webhook_secret' => (string)$pick('WEBHOOK_SECRET', 'webhook_secret', ''),
    ];
    return $cached;
}

function uuidv4(): string {
    $data = random_bytes(16);
    $data[6] = chr((ord($data[6]) & 0x0f) | 0x40);
    $data[8] = chr((ord($data[8]) & 0x3f) | 0x80);
    return vsprintf('%s%s-%s-%s-%s-%s%s%s', str_split(bin2hex($data), 4));
}

function try_get_pdo(): ?PDO {
    $cfg = get_app_config();
    if ($cfg['db_host'] === '' || str_contains($cfg['db_host'], 'sqlXXX') || $cfg['db_name'] === '' || str_contains($cfg['db_name'], 'XXXXXXXX')) {
        return null;
    }
    try {
        return get_pdo();
    } catch (Throwable $e) {
        return null;
    }
}

function get_pdo(): PDO {
    static $pdo = null;
    if ($pdo !== null) return $pdo;

    $cfg = get_app_config();
    if ($cfg['db_host'] === '' || str_contains($cfg['db_host'], 'sqlXXX') || $cfg['db_name'] === '' || str_contains($cfg['db_name'], 'XXXXXXXX')) {
        json_response([
            'error' => 'Database not configured yet. Please set DB_HOST, DB_NAME, DB_USER, DB_PASS in .env or api/config.php.'
        ], 503);
    }

    $dsn = sprintf(
        'mysql:host=%s;port=%d;dbname=%s;charset=utf8mb4',
        $cfg['db_host'],
        $cfg['db_port'],
        $cfg['db_name']
    );

    try {
        $pdo = new PDO($dsn, $cfg['db_user'], $cfg['db_pass'], [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false,
        ]);
    } catch (Throwable $e) {
        json_response(['error' => 'Could not connect to MySQL database. Check .env / api/config.php credentials.'], 503);
    }

    bootstrap_schema_and_admin($pdo, $cfg);
    return $pdo;
}

function bootstrap_schema_and_admin(PDO $pdo, array $cfg): void {
    $schemaPath = dirname(__DIR__) . '/schema.sql';
    if (is_file($schemaPath)) {
        $sql = file_get_contents($schemaPath);
        if ($sql) {
            foreach (array_filter(array_map('trim', explode(';', $sql))) as $stmt) {
                $pdo->exec($stmt);
            }
        }
    }

    // Ensure persistent secrets exist in app_settings
    foreach (['session_secret' => 32, 'webhook_secret' => 20] as $key => $bytes) {
        if ($cfg[$key] !== '') {
            continue;
        }
        $q = $pdo->prepare('SELECT setting_value FROM app_settings WHERE setting_key = ?');
        $q->execute([$key]);
        if (!$q->fetchColumn()) {
            $val = bin2hex(random_bytes($bytes));
            $ins = $pdo->prepare('INSERT IGNORE INTO app_settings (setting_key, setting_value) VALUES (?, ?)');
            $ins->execute([$key, $val]);
        }
    }

    // Seed owner admin if no admin exists
    $adminCheck = $pdo->query("SELECT id FROM users WHERE role = 'admin' LIMIT 1")->fetchColumn();
    if (!$adminCheck) {
        $now = gmdate('Y-m-d H:i:s');
        $stmt = $pdo->prepare(
            'INSERT INTO users (id, name, email, phone, password_hash, role, unlocked, unlocked_at, qr_ref_code, created_at)
             VALUES (?, ?, ?, ?, ?, ?, 1, ?, ?, ?)'
        );
        $stmt->execute([
            uuidv4(),
            'Dharam Mehra (Owner)',
            $cfg['admin_email'],
            '',
            password_hash($cfg['admin_password'], PASSWORD_DEFAULT),
            'admin',
            $now,
            'SKADMIN11',
            $now,
        ]);
    }
}

function get_setting_secret(PDO $pdo, string $key): string {
    $cfg = get_app_config();
    if ($cfg[$key] !== '') return $cfg[$key];
    $q = $pdo->prepare('SELECT setting_value FROM app_settings WHERE setting_key = ?');
    $q->execute([$key]);
    $val = $q->fetchColumn();
    return $val ? (string)$val : '';
}

function sign_session_token(string $userId, string $secret): string {
    $exp = time() + SESSION_MAX_AGE;
    $payload = $userId . '.' . $exp;
    $sig = hash_hmac('sha256', $payload, $secret);
    return $payload . '.' . $sig;
}

function verify_session_token(string $token, string $secret): ?string {
    $parts = explode('.', $token);
    if (count($parts) !== 3) return null;
    [$userId, $expStr, $sig] = $parts;
    $exp = (int)$expStr;
    if ($userId === '' || $exp < time()) return null;
    $expected = hash_hmac('sha256', $userId . '.' . $expStr, $secret);
    if (!hash_equals($expected, $sig)) return null;
    return $userId;
}

function set_session_cookie(string $token): void {
    $isHttps = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') ||
        (($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https');
    setcookie(SESSION_COOKIE_NAME, $token, [
        'expires' => time() + SESSION_MAX_AGE,
        'path' => '/',
        'httponly' => true,
        'samesite' => 'Lax',
        'secure' => $isHttps,
    ]);
}

function clear_session_cookie(): void {
    setcookie(SESSION_COOKIE_NAME, '', [
        'expires' => time() - 3600,
        'path' => '/',
        'httponly' => true,
        'samesite' => 'Lax',
    ]);
}

function get_current_user(PDO $pdo): ?array {
    $token = $_COOKIE[SESSION_COOKIE_NAME] ?? '';
    if (!is_string($token) || $token === '') return null;
    $secret = get_setting_secret($pdo, 'session_secret');
    if ($secret === '') return null;
    $userId = verify_session_token($token, $secret);
    if (!$userId) return null;

    $stmt = $pdo->prepare('SELECT * FROM users WHERE id = ? LIMIT 1');
    $stmt->execute([$userId]);
    $user = $stmt->fetch();
    return $user ?: null;
}

function to_public_user(PDO $pdo, array $user): array {
    $stmt = $pdo->prepare('SELECT status, utr, note FROM payments WHERE user_id = ? ORDER BY created_at DESC LIMIT 1');
    $stmt->execute([$user['id']]);
    $latest = $stmt->fetch();

    return [
        'id' => $user['id'],
        'name' => $user['name'],
        'email' => $user['email'],
        'phone' => $user['phone'],
        'role' => $user['role'],
        'unlocked' => ((int)$user['unlocked'] === 1) || ($user['role'] === 'admin'),
        'qrRefCode' => $user['qr_ref_code'],
        'latestPaymentStatus' => $latest ? $latest['status'] : 'none',
        'latestPaymentUtr' => $latest['utr'] ?? null,
        'latestPaymentNote' => $latest['note'] ?? null,
    ];
}

function build_per_account_upi_link(string $qrRefCode): string {
    return 'upi://pay?pa=' . MERCHANT_UPI_PA .
        '&pn=' . rawurlencode(MERCHANT_UPI_PN) .
        '&am=' . UNLOCK_PRICE_INR . '.00' .
        '&cu=INR' .
        '&tr=' . rawurlencode($qrRefCode) .
        '&tn=' . rawurlencode('ShivKatha ' . $qrRefCode) .
        '&aid=' . MERCHANT_UPI_AID;
}

function generate_unique_qr_ref(PDO $pdo): string {
    for ($i = 0; $i < 20; $i++) {
        $code = 'SK' . strtoupper(bin2hex(random_bytes(3)));
        $chk = $pdo->prepare('SELECT 1 FROM users WHERE qr_ref_code = ? LIMIT 1');
        $chk->execute([$code]);
        if (!$chk->fetchColumn()) return $code;
    }
    return 'SK' . strtoupper(substr(bin2hex(random_bytes(5)), 0, 8));
}

function extract_payment_signals(string $text): array {
    preg_match_all('/\b\d{12}\b/', $text, $utrMatches);
    preg_match_all('/\bSK[A-Z0-9]{4,12}\b/i', $text, $refMatches);
    $utrs = array_values(array_unique($utrMatches[0] ?? []));
    $refs = array_values(array_unique(array_map('strtoupper', $refMatches[0] ?? [])));

    $hasAmount11 = (bool)(
        preg_match('/(?:rs\.?|inr|₹)\s*11(?:\.00?)?\b/i', $text) ||
        preg_match('/\b11\.00\b/', $text) ||
        preg_match('/\bpaid\s+₹?\s*11\b/i', $text)
    );

    return [
        'utrs' => $utrs,
        'refCodes' => $refs,
        'hasAmount11' => $hasAmount11,
    ];
}

function verify_and_unlock_from_sms(PDO $pdo, string $smsMessage, string $reviewerLabel): array {
    $signals = extract_payment_signals($smsMessage);
    if (empty($signals['utrs']) && empty($signals['refCodes'])) {
        throw new RuntimeException('NO_SIGNALS');
    }

    $mentionsAnyRupee = (bool)preg_match('/(?:rs\.?|inr|₹)\s*\d+/i', $smsMessage);
    if ($mentionsAnyRupee && !$signals['hasAmount11']) {
        throw new RuntimeException('AMOUNT_MISMATCH');
    }

    $now = gmdate('Y-m-d H:i:s');
    $matchedPayments = 0;
    $unlockedUsers = [];
    $snippet = mb_substr($smsMessage, 0, 600);

    $pendingRows = $pdo->query("SELECT * FROM payments WHERE status = 'pending'")->fetchAll();
    $updPay = $pdo->prepare("UPDATE payments SET status = 'approved', admin_sms_match = ?, reviewed_at = ?, reviewed_by = ?, note = ? WHERE id = ?");
    $unlockUsr = $pdo->prepare("UPDATE users SET unlocked = 1, unlocked_at = ? WHERE id = ?");

    foreach ($pendingRows as $p) {
        $utrMatch = in_array($p['utr'], $signals['utrs'], true);
        $refMatch = in_array(strtoupper((string)$p['qr_ref_code']), $signals['refCodes'], true);
        if ($utrMatch || $refMatch) {
            $updPay->execute([$snippet, $now, $reviewerLabel, 'Verified via ' . $reviewerLabel, $p['id']]);
            $unlockUsr->execute([$now, $p['user_id']]);
            $matchedPayments++;
            $unlockedUsers[] = $p['user_email'];
        }
    }

    foreach ($signals['refCodes'] as $ref) {
        $uStmt = $pdo->prepare('SELECT * FROM users WHERE UPPER(qr_ref_code) = ? AND unlocked = 0 LIMIT 1');
        $uStmt->execute([$ref]);
        $usr = $uStmt->fetch();
        if ($usr) {
            $unlockUsr->execute([$now, $usr['id']]);
            $unlockedUsers[] = $usr['email'];

            $chkApproved = $pdo->prepare("SELECT 1 FROM payments WHERE user_id = ? AND status = 'approved' LIMIT 1");
            $chkApproved->execute([$usr['id']]);
            if (!$chkApproved->fetchColumn()) {
                $insPay = $pdo->prepare(
                    "INSERT INTO payments (id, user_id, user_email, user_name, qr_ref_code, amount_inr, utr, user_sms_text, admin_sms_match, status, note, created_at, reviewed_at, reviewed_by)
                     VALUES (?, ?, ?, ?, ?, ?, ?, '', ?, 'approved', ?, ?, ?, ?)"
                );
                $insPay->execute([
                    uuidv4(),
                    $usr['id'],
                    $usr['email'],
                    $usr['name'],
                    $usr['qr_ref_code'],
                    UNLOCK_PRICE_INR,
                    $signals['utrs'][0] ?? 'AUTO-SMS-REF',
                    $snippet,
                    'Auto-unlocked via ' . $reviewerLabel . ' (' . $ref . ')',
                    $now,
                    $now,
                    $reviewerLabel,
                ]);
            }
        }
    }

    return [
        'signals' => $signals,
        'matchedPaymentsCount' => $matchedPayments,
        'unlockedUsers' => array_values(array_unique($unlockedUsers)),
    ];
}

function load_chapters_json(string $lang): array {
    $allowed = ['en', 'hi', 'mr', 'gu', 'bn', 'ta'];
    $code = in_array($lang, $allowed, true) ? $lang : 'en';
    $path = dirname(__DIR__) . '/data/chapters-' . $code . '.json';
    if (!is_file($path)) return [];
    $raw = file_get_contents($path);
    $data = $raw ? json_decode($raw, true) : null;
    return is_array($data) ? $data : [];
}
