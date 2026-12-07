<?php

    /*
        Obtain username and career personal stats of logged in player and return in JSON.
    */

    session_start();

    require_once "connect_db.php";
    $conn->select_db("Wordle_DB");

    header("Content-Type: application/json");

    // Ensure that the method is GET and respond with error otherwise.
    if($_SERVER["REQUEST_METHOD"] != "GET") {
        http_response_code(405);
        echo json_encode(["logged_in" => false, "err_msg" => "Request must be a GET request."]);
        $conn->close();
        exit;
    }

    //Check if user is logged in.
    if(!isset($_SESSION["userID"])) {
        http_response_code(401);
        echo json_encode(["logged_in" => false, "err_msg" => "User is not logged in."]);
        $conn->close();
        exit;
    }

    //Retrieve the lifetime stats of the logged-in player.
    // COALESCE: Replace Null values with zero
    // LEFT JOIN: Include players who have not played any games.
    // WHERE Restrict the results to the authenticated user's ID.
    $sql = "SELECT user_accounts.userID, user_accounts.username,
                COUNT(games.gameID) AS games_played,
                COALESCE(SUM(games.score), 0) AS total_score,
                COALESCE(SUM(games.status = 'won'), 0) AS games_won,
                COALESCE(SUM(games.status IN ('won', 'lost')), 0) AS games_completed,
                COALESCE(SUM(games.duration_seconds), 0) AS total_time
            FROM user_accounts
            LEFT JOIN games ON user_accounts.userID = games.userID
            WHERE user_accounts.userID = ?
            GROUP BY user_accounts.userID, user_accounts.username";

    $stmt = $conn->prepare($sql);
    if(!$stmt) {
        http_response_code(500);
        echo json_encode(["logged_in" => false, "err_msg" => "Database error."]);
        $conn->close();
        exit;
    }

    $userID_param = $_SESSION["userID"];
    $stmt->bind_param("i", $userID_param);

    if(!$stmt->execute()) {
        http_response_code(500);
        echo json_encode(["logged_in" => true, "err_msg" => "Failed to load statistics."]);
        $stmt->close();
        $conn->close();
        exit;
    }

    // store query result to obtain the amount of returned entries.
    $stmt->store_result();

    // If the specified user does not exist in the database, destroy the current session.
    if($stmt->num_rows != 1) {
        $_SESSION = [];
        session_destroy();
        http_response_code(401);                        //Lacks authentication credentials
        echo json_encode(["logged_in" => false, "err_msg" => "Account not found."]);
        $stmt->close();
        $conn->close();
        exit;
    }

    // bind all of the returned SQL columns to variables
    $stmt->bind_result($userID, $username, $games_played, $total_score,
                       $games_won, $games_completed, $total_time);

    // grab the record and update the binded variables
    $stmt->fetch();

    // Need to cast values to int to calculate overall value for each column.
    echo json_encode([
        "username" => $username,
        "games_played" => (int)$games_played,
        "total_score" => (int)$total_score,
        "games_won" => (int)$games_won,
        "games_completed" => (int)$games_completed,
        "total_time" => (int)$total_time
    ]);

    $stmt->close();
    $conn->close();

?>
