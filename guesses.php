?php

    /* The dataset for additional allowed guesses used in this project:
        https://github.com/Kinkelin/WordleCompetition/blob/main/data/official/official_allowed_guesses.txt  
    */

    $words = [];

    $lines = file("guesses.txt");
    foreach($lines as $line) {
        $words[] = trim($line);
    }

    header("Content-Type: application/json");
    echo json_encode($words);

?>
