<?php

    /* The dataset used for target words in this project:
        https://github.com/Kinkelin/WordleCompetition/blob/main/data/official/shuffled_real_wordles.txt
    */
    
    $words = [];

    $lines = file("words.txt");
    foreach($lines as $line) {
        $words[] = trim($line);
    }
    
    header("Content-Type: application/json");
    echo json_encode($words);

?>
