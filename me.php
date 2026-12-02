
<?php

session_start();

require_once "connect_db.php";
$conn->select_db("Wordle_DB");

if(isset($_SESSION["userID"])) {
    $sql = "SELECT user_accounts.username,
                COUNT(games.gameID) AS games_played,
                COALESCE(SUM(games.score), 0) AS total_score,
                COALESCE(SUM(games.status = 'won'), 0) AS games_won,
                COALESCE(SUM(games.status IN ('lost', 'won')), 0) AS games_completed,
                COALESCE(SUM(games.duration_seconds), 0) AS total_time
        FROM user_accounts 
        LEFT JOIN games ON user_accounts.userID = games.userID
        WHERE user_accounts.userID = ?
        GROUP BY user_accounts.userID";
    
    $stmt = $conn->prepare($sql);
    $stmt->bind_param("i", $userID_parameter);
    
    $userID_parameter = $_SESSION["userID"];
    
    $stmt->execute();
    
    $record = $stmt->get_result();
    $user = $record->fetch_assoc();
    
    header("Content-Type: application/json");
    
    $stmt->close();
    
    if($user == null) {
        http_response_code(404);
        echo json_encode(["err_msg" => "Could not find user."]);
        exit;
    } else {
        echo json_encode($user);
    }

} else {
    header("Content-Type: application/json");
    http_response_code(401);
    echo json_encode(["err_msg" => "User is not logged in."]);
    exit;
}

?>
