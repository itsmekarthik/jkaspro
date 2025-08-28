<?php
// Delete pelarasan from database
require_once 'config.php';

// Only allow DELETE requests
if ($_SERVER['REQUEST_METHOD'] !== 'DELETE') {
    sendJsonResponse(false, 'Only DELETE method allowed');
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
    
    // First, get the pelarasan details for logging
    $selectSql = "SELECT nama_alamat, status FROM pelarasan WHERE id = ?";
    $selectStmt = sqlsrv_query($conn, $selectSql, [intval($input['id'])]);
    
    $pelarasanDetails = null;
    if ($selectStmt !== false) {
        $pelarasanDetails = sqlsrv_fetch_array($selectStmt, SQLSRV_FETCH_ASSOC);
        sqlsrv_free_stmt($selectStmt);
    }
    
    // Prepare DELETE SQL statement
    $sql = "DELETE FROM pelarasan WHERE id = ?";
    $params = [intval($input['id'])];
    
    // Execute the statement
    $stmt = sqlsrv_query($conn, $sql, $params);
    
    if ($stmt === false) {
        $errors = sqlsrv_errors();
        logError('Database delete failed: ' . print_r($errors, true), 'DELETE');
        closeConnection($conn);
        sendJsonResponse(false, 'Database error occurred while deleting data');
    }
    
    // Check if any rows were affected
    $rowsAffected = sqlsrv_rows_affected($stmt);
    
    // Clean up
    sqlsrv_free_stmt($stmt);
    closeConnection($conn);
    
    if ($rowsAffected === false) {
        logError('Error checking rows affected for delete ID: ' . $input['id'], 'DELETE');
        sendJsonResponse(false, 'Error checking deletion status');
    } else if ($rowsAffected === 0) {
        logError('No pelarasan found with ID: ' . $input['id'], 'DELETE');
        sendJsonResponse(false, 'No pelarasan found with the given ID');
    } else {
        $logMessage = 'Pelarasan deleted successfully. ID: ' . $input['id'];
        if ($pelarasanDetails) {
            $logMessage .= ', Name: ' . substr($pelarasanDetails['nama_alamat'], 0, 50) . 
                          ', Status: ' . $pelarasanDetails['status'];
        }
        logError($logMessage, 'DELETE');
        sendJsonResponse(true, 'Pelarasan berjaya dipadam');
    }
    
} catch (Exception $e) {
    logError('Exception in delete.php: ' . $e->getMessage(), 'DELETE');
    sendJsonResponse(false, 'Server error occurred while deleting data');
}
?>
