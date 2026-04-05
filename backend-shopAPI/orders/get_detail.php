<?php
require_once "../db.php";

$orderId = isset($_GET['id']) ? intval($_GET['id']) : 0;
if (!$orderId) {
    echo json_encode(["error" => "order id required"]);
    exit;
}

$stmt = $conn->prepare("SELECT o.*, c.name AS customer_name, c.email AS customer_email, c.phone AS customer_phone, c.address AS customer_address FROM orders o LEFT JOIN customers c ON o.customer_id = c.id WHERE o.id = ?");
$stmt->execute([$orderId]);
$order = $stmt->fetch(PDO::FETCH_ASSOC);
if (!$order) {
    echo json_encode(["error" => "Order not found"]);
    exit;
}

$itemStmt = $conn->prepare("SELECT oi.*, p.name AS product_name FROM order_items oi LEFT JOIN products p ON oi.product_id = p.id WHERE oi.order_id = ?");
$itemStmt->execute([$orderId]);
$items = $itemStmt->fetchAll(PDO::FETCH_ASSOC);

echo json_encode(["order" => $order, "items" => $items]);
?>