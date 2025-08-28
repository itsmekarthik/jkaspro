<?php
// Update existing pelarasan in database
require_once 'config.php';

// Only allow PUT requests
if ($_SERVER['REQUEST_METHOD'] !== 'PUT') {
    sendJsonResponse(false, 'Only PUT method allowed');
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
    $requiredFields = ['id'];
    $missing = validateRequired($input, $requiredFields);
    if (!empty($missing)) {
        sendJsonResponse(false, 'Missing required field: id');
    }
    
    // Get database connection
    $conn = getConnection();
    
    // Build dynamic UPDATE statement
    $updateFields = [];
    $params = [];
    
    if (isset($input['namaAlamat'])) {
        $updateFields[] = "nama_alamat = ?";
        $params[] = $input['namaAlamat'];
    }
    if (isset($input['tarikhCadangan'])) {
        $updateFields[] = "tarikh_cadangan = ?";
        $params[] = formatDateForDB($input['tarikhCadangan']);
    }
    if (isset($input['jumlahBulan'])) {
        $updateFields[] = "jumlah_bulan = ?";
        $params[] = intval($input['jumlahBulan']);
    }
    if (isset($input['jumlahCadangan'])) {
        $updateFields[] = "jumlah_cadangan = ?";
        $params[] = floatval($input['jumlahCadangan']);
    }
    if (isset($input['keputusanMesyuarat'])) {
        $updateFields[] = "keputusan_mesyuarat = ?";
        $params[] = $input['keputusanMesyuarat'];
    }
    
    if (empty($updateFields)) {
        sendJsonResponse(false, 'No fields to update');
    }
    
    // Add updated_at field
    $updateFields[] = "updated_at = GETDATE()";
    
    // Add ID for WHERE clause
    $params[] = intval($input['id']);
    
    // Prepare SQL statement
    $sql = "UPDATE pelarasan SET " . implode(', ', $updateFields) . " WHERE id = ?";
    
    // Execute the statement
    $stmt = sqlsrv_query($conn, $sql, $params);
    
    if ($stmt === false) {
        $errors = sqlsrv_errors();
        logError('Database update failed: ' . print_r($errors, true), 'UPDATE');
        closeConnection($conn);
        sendJsonResponse(false, 'Database error occurred while updating data');
    }
    
    // Check if any rows were affected
    $rowsAffected = sqlsrv_rows_affected($stmt);
    
    // Clean up
    sqlsrv_free_stmt($stmt);
    closeConnection($conn);
    
    if ($rowsAffected === false) {
        logError('Error checking rows affected for ID: ' . $input['id'], 'UPDATE');
        sendJsonResponse(false, 'Error checking update status');
    } else if ($rowsAffected === 0) {
        logError('No pelarasan found with ID: ' . $input['id'], 'UPDATE');
        sendJsonResponse(false, 'No pelarasan found with the given ID');
    } else {
        logError('Pelarasan updated successfully. ID: ' . $input['id'], 'UPDATE');
        sendJsonResponse(true, 'Pelarasan berjaya dikemaskini');
    }
    
} catch (Exception $e) {
    logError('Exception in update.php: ' . $e->getMessage(), 'UPDATE');
    sendJsonResponse(false, 'Server error occurred while updating data');
}
?>
