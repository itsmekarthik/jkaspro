<?php
// Save new pelarasan to database
require_once 'config.php';

// Only allow POST requests
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    sendJsonResponse(false, 'Only POST method allowed');
}

try {
    // Get JSON input
    $input = json_decode(file_get_contents('php://input'), true);
    
    if ($input === null) {
        sendJsonResponse(false, 'Invalid JSON input');
    }
    
    // Sanitize input data
    $input = sanitizeInput($input);
    
    // Validate required fields
    $requiredFields = [
        'namaAlamat', 'perkhidmatan', 'inventoriAsal', 'inventoriDetails',
        'tarikhCadangan', 'jumlahBulan', 'jumlahCadangan', 'sebabPemotongan',
        'keputusanMesyuarat', 'totalBilangan'
    ];
    
    $missing = validateRequired($input, $requiredFields);
    if (!empty($missing)) {
        sendJsonResponse(false, 'Missing required fields: ' . implode(', ', $missing));
    }
    
    // Get database connection
    $conn = getConnection();
    
    // Prepare SQL statement
    $sql = "INSERT INTO pelarasan (
        nama_alamat, perkhidmatan, inventori_asal, inventori_details,
        total_bilangan, tarikh_cadangan, jumlah_bulan, jumlah_cadangan,
        sebab_pemotongan, sebab_lain_text, keputusan_mesyuarat,
        status, tarikh_daftar, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Pending', GETDATE(), GETDATE(), GETDATE())";
    
    $params = [
        $input['namaAlamat'],
        $input['perkhidmatan'],
        $input['inventoriAsal'],
        $input['inventoriDetails'],
        floatval($input['totalBilangan']),
        formatDateForDB($input['tarikhCadangan']),
        intval($input['jumlahBulan']),
        floatval($input['jumlahCadangan']),
        $input['sebabPemotongan'],
        isset($input['sebabLainText']) ? $input['sebabLainText'] : null,
        $input['keputusanMesyuarat']
    ];
    
    // Execute the statement
    $stmt = sqlsrv_query($conn, $sql, $params);
    
    if ($stmt === false) {
        $errors = sqlsrv_errors();
        logError('Database insert failed: ' . print_r($errors, true), 'SAVE');
        closeConnection($conn);
        sendJsonResponse(false, 'Database error occurred while saving data');
    }
    
    // Get the inserted ID
    $lastIdSql = "SELECT SCOPE_IDENTITY() as id";
    $lastIdStmt = sqlsrv_query($conn, $lastIdSql);
    $lastIdRow = sqlsrv_fetch_array($lastIdStmt, SQLSRV_FETCH_ASSOC);
    $insertedId = $lastIdRow['id'];
    
    // Clean up
    sqlsrv_free_stmt($stmt);
    sqlsrv_free_stmt($lastIdStmt);
    closeConnection($conn);
    
    logError('Pelarasan saved successfully. ID: ' . $insertedId, 'SAVE');
    sendJsonResponse(true, 'Pelarasan berjaya didaftarkan', ['id' => $insertedId]);
    
} catch (Exception $e) {
    logError('Exception in save.php: ' . $e->getMessage(), 'SAVE');
    sendJsonResponse(false, 'Server error occurred. Please try again.');
}
?>
