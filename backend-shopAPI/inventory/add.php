<?php
require_once "../db.php";

$input = file_get_contents("php://input");
$data = json_decode($input, true);
if (!$data) {
    parse_str($input, $data);
}

$product_id = isset($data['product_id']) ? intval($data['product_id']) : 0;
$quantity = isset($data['quantity']) ? intval($data['quantity']) : 0;

if (!$product_id || $quantity <= 0) {
    echo json_encode(["error" => "product_id and positive quantity are required"]);
    exit;
}

$stmt = $conn->prepare("INSERT INTO inventory(product_id, quantity) VALUES (?, ?) ON DUPLICATE KEY UPDATE quantity = quantity + VALUES(quantity)");
$stmt->execute([$product_id, $quantity]);

echo json_encode(["message" => "Added"]);
?>
