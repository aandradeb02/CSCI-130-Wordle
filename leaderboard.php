<?php
    
    session_start();

    require_once "connect_db.php";
    $conn->select_db("Wordle_DB");


    if($_SERVER["REQUEST_METHOD"] == "GET") {
        
        $sql = "SELECT user_accounts.username, COUNT(games.gameID) AS games_played, COALESCE(SUM(games.score), 0) AS total_score
            FROM user_accounts 
            LEFT JOIN games ON user_accounts.userID = games.userID
            GROUP BY user_accounts.userID, user_accounts.username";
            
        if(isset($_GET["category"])) {
            $category = $_GET["category"];
        } else {
            $category = "score";
        }
        
        if(isset($_GET["order"])) {
            $order = $_GET["order"];
        } else {
            $order = "DESC";
        }
        
        $sql = $sql . " ORDER BY " . $category . " " . $order;
        
        $leaderboard = $conn->query($sql);
        
        $assoc_arr = [];
        
        while($record = $leaderboard->fetch_assoc()) { //ELEPHANT
            // Organaize each record into a JSON array.
            $assoc_arr[] = $record;
        }
        
        header("Content-Type: application/json");
        echo json_encode($assoc_arr);
        
    } else {
        header("Content-Type: application/json");
        http_response_code(405);
        echo json_encode(["err_msg" => "Did not recieve a GET request."]);
    }
    
?>