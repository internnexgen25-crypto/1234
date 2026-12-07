<?php
require_once __DIR__ . '/lib/bootstrap.php';

clear_session_cookie();
json_response(['ok' => true]);
