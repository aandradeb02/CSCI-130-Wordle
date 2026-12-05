<?php

    /* The dataset used in this project:
        https://github.com/tabatkins/wordle-list/blob/main/words
    */
    
    $words = [];

    $lines = file("words.txt");
    foreach($lines as $line) {
        $words[] = trim($line);
    }
    
    header("Content-Type: application/json");
    echo json_encode($words);

?>