<?php
require_once "../db.php";

$input = file_get_contents("php://input");
$data = json_decode($input, true);
if (!$data) {
    parse_str($input, $data);
}

$name = $data['name'] ?? '';
$email = $data['email'] ?? '';
$phone = $data['phone'] ?? '';
$address = $data['address'] ?? '';

if (!$name) {
    echo json_encode(["error" => "Tên khách hàng là bắt buộc"]);
    exit;
}

$stmt = $conn->prepare("INSERT INTO customers(name,email,phone,address) VALUES (?,?,?,?)");
$stmt->execute([$name, $email, $phone, $address]);

echo json_encode(["message" => "Created", "id" => $conn->lastInsertId()]);
?>