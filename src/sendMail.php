<?php
// Receives the contact form of dogan-celik.com and mails it to the owner.
// The form posts JSON from the same origin: { name, email, message, agreement, website }.
// "website" is a honeypot: people never see the field, bots fill it in.

declare(strict_types=1);

const RECIPIENT = 'mail@dogan-celik.com';
const SENDER = 'noreply@dogan-celik.com';
const ALLOWED_HOSTS = ['dogan-celik.com', 'www.dogan-celik.com'];

const MAX_BODY_BYTES = 20000;
const MAX_NAME = 100;
const MAX_EMAIL = 254;
const MAX_MESSAGE = 5000;

const WINDOW_SECONDS = 3600;
const MAX_PER_SENDER = 5;   // mails per IP address and hour
const MAX_TOTAL = 30;       // mails per hour altogether, so a botnet cannot flood the inbox

function answer(int $status, bool $ok): void
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    header('X-Content-Type-Options: nosniff');
    echo json_encode(['ok' => $ok]);
    exit;
}

function length(string $text): int
{
    return function_exists('mb_strlen') ? mb_strlen($text, 'UTF-8') : strlen($text);
}

// One line of text: valid UTF-8, no control characters (a line break here could smuggle in mail headers).
function singleLine($value, int $max): ?string
{
    if (!is_string($value)) return null;
    $value = trim($value);
    if ($value === '' || length($value) > $max) return null;
    if (!preg_match('//u', $value) || preg_match('/[\x00-\x1F\x7F]/', $value)) return null;
    return $value;
}

function multiLine($value, int $max): ?string
{
    if (!is_string($value)) return null;
    $value = trim(str_replace(["\r\n", "\r"], "\n", $value));
    if ($value === '' || length($value) > $max) return null;
    if (!preg_match('//u', $value) || preg_match('/[\x00-\x08\x0B-\x1F\x7F]/', $value)) return null;
    return $value;
}

// Folder for the counters, outside the web root. Null if the host does not allow it; then there is no limit,
// which is better than a form that never sends.
function counterDir(): ?string
{
    $dir = sys_get_temp_dir() . '/contact-' . substr(hash('sha256', __DIR__), 0, 16);
    if (!is_dir($dir) && !@mkdir($dir, 0700, true) && !is_dir($dir)) return null;
    return is_writable($dir) ? $dir : null;
}

// The IP address is never stored itself, only a hash with a random salt that stays on the server.
function senderKey(string $dir): string
{
    $saltFile = $dir . '/salt';
    $salt = @file_get_contents($saltFile);
    if ($salt === false || strlen($salt) < 32) {
        $salt = bin2hex(random_bytes(16));
        @file_put_contents($saltFile, $salt, LOCK_EX);
        @chmod($saltFile, 0600);
    }
    return hash('sha256', $salt . '|' . ($_SERVER['REMOTE_ADDR'] ?? ''));
}

// Counts this attempt. True if the counter already holds $max attempts within the last hour.
function overLimit(string $dir, string $key, int $max): bool
{
    $handle = @fopen($dir . '/' . $key . '.log', 'c+');
    if ($handle === false) return false;
    flock($handle, LOCK_EX);
    $now = time();
    $times = [];
    foreach (explode("\n", (string) stream_get_contents($handle)) as $line) {
        if ((int) $line > $now - WINDOW_SECONDS) $times[] = (int) $line;
    }
    $over = count($times) >= $max;
    if (!$over) $times[] = $now;
    ftruncate($handle, 0);
    rewind($handle);
    fwrite($handle, implode("\n", $times));
    flock($handle, LOCK_UN);
    fclose($handle);
    return $over;
}

// Counters nobody has touched for an hour are deleted.
function removeOldCounters(string $dir): void
{
    foreach (glob($dir . '/*.log') ?: [] as $file) {
        if (filemtime($file) < time() - WINDOW_SECONDS) @unlink($file);
    }
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Allow: POST');
    answer(405, false);
}

// Browsers name the calling page on every POST. Another website has no business sending this form.
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if ($origin !== '') {
    $parts = parse_url($origin);
    $host = is_array($parts) ? strtolower($parts['host'] ?? '') : '';
    if (!in_array($host, ALLOWED_HOSTS, true)) answer(403, false);
}

// JSON only: a plain HTML form on a foreign page cannot send this content type.
if (stripos($_SERVER['CONTENT_TYPE'] ?? '', 'application/json') !== 0) answer(415, false);

$raw = file_get_contents('php://input', false, null, 0, MAX_BODY_BYTES + 1);
if ($raw === false || strlen($raw) > MAX_BODY_BYTES) answer(413, false);

$data = json_decode($raw, true);
if (!is_array($data)) answer(400, false);

// Honeypot filled in: pretend it worked, send nothing.
if (isset($data['website']) && $data['website'] !== '') answer(200, true);

$name = singleLine($data['name'] ?? null, MAX_NAME);
$email = singleLine($data['email'] ?? null, MAX_EMAIL);
$message = multiLine($data['message'] ?? null, MAX_MESSAGE);
$agreed = ($data['agreement'] ?? false) === true;

if ($name === null || $email === null || $message === null || !$agreed) answer(422, false);
if (filter_var($email, FILTER_VALIDATE_EMAIL) === false) answer(422, false);

$dir = counterDir();
if ($dir !== null) {
    removeOldCounters($dir);
    if (overLimit($dir, senderKey($dir), MAX_PER_SENDER) || overLimit($dir, 'total', MAX_TOTAL)) {
        header('Retry-After: ' . WINDOW_SECONDS);
        answer(429, false);
    }
}

// Plain text, so nothing a visitor types is ever run as HTML in the mail program.
// Name and address appear only in the text and in Reply-To, after the checks above.
$text = "Name: $name\nE-Mail: $email\n\n$message\n";
$headers = implode("\r\n", [
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=utf-8',
    'Content-Transfer-Encoding: base64',
    'From: Kontaktformular <' . SENDER . '>',
    'Reply-To: ' . $email,
]);

$sent = mail(RECIPIENT, 'Kontaktformular dogan-celik.com', chunk_split(base64_encode($text)), $headers);
answer($sent ? 200 : 500, $sent);
