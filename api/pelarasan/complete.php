<?php
// Mark pelarasan as completed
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
    
    // Prepare SQL statement
    $sql = "UPDATE pelarasan SET 
        status = 'Completed', 
        tarikh_selesai = GETDATE(), 
        updated_at = GETDATE() 
    WHERE id = ? AND status = 'Pending'";
    
    $params = [intval($input['id'])];
    
    // Execute the statement
    $stmt = sqlsrv_query($conn, $sql, $params);
    
    if ($stmt === false) {
        $errors = sqlsrv_errors();
        logError('Database complete update failed: ' . print_r($errors, true), 'COMPLETE');
        closeConnection($conn);
        sendJsonResponse(false, 'Database error occurred while marking as completed');
    }
    
    // Check if any rows were affected
    $rowsAffected = sqlsrv_rows_affected($stmt);
    
    // Clean up
    sqlsrv_free_stmt($stmt);
    closeConnection($conn);
    
    if ($rowsAffected === false) {
        logError('Error checking rows affected for complete ID: ' . $input['id'], 'COMPLETE');
        sendJsonResponse(false, 'Error checking completion status');
    } else if ($rowsAffected === 0) {
        logError('No pending pelarasan found with ID: ' . $input['id'], 'COMPLETE');
        sendJsonResponse(false, 'No pending pelarasan found with the given ID');
    } else {
        logError('Pelarasan marked as completed. ID: ' . $input['id'], 'COMPLETE');
        sendJsonResponse(true, 'Pelarasan telah ditandakan sebagai selesai');
    }
    
} catch (Exception $e) {
    logError('Exception in complete.php: ' . $e->getMessage(), 'COMPLETE');
    sendJsonResponse(false, 'Server error occurred while marking as completed');
}
?>
