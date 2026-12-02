<?php

    session_start();

    header("Content-Type: application/json");

    if($_SERVER["REQUEST_METHOD"] != "POST") {
        http_response_code(405);
        echo json_encode(["logged_out" => false, "err_msg" => "Logout request must be a POST request."]);
        exit;
    }
    
    if(!isset($_SESSION["user_id"])) {
        http_response_code(401);
        echo json_encode(["logged_out" => false, "err_msg" => "User is not logged in."]);
        exit;
    }
    $_SESSION = [];

    if(ini_get("session.use_cookies")) {
        $params = session_get_cookie_params();
        setcookie(session_name(), "", time() - 42000,
            $params["path"], $params["domain"],
            $params["secure"], $params["httponly"]
        );
    }

    session_destroy();

    echo json_encode(["logged_out" => true]);

?>