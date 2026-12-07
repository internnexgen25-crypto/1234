<?php
/**
 * InfinityFree MySQL & Owner Configuration
 * Copy your MySQL details from InfinityFree Control Panel -> MySQL Databases.
 */
return [
    'db_host' => 'sqlXXX.infinityfree.com',
    'db_name' => 'if0_XXXXXXXX_shivkatha',
    'db_user' => 'if0_XXXXXXXX',
    'db_pass' => 'YOUR_VPANEL_PASSWORD',
    'db_port' => 3306,

    // Owner admin credentials (change password before going live!)
    'admin_email' => 'dharam.mehra@shivkatha.local',
    'admin_password' => 'ShivAdmin@11',

    // Optional overrides (if empty, persistent random secrets are auto-created in MySQL)
    'session_secret' => '',
    'webhook_secret' => '',
];
