<?php
    
    session_start();

    require_once "connect_db.php";
    $conn->select_db("Wordle_DB");


    if($_SERVER["REQUEST_METHOD"] == "GET") {
        
        // ELEPHANT
        $sql = "SELECT user_accounts.username, COUNT(games.gameID) AS games_played, 
                COALESCE(SUM(games.score), 0) AS total_score,
                COALESCE(SUM(status = 'won'), 0) AS games_won,
                COALESCE(SUM(games.status IN ('lost', 'won')), 0) AS games_completed, 
                COALESCE(SUM(duration_seconds), 0) AS total_time
            FROM user_accounts 
            LEFT JOIN games ON user_accounts.userID = games.userID
            GROUP BY user_accounts.userID, user_accounts.username";
            
        // If the sorting category is a valid option: select it, otherwise sort by total_score
            $sortingCategory = "total_score";

        if(isset($_GET["sortingCategory"])) {       // ELEPHANT make if one condition?
            if($_GET["sortingCategory"] == "games_played") {
                $sortingCategory = $_GET["sortingCategory"];
            } else if ($_GET["sortingCategory"] == 'username')  {
                $sortingCategory = $_GET["sortingCategory"];
            } else if ($_GET["sortingCategory"] == "games_won") {
                $sortingCategory = $_GET["sortingCategory"];
            } else if($_GET["sortingCategory"] == "games_completed") {
                $sortingCategory = $_GET["sortingCategory"];
            } else if($_GET["sortingCategory"] == "total_time") {
                $sortingCategory = $_GET["sortingCategory"];
            } else if ($_GET["sortingCategory"] == "total_score") {
                //Already set
            } else {
                header("Content-Type: application/json");
                http_response_code(400);
                echo json_encode(["err_msg" => "Invalid sorting category."]);
                exit;
            } 
        }
        
        // If the sorting order is ascending: select it, otherwise sort by descending.
        $sortingOrder = "DESC";
        if(isset($_GET["sortingOrder"])) {
            if($_GET["sortingOrder"] == "ASC") {
                $sortingOrder = $_GET["sortingOrder"];
            }
            else if($_GET["sortingOrder"] == "DESC") {
                // Default order
            } else {
                header("Content-Type: application/json");
                http_response_code(400);
                echo json_encode(["err_msg" => "Invalid sorting order."]);
                exit;
            } 
        }
        
        $sql = $sql . " ORDER BY " . $sortingCategory . " " . $sortingOrder;
        
        $leaderboard = $conn->query($sql);
        
        $assoc_arr = [];
        
        //ELEPHANT
        while($record = $leaderboard->fetch_assoc()) { 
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
