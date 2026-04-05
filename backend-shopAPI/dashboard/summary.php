<?php
require_once "../db.php";

$products = $conn->query("SELECT COUNT(*) FROM products")->fetchColumn();
$customers = $conn->query("SELECT COUNT(*) FROM customers")->fetchColumn();
$orders = $conn->query("SELECT COUNT(*) FROM orders")->fetchColumn();
$totalRevenue = $conn->query("SELECT IFNULL(SUM(total_amount), 0) FROM orders WHERE status = 'completed'")->fetchColumn();

echo json_encode([
  "totalProducts" => $products,
  "totalCustomers" => $customers,
  "totalOrders" => $orders,
  "totalRevenue" => floatval($totalRevenue)
]);
?>