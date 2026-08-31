<?php
header('Content-Type: application/json; charset=utf-8');

// Secret key used to sign the CAPTCHA answer so it can be verified without
// relying on PHP sessions (session persistence is unreliable on some local
// server setups, which was causing every correct answer to be rejected).
define('CAPTCHA_SECRET', 'rafia_portfolio_captcha_secret_key');

function captcha_sign($sum) {
    return hash_hmac('sha256', (string)$sum, CAPTCHA_SECRET);
}

// Generate a fresh mathematical CAPTCHA question.
if ($_SERVER['REQUEST_METHOD'] === 'GET' && isset($_GET['captcha'])) {
    $a = random_int(1, 9);
    $b = random_int(1, 9);
    $sum = $a + $b;
    $token = $sum . ':' . captcha_sign($sum);
    echo json_encode([
        "status" => "success",
        "question" => "$a + $b = ?",
        "token" => $token
    ]);
    exit;
}

// Database Connection
$host = "localhost";
$user = "root";
$pass = "";
$dbname = "rafiadb";

$conn = new mysqli($host, $user, $pass, $dbname);

if ($conn->connect_error) {
    echo json_encode([
        "status" => "error",
        "msg" => "Connection failed. Please try again later."
    ]);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode([
        "status" => "error",
        "msg" => "Invalid request."
    ]);
    exit;
}

// Verify the mathematical CAPTCHA using the signed token from the form
// (no session dependency, so it works reliably on any local server setup).
$captcha_raw = trim((string)($_POST['captcha_answer'] ?? ''));
$token_raw = trim((string)($_POST['captcha_token'] ?? ''));
$token_parts = explode(':', $token_raw, 2);
$expected_answer = $token_parts[0] ?? null;
$expected_signature = $token_parts[1] ?? '';

$is_valid_captcha = (
    $captcha_raw !== '' &&
    preg_match('/^-?\d+$/', $captcha_raw) === 1 &&
    $expected_answer !== null &&
    hash_equals(captcha_sign($expected_answer), $expected_signature) &&
    (int)$captcha_raw === (int)$expected_answer
);

if (!$is_valid_captcha) {
    echo json_encode([
        "status" => "error",
        "msg" => "Incorrect answer. Please solve the math question and try again."
    ]);
    exit;
}

$name = trim($_POST['name'] ?? '');
$email = trim($_POST['email'] ?? '');
$service_type = trim($_POST['service_type'] ?? '');
$details = trim($_POST['details'] ?? '');

if ($name === '' || $email === '' || $service_type === '' || $details === '') {
    echo json_encode([
        "status" => "error",
        "msg" => "Please fill in all required fields."
    ]);
    exit;
}

$stmt = $conn->prepare(
    "INSERT INTO orders (name, email, service_type, details) VALUES (?, ?, ?, ?)"
);
$stmt->bind_param("ssss", $name, $email, $service_type, $details);

if ($stmt->execute()) {
    echo json_encode([
        "status" => "success",
        "msg" => "Thank you! Your order has been placed successfully."
    ]);
} else {
    echo json_encode([
        "status" => "error",
        "msg" => "Unable to submit your message. Please try again."
    ]);
}

$stmt->close();
$conn->close();
?>
