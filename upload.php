<?php
require 'config.php';

if (!isLoggedIn()) {
    header('Location: index.php');
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST' || !isset($_FILES['note_file'])) {
    header('Location: index.php');
    exit;
}

$allowedExtensions = ['ppt', 'pptx', 'xls', 'xlsx', 'pdf', 'doc', 'docx'];
$maxSize = 20 * 1024 * 1024;

$noteTitle = trim($_POST['note_title'] ?? '');
$file = $_FILES['note_file'];

if ($noteTitle === '') {
    die('Please enter a title or description.');
}

if ($file['error'] !== UPLOAD_ERR_OK) {
    die('Upload failed. Please try again.');
}

if ($file['size'] > $maxSize) {
    die('File is too large. Maximum 20MB.');
}

$ext = strtolower(pathinfo($file['name'], PATHINFO_EXTENSION));
if (!in_array($ext, $allowedExtensions, true)) {
    die('Invalid file type.');
}

$uploadDir = __DIR__ . '/uploads';
if (!is_dir($uploadDir)) {
    mkdir($uploadDir, 0755, true);
}

$safeName = bin2hex(random_bytes(8)) . '.' . $ext;
$destination = $uploadDir . '/' . $safeName;

if (!move_uploaded_file($file['tmp_name'], $destination)) {
    die('Unable to save the file.');
}

$stmt = $pdo->prepare('INSERT INTO notes (filename, original_name, uploaded_by, uploaded_at) VALUES (?, ?, ?, NOW())');
$stmt->execute([$safeName, $noteTitle, getUserName()]);

header('Location: index.php');
exit;
