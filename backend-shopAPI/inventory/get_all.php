<?php
require_once "../db.php";

$sql = "SELECT i.*, p.name FROM inventory i JOIN products p ON i.product_id = p.id";
echo json_encode($conn->query($sql)->fetchAll(PDO::FETCH_ASSOC));
?>