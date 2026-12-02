
<?php

session_start();

require_once "connect_db.php";
$conn->select_db("Wordle_DB");

if(isset($_SESSION["userID"])) {
    $sql = "SELECT username FROM user_accounts WHERE userID = ? LIMIT 1";
    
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