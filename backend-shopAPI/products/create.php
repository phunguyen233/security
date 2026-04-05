<?php
require_once "../db.php";

$input = file_get_contents("php://input");
$data = json_decode($input, true);
if (!$data) {
    parse_str($input, $data);
}

$name = $data['name'] ?? '';
$price = isset($data['price']) ? floatval($data['price']) : 0;
$description = $data['description'] ?? '';

if (!$name || $price <= 0) {
    echo json_encode(["error" => "Tên sản phẩm và giá phải hợp lệ"]);
    exit;
}

$sql = "INSERT INTO products(name, price, description) VALUES (?, ?, ?)";
$stmt = $conn->prepare($sql);
$stmt->execute([$name, $price, $description]);

echo json_encode(["message" => "Created", "id" => $conn->lastInsertId()]);
?>