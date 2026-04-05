<?php
require_once "../db.php";

$id = $_GET['id'];

$conn->prepare("DELETE FROM orders WHERE id=?")->execute([$id]);

echo json_encode(["message" => "Deleted"]);
?>