<?php

    /*
        Pulls user statistics from the database. Users determine the sorting category and order.
        Return leaderboard in JSON format.

    */
    
    session_start();

    require_once "connect_db.php";
    $conn->select_db("Wordle_DB");

    //Ensure that the request method is a GET.
    if($_SERVER["REQUEST_METHOD"] == "GET") {
        
        // Grab the lifetime stats of each player
        // COALESCE: Display 0 if the field is null.
        // LEFT JOIN: Combine tables and include all records from the user_accounts table (People who haven't played a game)
        $sql = "SELECT user_accounts.username, COUNT(games.gameID) AS games_played, 
                COALESCE(SUM(games.score), 0) AS total_score,
                COALESCE(SUM(status = 'won'), 0) AS games_won,
                COALESCE(SUM(games.status IN ('lost', 'won')), 0) AS games_completed, 
                COALESCE(SUM(duration_seconds), 0) AS total_time
            FROM user_accounts 
            LEFT JOIN games ON user_accounts.userID = games.userID
            GROUP BY user_accounts.userID, user_accounts.username";
            
        // Validate sorting category is a valid option.
        // Default to "total_score" if none are selected and throw an error if an invalid sorting category
        $sortingCategory = "total_score";

        if(isset($_GET["sortingCategory"])) { 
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
        
        // Validate sorting order is a valid option.
        // Default to "DESC" if none are selected and throw an error if an invalid order is selected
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
        
        // Append ORDER BY Sorting category and sorting order to the SELECT SQL statement
        // Tie-breakers (spec section 9): more completed games, then less total time, then username A to Z
        $sql = $sql . " ORDER BY " . $sortingCategory . " " . $sortingOrder
            . ", games_completed DESC, total_time ASC, username ASC";
        
        $leaderboard = $conn->query($sql);
        
        $assoc_arr = [];
        
        // Grab each subsequent recory in the query and put them into an array.
        while($record = $leaderboard->fetch_assoc()) { 
            // Store each record in a array consisting of associative arrays before encoding in json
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
