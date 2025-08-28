<?php
// Get pelarasan data from database
require_once 'config.php';

// Only allow GET requests
if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    sendJsonResponse(false, 'Only GET method allowed');
}

try {
    // Get status filter from query parameter
    $status = isset($_GET['status']) ? sanitizeInput($_GET['status']) : null;
    
    // Get database connection
    $conn = getConnection();
    
    // Prepare SQL statement
    $sql = "SELECT 
        id, 
        nama_alamat, 
        perkhidmatan, 
        inventori_asal, 
        inventori_details,
        total_bilangan, 
        tarikh_cadangan, 
        jumlah_bulan, 
        jumlah_cadangan,
        sebab_pemotongan, 
        sebab_lain_text, 
        keputusan_mesyuarat,
        status, 
        tarikh_daftar, 
        tarikh_selesai, 
        created_at, 
        updated_at
    FROM pelarasan";
    
    $params = [];
    
    if ($status) {
        $sql .= " WHERE status = ?";
        $params[] = $status;
    }
    
    $sql .= " ORDER BY created_at DESC";
    
    // Execute the statement
    $stmt = sqlsrv_query($conn, $sql, $params);
    
    if ($stmt === false) {
        $errors = sqlsrv_errors();
        logError('Database select failed: ' . print_r($errors, true), 'GET');
        closeConnection($conn);
        sendJsonResponse(false, 'Database error occurred while retrieving data');
    }
    
    // Fetch all results
    $results = [];
    while ($row = sqlsrv_fetch_array($stmt, SQLSRV_FETCH_ASSOC)) {
        // Format dates for display
        if ($row['tarikh_cadangan']) {
            $row['tarikh_cadangan'] = $row['tarikh_cadangan']->format('Y-m-d');
        }
        if ($row['tarikh_daftar']) {
            $row['tarikh_daftar'] = formatDateForDisplay($row['tarikh_daftar']);
        }
        if ($row['tarikh_selesai']) {
            $row['tarikh_selesai'] = formatDateForDisplay($row['tarikh_selesai']);
        }
        
        // Parse inventori details JSON if it exists
        if ($row['inventori_details']) {
            $row['inventori_details'] = json_decode($row['inventori_details'], true);
        }
        
        // Format currency fields
        $row['total_bilangan'] = number_format($row['total_bilangan'], 2);
        $row['jumlah_cadangan'] = number_format($row['jumlah_cadangan'], 2);
        
        $results[] = $row;
    }
    
    // Clean up
    sqlsrv_free_stmt($stmt);
    closeConnection($conn);
    
    $statusFilter = $status ? " (Status: $status)" : '';
    logError('Retrieved ' . count($results) . ' pelarasan records' . $statusFilter, 'GET');
    
    sendJsonResponse(true, 'Data retrieved successfully', $results);
    
} catch (Exception $e) {
    logError('Exception in get.php: ' . $e->getMessage(), 'GET');
    sendJsonResponse(false, 'Server error occurred while retrieving data');
}
?>
