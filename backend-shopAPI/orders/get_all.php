<?php
require_once "../db.php";

echo json_encode($conn->query("SELECT * FROM orders")->fetchAll(PDO::FETCH_ASSOC));
?>