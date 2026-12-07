<?php

    /*
        Updates games table in mySQL with completed game statistics.
        CALCUALATES SCORE from game result and attempts
    */

    session_start();
    
    require_once "connect_db.php";
    $conn->select_db("Wordle_DB");
    


    // Check if the sent request is a post method.
    if($_SERVER["REQUEST_METHOD"] == "POST") {
        //Check if user is logged into session
        if(isset($_SESSION["userID"])) {
            $rawData = file_get_contents("php://input");                                                            //Get JSON sent by game.js
            $json = json_decode($rawData, true);                                                                    
            
                // Check if required column fields are present in the decoded JSON request. 
                // If any are missing return http_response_code 400, and error message.
                if(!isset($json["gameID"], $json["status"], $json["attempts_used"], $json["duration_seconds"])) {
                    header("Content-Type: application/json");
                    http_response_code(400);
                    echo json_encode(["game_updated" => false, "err_msg" => "Missing some game information."]);
                    exit;
                }
                
                // attempts_used and gameID must be whole numbers (for example, 2.5 attempts is not valid).
                if(!is_int($json["attempts_used"]) || !is_int($json["gameID"])) {
                    header("Content-Type: application/json");
                    http_response_code(400);
                    echo json_encode(["game_updated" => false, "err_msg" => "Not an accepted game result."]);
                    exit;
                }

                //Reject if duration_seconds is not a number or negative.. 
                // Duration must be a number between 0 and 86400 seconds (24 hours max)
                if(!is_numeric($json["duration_seconds"]) || $json["duration_seconds"] < 0 || $json["duration_seconds"] > 86400) {
                    header("Content-Type: application/json");
                    http_response_code(400);
                    echo json_encode(["game_updated" => false, "err_msg" => "duration_seconds is not valid."]);
                    exit;
                }
        
                // SCORE CALCULATION.
                if($json["status"] == "won" && $json["attempts_used"] >= 1 && $json["attempts_used"] <= 6) {
                    $score = (1024 / 2** ($json["attempts_used"] - 1));
                } else if($json["status"] == "lost" && $json["attempts_used"] == 6) {
                    $score = 0;
                } else {
                    header("Content-Type: application/json");
                    http_response_code(400);
                    echo json_encode([
                        "game_updated" => false,
                        "err_msg" => "Not an accepted game result."
                    ]);
                    exit;
                }
                
                // SQL QUERY: UPDATE GAME WITH FINAL STATISTICS.
                // Only in-progress games of the logged in user are updated
                $sql = "UPDATE games SET status = ?, attempts_used = ?, score = ?, completed_at = CURRENT_TIMESTAMP, duration_seconds = ? WHERE gameID = ? AND userID = ? AND status = 'in_progress'";
                
                $stmt = $conn->prepare($sql);
                $stmt->bind_param("siiiii", $status_param, $attempts_used_param, $score_param, $duration_seconds_param, $gameID_param, $userID_param);
                
                $status_param = $json["status"];
                $attempts_used_param = $json["attempts_used"];
                $score_param = $score;
                $duration_seconds_param = $json["duration_seconds"];
                $gameID_param = $json["gameID"];
                $userID_param = $_SESSION["userID"];
            
                $stmt->execute();
                
                // Ensure only one game was updated
                header("Content-Type: application/json");
                if ($stmt->affected_rows == 1) {
                    // Game was completed
                    echo json_encode(["game_updated" => true]);
                } else {
                    //No in-progress game was found.
                    http_response_code(409);                                                                        // Conflicts with state of mySQL table
                    echo json_encode(["game_updated" => false, "err_msg" => "No in-progress game was found."]);
                }
                
            $stmt->close();
        } else {
            header("Content-Type: application/json");
            http_response_code(401);                                        // Not logged in
            echo json_encode(["err_msg" => "User is not logged in."]);
        }
    } else {
        header("Content-Type: application/json");
        http_response_code(405);                                            // Incorrect Method in request
        
        echo json_encode(["err_msg" => "Incorrect method request."]);       // Not a POST request
    }


?>
