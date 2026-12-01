<?php
    
    session_start();
    
    require_once "connect_db.php";
    $conn->select_db("Wordle_DB");
    
    //Check if users are logged in.
    if(isset($_SESSION["userID"])) {
        if($_SERVER["REQUEST_METHOD"] == "POST") {
            //$rawData = file_get_contents("php://input");
            //$json = json_decode($rawData, true);
    
            $sql = "INSERT INTO games 
                (userID)
                VALUES (?)
            ";
        
            $stmt = $conn->prepare($sql);
        
            $stmt->bind_param("i", $userID_parameter);

        
            $userID_parameter = $_SESSION["userID"];
        
            if($stmt->execute()) {
            
            
                //$sql = "SELECT gameID FROM games WHERE userID == $_SESSION['userID']";
            
                $gameID = $conn->insert_id;         //ELEPHANT look for alternative for insert_id in professor's notes.
            
                header("Content-Type: application/json");
                echo json_encode(["gameID" => $gameID]);
                
            } else { //Insertion into games table fails
                header("Content-Type: application/json");
                http_response_code(500);
                
                echo json_encode(["game_start" => false, "err_msg" => "Failed to insert into games table."]);
            }
            
            $stmt->close();

        } else { //Not a POST request
            header("Content-Type: application/json");
            http_response_code(405);
            
            echo json_encode(["game_start" => false, "err_msg" => "This is not a post request."]);
        }
    } else {            //Users are not logged in.
        header("Content-Type: application/json");
        http_response_code(401);
        
        echo json_encode(["game_start" => false, "err_msg" => "User is not logged in."]);
    }

    


?>