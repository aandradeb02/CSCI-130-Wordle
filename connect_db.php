<?php

    /*
        This is a helper file that any php file can call in order to connect to the user accounts database.
        
        DISCLAIMER:
            This code currently has placeholder values for username and password for mysql server connections.
            Also, this connects to the server but does not connect to a specific database, 
                the $conn->select_db() function is called alongside the require_once statement in each php file.
    */

//Variables needed to connect to localhost and the database:
    $servername = "localhost";
    $username = "mysql_username";       // placeholder value
    $password = "mysql_password";       // placeholder value
    
    // Make mysqli throw an exception on any database error.
    // (This is already the default since PHP 8.1; setting it here keeps every computer the same.)
    mysqli_report(MYSQLI_REPORT_ERROR | MYSQLI_REPORT_STRICT);

    // Any database error that a file doesn't catch is answered with JSON instead of a PHP
    // error page, which wouldn't be valid JSON and could show file paths or SQL to the user.
    // The real details go to the PHP error log.
    set_exception_handler(function($e) {
        error_log("Wordle server error: " . $e->getMessage());
        if(!headers_sent()) {
            header("Content-Type: application/json");
            http_response_code(500);
        }
        echo json_encode(["err_msg" => "Server error. Please try again later."]);
    });

    // Connect. If MySQL is down or the login is wrong, answer with a JSON 503
    // instead of printing the raw MySQL error.
    try {
        $conn = new mysqli($servername, $username, $password);
    } catch(mysqli_sql_exception $e) {
        error_log("Wordle database connection failed: " . $e->getMessage());
        header("Content-Type: application/json");
        http_response_code(503);
        echo json_encode(["err_msg" => "Database unavailable. Please try again later."]);
        exit;
    }
    
?>