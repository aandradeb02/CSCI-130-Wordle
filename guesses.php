<?php

    /* The dataset for additional allowed guesses used in this project:
        https://github.com/Kinkelin/WordleCompetition/blob/main/data/official/official_allowed_guesses.txt  
    */

    header("Content-Type: application/json");

    // Read the file. @ hides PHP's warning so the response stays valid JSON.
    $lines = @file("guesses.txt");
    if($lines === false) {
        http_response_code(500);
        echo json_encode(["err_msg" => "Guess list file not found."]);
        exit;
    }

    // Make every word lowercase and only keep words that are exactly 5 letters (a-z)
    $words = [];
    foreach($lines as $line) {
        $word = strtolower(trim($line));
        if(preg_match('/^[a-z]{5}$/', $word)) {
            $words[] = $word;
        }
    }

    // Remove duplicates (array_values renumbers the list so it stays a JSON array)
    $words = array_values(array_unique($words));

    if(count($words) == 0) {
        http_response_code(500);
        echo json_encode(["err_msg" => "Guess list is empty."]);
        exit;
    }

    echo json_encode($words);

?>
