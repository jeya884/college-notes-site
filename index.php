<?php
require 'config.php';
$message = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $action = $_POST['action'] ?? '';

    if ($action === 'signup') {
        $name = trim($_POST['name'] ?? '');
        $email = trim($_POST['email'] ?? '');
        $password = $_POST['password'] ?? '';

        if ($name === '' || $email === '' || $password === '') {
            $message = 'Please complete all signup fields.';
        } else {
            $stmt = $pdo->prepare('SELECT id FROM users WHERE email = ?');
            $stmt->execute([$email]);
            if ($stmt->fetch()) {
                $message = 'Email already registered. Please login.';
            } else {
                $hash = password_hash($password, PASSWORD_DEFAULT);
                $insert = $pdo->prepare('INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)');
                $insert->execute([$name, $email, $hash]);
                $message = 'Signup successful. You can now login.';
            }
        }
    }

    if ($action === 'login') {
        $email = trim($_POST['email'] ?? '');
        $password = $_POST['password'] ?? '';

        if ($email === '' || $password === '') {
            $message = 'Enter both email and password.';
        } else {
            $stmt = $pdo->prepare('SELECT id, name, password_hash FROM users WHERE email = ?');
            $stmt->execute([$email]);
            $user = $stmt->fetch();

            if ($user && password_verify($password, $user['password_hash'])) {
                $_SESSION['user_id'] = $user['id'];
                $_SESSION['user_name'] = $user['name'];
                header('Location: index.php');
                exit;
            } else {
                $message = 'Invalid email or password.';
            }
        }
    }
}

$notes = [];
if (isLoggedIn()) {
    $stmt = $pdo->query('SELECT id, filename, original_name, uploaded_at, uploaded_by FROM notes ORDER BY uploaded_at DESC');
    $notes = $stmt->fetchAll();
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>College Notes Portal</title>
    <link rel="stylesheet" href="style.css">
</head>
<body>
    <div class="container">
        <header>
            <h1>College Notes Portal</h1>
            <p>Upload, browse, and view notes in PPT, Excel, PDF, and Word formats.</p>
        </header>

        <?php if ($message): ?>
            <div class="alert"><?= htmlspecialchars($message) ?></div>
        <?php endif; ?>

        <?php if (!isLoggedIn()): ?>
            <div class="auth-grid">
                <section class="card">
                    <h2>Login</h2>
                    <form method="post" action="index.php" id="login-form">
                        <input type="hidden" name="action" value="login">
                        <label>Email</label>
                        <input type="email" name="email" required>
                        <label>Password</label>
                        <input type="password" name="password" required>
                        <button type="submit">Login</button>
                    </form>
                </section>

                <section class="card">
                    <h2>Signup</h2>
                    <form method="post" action="index.php" id="signup-form">
                        <input type="hidden" name="action" value="signup">
                        <label>Name</label>
                        <input type="text" name="name" required>
                        <label>Email</label>
                        <input type="email" name="email" required>
                        <label>Password</label>
                        <input type="password" name="password" required>
                        <button type="submit">Signup</button>
                    </form>
                </section>
            </div>
        <?php else: ?>
            <div class="top-bar">
                <div>Welcome, <strong><?= htmlspecialchars(getUserName()) ?></strong></div>
                <div><a class="button" href="logout.php">Logout</a></div>
            </div>

            <section class="card">
                <h2>Upload Notes</h2>
                <form method="post" action="upload.php" enctype="multipart/form-data">
                    <label>File</label>
                    <input type="file" name="note_file" accept=".ppt,.pptx,.xls,.xlsx,.pdf,.doc,.docx" required>
                    <label>Title / Description</label>
                    <input type="text" name="note_title" placeholder="Note title or subject" required>
                    <button type="submit">Upload Note</button>
                </form>
                <p class="small">Allowed formats: PPT, PPTX, XLS, XLSX, PDF, DOC, DOCX.</p>
            </section>

            <section class="card">
                <h2>Browse Notes</h2>
                <?php if (count($notes) === 0): ?>
                    <p>No notes uploaded yet.</p>
                <?php else: ?>
                    <table>
                        <thead>
                            <tr>
                                <th>Title</th>
                                <th>File</th>
                                <th>Uploaded By</th>
                                <th>Date</th>
                            </tr>
                        </thead>
                        <tbody>
                            <?php foreach ($notes as $note): ?>
                                <tr>
                                    <td><?= htmlspecialchars($note['original_name']) ?></td>
                                    <td><a href="uploads/<?= rawurlencode($note['filename']) ?>" target="_blank">View / Download</a></td>
                                    <td><?= htmlspecialchars($note['uploaded_by']) ?></td>
                                    <td><?= htmlspecialchars($note['uploaded_at']) ?></td>
                                </tr>
                            <?php endforeach; ?>
                        </tbody>
                    </table>
                <?php endif; ?>
            </section>
        <?php endif; ?>
    </div>
    <script src="script.js"></script>
</body>
</html>
