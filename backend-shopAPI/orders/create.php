<?php
require_once "../db.php";

$input = file_get_contents("php://input");
$data = json_decode($input, true);
if (!$data) {
    parse_str($input, $data);
}

$customer_id = isset($data['customer_id']) ? intval($data['customer_id']) : 0;
$items = [];
if (!empty($data['items'])) {
    if (is_string($data['items'])) {
        $items = json_decode($data['items'], true) ?: [];
    } elseif (is_array($data['items'])) {
        $items = $data['items'];
    }
}

if (!$customer_id || empty($items)) {
    echo json_encode(["error" => "customer_id và items là bắt buộc"]);
    exit;
}

$totalAmount = 0.0;
$insertedItems = [];
foreach ($items as $item) {
    $productId = intval($item['product_id'] ?? 0);
    $quantity = intval($item['quantity'] ?? 0);
    if (!$productId || $quantity <= 0) {
        continue;
    }

    $stmt = $conn->prepare("SELECT price FROM products WHERE id = ?");
    $stmt->execute([$productId]);
    $product = $stmt->fetch(PDO::FETCH_ASSOC);
    if (!$product) {
        continue;
    }

    $price = floatval($product['price']);
    $totalAmount += $price * $quantity;
    $insertedItems[] = [
        'product_id' => $productId,
        'quantity' => $quantity,
        'price' => $price,
    ];
}

if (empty($insertedItems)) {
    echo json_encode(["error" => "Không có sản phẩm hợp lệ trong đơn hàng"]);
    exit;
}

$conn->beginTransaction();
try {
    $stmt = $conn->prepare("INSERT INTO orders(customer_id, total_amount, status) VALUES (?, ?, ?)");
    $stmt->execute([$customer_id, $totalAmount, 'pending']);
    $order_id = $conn->lastInsertId();

    $itemStmt = $conn->prepare("INSERT INTO order_items(order_id, product_id, quantity, price) VALUES (?, ?, ?, ?)");
    foreach ($insertedItems as $item) {
        $itemStmt->execute([$order_id, $item['product_id'], $item['quantity'], $item['price']]);
    }

    $conn->commit();
    echo json_encode(["message" => "Order created", "order_id" => $order_id, "total_amount" => $totalAmount]);
} catch (Exception $e) {
    $conn->rollBack();
    echo json_encode(["error" => $e->getMessage()]);
}
?>