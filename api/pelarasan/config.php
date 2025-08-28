<?php
// Database configuration for Pelarasan API
// Same database configuration as kewangan system

$serverName = "jkas-server.database.windows.net"; // Change this to your SQL Server instance
$connectionOptions = array(
    "Database" => "jkas_db", // Same database as kewangan
    "Uid" => "jkasadmin", // Your SQL Server username
    "PWD" => "P@ssw0rd", // Your SQL Server password
    "CharacterSet" => "UTF-8",
    "TrustServerCertificate" => true
);

// Function to get database connection
function getConnection() {
    global $serverName, $connectionOptions;
    
    try {
        $conn = sqlsrv_connect($serverName, $connectionOptions);
        if ($conn === false) {
            $errors = sqlsrv_errors();
            error_log("Database connection failed: " . print_r($errors, true));
            throw new Exception("Database connection failed");
        }
        return $conn;
    } catch (Exception $e) {
        error_log("Connection error: " . $e->getMessage());
        throw new Exception("Database connection failed: " . $e->getMessage());
    }
}

// Function to close database connection
function closeConnection($conn) {
    if ($conn && is_resource($conn)) {
        sqlsrv_close($conn);
    }
}

// Function to send JSON response
function sendJsonResponse($success, $message = '', $data = null) {
    header('Content-Type: application/json; charset=utf-8');
    header('Access-Control-Allow-Origin: *');
    header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
    header('Access-Control-Allow-Headers: Content-Type, Authorization');
    
    $response = [
        'success' => $success,
        'message' => $message
    ];
    
    if ($data !== null) {
        $response['data'] = $data;
    }
    
    echo json_encode($response, JSON_UNESCAPED_UNICODE);
    exit;
}

// Function to validate required fields
function validateRequired($data, $requiredFields) {
    $missing = [];
    foreach ($requiredFields as $field) {
        if (!isset($data[$field]) || (is_string($data[$field]) && trim($data[$field]) === '')) {
            $missing[] = $field;
        }
    }
    return $missing;
}

// Function to sanitize input data
function sanitizeInput($data) {
    if (is_array($data)) {
        return array_map('sanitizeInput', $data);
    }
    return htmlspecialchars(trim($data), ENT_QUOTES, 'UTF-8');
}

// Function to log errors
function logError($message, $context = '') {
    $logMessage = date('Y-m-d H:i:s') . " [PELARASAN API] ";
    if ($context) {
        $logMessage .= "[$context] ";
    }
    $logMessage .= $message . "\n";
    error_log($logMessage, 3, 'logs/pelarasan_api.log');
}

// Function to format date for database
function formatDateForDB($dateString) {
    if (empty($dateString)) return null;
    
    try {
        $date = new DateTime($dateString);
        return $date->format('Y-m-d');
    } catch (Exception $e) {
        return null;
    }
}

// Function to format date for display
function formatDateForDisplay($datetime) {
    if (!$datetime) return null;
    
    if ($datetime instanceof DateTime) {
        return $datetime->format('d/m/Y');
    }
    
    try {
        $date = new DateTime($datetime);
        return $date->format('d/m/Y');
    } catch (Exception $e) {
        return $datetime; // Return as-is if conversion fails
    }
}

// Handle preflight OPTIONS request for CORS
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    header('Access-Control-Allow-Origin: *');
    header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
    header('Access-Control-Allow-Headers: Content-Type, Authorization');
    http_response_code(200);
    exit;
}
?>
