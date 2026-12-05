<?php

    require_once "connect_db.php";    
    $conn->select_db("Wordle_DB");

    $username = $password = "";
    $username_err = $password_err = "";
    $login_err = "";     // one message for a wrong username OR a wrong password (spec 7)
    
    if($_SERVER["REQUEST_METHOD"] == "POST") {
        $rawData = file_get_contents("php://input");
        $json = json_decode($rawData, true);
        
        if(!is_array($json)) {
            header("Content-Type: application/json");
            http_response_code(400);
            
            echo json_encode(["error_msg" => "JSON is not a string."]);
            exit;
        }
        
        //Username verification:
        if(!isset($json["username"])) {
            $username_err = "Username is not set.";
        } else if(!is_string($json["username"])) {
            $username_err = "Username is not a string.";
        } else if(empty(trim($json["username"]))) {
            $username_err = "Username is empty.";
        } else if(strlen(trim($json["username"])) > 30){
            $username_err = "Username needs to be under 30 characters.";
        } else {
            $username = trim($json["username"]);
        }
        
        //Password verification:
        if(!isset($json["password"])) {
            $password_err = "Password is not set.";
        } else if (!is_string($json["password"])) {
            $password_err = "Password is not a string";
        } else if (empty(trim($json["password"]))) {
            $password_err = "Password is empty.";
        } else if (strlen(trim($json["password"])) < 6 || strlen(trim($json["password"])) > 40) {
            $password_err = "Password is not the correct size.";
        } else {
            $password = $json["password"];
        }
        
        if(empty($username_err) && empty($password_err)) {
            $sql = "SELECT userID, username, password_hash FROM user_accounts WHERE username = ?";
            
            if($stmt = $conn->prepare($sql)) {
                $stmt->bind_param("s", $parameter_username);
                $parameter_username = $username;
                if($stmt->execute()) {
                    $stmt->store_result();
                    if($stmt->num_rows == 1) {
                        $stmt->bind_result($userID, $username, $password_hash);
                        if($stmt->fetch()) {
                            if(password_verify($password, $password_hash)) {
                                session_start();
                                session_regenerate_id(true);                //ELEPHANT ELEPHANT
                                
                                $_SESSION["userID"] = $userID;
                                
                                header("Content-Type: application/json");
                                echo json_encode(["login_status" => true]);
                                
                                $stmt->close();
                                $conn->close();
                                exit;
                            } else {
                                // Wrong password: same message as a wrong username.
                                $login_err = "Invalid username or password.";
                            }
                        }
                    } else {
                        // No such username: same message as a wrong password, so the login
                        // form can't be used to find out which usernames exist (spec 7).
                        $login_err = "Invalid username or password.";
                    }
                } else {
                    header("Content-Type: application/json");
                    http_response_code(500);
                    
                    echo json_encode(["login_status" => false, "error_msg" => "Failed to execute."]);
                    
                    $stmt->close();
                    $conn->close();
                    exit;
                }
                $stmt->close();
            } 
        } 
        
        if (!empty($username_err) || !empty($password_err) || !empty($login_err)) {
            header("Content-Type: application/json");
            http_response_code(401);
            
            echo json_encode(["login_status" => false, 
                "username_err" => $username_err, 
                "password_err" => $password_err,
                "login_err" => $login_err
                ]);
        }
    }
    $conn->close();
?>