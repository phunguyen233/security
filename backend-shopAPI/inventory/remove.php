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

$stmt = $conn->prepare("UPDATE inventory SET quantity = quantity - ? WHERE product_id = ?");
$stmt->execute([$quantity, $product_id]);

echo json_encode(["message" => "Removed"]);
?>
