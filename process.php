<?php
// Database Connection
$host = "localhost";
$user = "root"; // আপনার XAMPP এর ইউজারনেম
$pass = ""; // আপনার পাসওয়ার্ড (XAMPP এ সাধারণত খালি থাকে)
$dbname = "rafia_portfolio";

$conn = new mysqli($host, $user, $pass, $dbname);

if ($conn->connect_error) {
    die("Connection failed: " . $conn->connect_error);
}

// Get Data from POST request
$name = $_POST['name'];
$email = $_POST['email'];
$service_type = $_POST['service_type'];
$details = $_POST['details'];

// Insert Data into Database
$sql = "INSERT INTO orders (name, email, service_type, details) VALUES ('$name', '$email', '$service_type', '$details')";

if ($conn->query($sql) === TRUE) {
    echo json_encode([
        "status" => "success",
        "msg" => "Thank you! Your order has been placed successfully."
    ]);
} else {
    echo json_encode([
        "status" => "error",
        "msg" => "Error: " . $conn->error
    ]);
}

$conn->close();
?>