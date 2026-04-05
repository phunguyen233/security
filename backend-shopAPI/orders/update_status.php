<?php
require_once "../db.php";

$input = file_get_contents("php://input");
$data = json_decode($input, true);
if (!$data) {
    parse_str($input, $data);
}

$orderId = isset($data['order_id']) ? intval($data['order_id']) : 0;
$status = isset($data['status']) ? trim($data['status']) : '';

if (!$orderId || !$status) {
    echo json_encode(["error" => "order_id and status are required"]);
    exit;
}

$stmt = $conn->prepare("SELECT status FROM orders WHERE id = ?");
$stmt->execute([$orderId]);
$currentOrder = $stmt->fetch(PDO::FETCH_ASSOC);
if (!$currentOrder) {
    echo json_encode(["error" => "Order not found"]);
    exit;
}
$currentStatus = $currentOrder['status'];

try {
    $conn->beginTransaction();

    if ($currentStatus !== 'completed' && $status === 'completed') {
        $itemStmt = $conn->prepare("SELECT product_id, quantity FROM order_items WHERE order_id = ?");
        $itemStmt->execute([$orderId]);
        $items = $itemStmt->fetchAll(PDO::FETCH_ASSOC);

        foreach ($items as $item) {
            $updateStmt = $conn->prepare("UPDATE inventory SET quantity = quantity - ? WHERE product_id = ?");
            $updateStmt->execute([intval($item['quantity']), intval($item['product_id'])]);
        }
    }

    $stmt = $conn->prepare("UPDATE orders SET status = ? WHERE id = ?");
    $stmt->execute([$status, $orderId]);

    $conn->commit();
    echo json_encode(["message" => "Status updated", "order_id" => $orderId, "status" => $status]);
} catch (Exception $e) {
    $conn->rollBack();
    echo json_encode(["error" => $e->getMessage()]);
}
?>