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
    
    //Verify if connection was established
    $conn = new mysqli($servername, $username, $password);
    if($conn->connect_errno) {
        die("Connection failed, #" . $conn->connect_errno . ". " . $conn->connect_error);
    }
    
?>