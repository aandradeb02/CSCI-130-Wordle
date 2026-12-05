<?php

    /*
        ELEPHANT
        NEED TO ADD fetch() and JSON implementation alongside(or place post inside fetch()) for calling the information 
        5. Combining all three for your Wordle registration
    This is where everything connects.

    Suppose Alice enters her username and password into your Wordle registration page.

    JavaScript could send the information to PHP like this:
    const response = await fetch("register.php", {
    method: "POST",
    headers: {
        "Content-Type": "application/json"
    },
    body: JSON.stringify({
        username: "Alice",
        password: "wordle123",
        confirm_password: "wordle123"
    })
    });

    const result = await response.json();

    console.log(result);
    */
    

    require_once "connect_db.php";
    $conn->select_db("Wordle_DB");
    
    $username = $password = $confirm_password = "";
    $username_err = $password_err = $confirm_password_err = "";
    $username_taken = false;    // true -> respond with 409 Conflict instead of 400
    
    
    
    

    if($_SERVER["REQUEST_METHOD"] == "POST") {
        $rawData = file_get_contents("php://input");
        $json = json_decode($rawData, true);
    
        if(!is_array($json)) {
            header("Content-Type: application/json");
            http_response_code(400);                        //ELEPHANT ELEPHANT ELEPHANT ELEPHANT
        
            echo json_encode(["registration_failed_message" => "JSON in incorrect format."]);
            exit;
        }
    
        //Username, exists, is not empty, correct amount of characters validation
        if (!isset($json["username"])) {
            $username_err = "No username was set.";
        } else if(!is_string($json["username"])) {
            $username_err = "Username is in an invalid format.";
        } else if(empty(trim($json["username"]))) {
            $username_err = "Please enter a username.";
        } else if(strlen(trim($json["username"])) > 30) {
            $username_err = "Username has too many characters. (30 character limit).";
        } else {
            //Username is unique validation
            $sql = "SELECT userID FROM user_accounts WHERE username = ?";
            
            if($stmt = $conn->prepare($sql)) {
                $stmt->bind_param("s", $parameter_username);
                $parameter_username = trim($json["username"]);
                if($stmt->execute()) {
                    $stmt->store_result();
                    
                    if($stmt->num_rows == 1) {
                        $username_err = "Username already exists in database.";
                        $username_taken = true;
                    }
                    else {
                        $username = trim($json["username"]);
                    }
                } else {
                    $username_err = "Execution failed during username validation.";
                }
                

                
                
                
                $stmt->close();
                
            } else {
                $username_err = "Error validating username.";
            }
            
        }
        
        
        //Password validation:
        if(!isset($json["password"])) {
            $password_err = "Password has not been set.";
        } else if(!is_string($json["password"])) {
            $password_err = "Password is in the incorrect format.";
        } else if(empty(trim($json["password"]))) {
            $password_err = "Password is empty.";
        } else if(strlen(trim($json["password"])) < 6 || strlen(trim($json["password"])) > 40) {
            $password_err = "Password must be between 6 and 40 characters.";
        } else {
            $password = trim($json["password"]);
        }
        
        //Confirm password validation:
        
        if(!isset($json["confirm_password"])) {
            $confirm_password_err = "The confirmation password is not set.";
        } else if(!is_string($json["confirm_password"])) {
            $confirm_password_err = "The confirmation password is in the incorrect format. (Not a string,)";
        } else if(empty(trim($json["confirm_password"]))) {
                $confirm_password_err = "The confirmation password is empty.";
        } else {
            $confirm_password = trim($json["confirm_password"]);
            
            if($password != $confirm_password) {
                $confirm_password_err = "Password and password confirmation do not match.";
            }
        }
        
        if(empty($username_err) && empty($password_err) && empty($confirm_password_err)) {
            $sql = "INSERT INTO user_accounts (username, password_hash) VALUES (?, ?)";
            
            if($stmt = $conn->prepare($sql)) {
                //Bind
                $stmt->bind_param("ss", $parameter_username, $parameter_password);
                
                $parameter_username = trim($json["username"]);
                $parameter_password = password_hash(trim($json["password"]), PASSWORD_DEFAULT);
                
                // If two people register the same name at the same moment, the UNIQUE
                // username column rejects the second one (MySQL error 1062): answer 409.
                try {
                    $inserted = $stmt->execute();
                } catch(mysqli_sql_exception $e) {
                    if($e->getCode() == 1062) {
                        header("Content-Type: application/json");
                        http_response_code(409);
                        echo json_encode(["registration_successful" => false,
                            "username_err" => "Username already exists in database."]);
                        exit;
                    }
                    throw $e;   // any other database error -> JSON 500 from connect_db.php
                }

                if($inserted) {
                    //header("Location: login.php");
                    header("Content-Type: application/json");
                    
                    echo json_encode(["registration_successful" => true]);
                    exit;
                } else {
                    header("Content-Type: application/json");
                    http_response_code(500);        //ELEPHANT ELEPHANT ELEPHANT
                    
                    echo json_encode(["registration_successful" => false, 
                        "error_msg" => "Failed to execute statement."]);
                }
                $stmt->close();
            }
        } else {
            header("Content-Type: application/json");
            // 409 Conflict when the username is taken, 400 for any other invalid input.
            if($username_taken) {
                http_response_code(409);
            } else {
                http_response_code(400);
            }
            
            echo json_encode([
                "registration_successful" => false,
                "username_err" => $username_err,
                "password_err" => $password_err,
                "confirm_password_err" => $confirm_password_err
            ]);
        }
    }
    $conn->close();
?>



