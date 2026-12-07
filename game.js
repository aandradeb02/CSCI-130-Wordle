// Game logic by Kevin Tigson.
// Moved out of play.html into its own file, plus: physical keyboard support
// and a lose message.
 
//Declarations:
let keys = document.querySelectorAll(".key");
let backspace = document.querySelector(".backspace");
let enter = document.querySelector(".enter");
let newGame = document.querySelector("#new-game-button");

let welcomeMessage = document.querySelector("#welcome-message");
let message = document.querySelector("#message");
let currentScore = document.querySelector("#current-score");
let timeDisplay = document.querySelector("#time-display")

let outcomeSummary = document.querySelector("#game-results")
let outcome = document.querySelector("#game-results-outcome");
let outcomeWord = document.querySelector("#game-results-word");
let outcomeScore = document.querySelector("#game-results-score");
let outcomeTime = document.querySelector("#game-results-time")

let letterCount = {};
let attemptNumber = 1;

// Array of guesses made by user
let currentWord = [];

// targetWord is later defined in a fetch request to words.php
let targetWord = null;
 
let table = document.querySelector(".tiles-rows");
let currentRow = table.firstElementChild;
 
let winFlag = false;

let gameID = null;
let startFlag = false; // Signals whether the game start fetch request to php has finished

let username = null;

let wordList = [];
let allowedGuesses = [];

//ELEPHANT Is this the only way?
let timerStart = null;
let timeElapsed = 0;
let timer = null;



let playerStats = document.querySelector("#player-stats");

// Turn seconds into hh:mm:ss, e.g. 3725 -> "01:02:05"
function formatTime(totalSeconds) {
    let hours = Math.floor(totalSeconds / 3600);
    let minutes = Math.floor((totalSeconds % 3600) / 60);
    let seconds = totalSeconds % 60;
    return [hours, minutes, seconds].map(function(n) {
        return String(n).padStart(2, "0");
    }).join(":");
}

// Get the logged-in player's name and stats from me.php and show them (spec section 8).
// Guests get a 401 with no username, so the stats stay hidden.
function loadPlayerStats() {
    fetch("me.php")
        .then(function(response) {
            return response.text();
        }) .then(function(text) {
            const json = JSON.parse(text);
            username = json.username;

            if(username == null) {
                welcomeMessage.textContent = "Hello, Guest!";
                playerStats.hidden = true;
                return;
            }

            welcomeMessage.textContent = "Hello, " + username + "!";
            document.querySelector("#stat-score").textContent = json.total_score;
            document.querySelector("#stat-played").textContent = json.games_played;
            document.querySelector("#stat-won").textContent = json.games_won;
            document.querySelector("#stat-time").textContent = formatTime(json.total_time);
            playerStats.hidden = false;
        }) .catch(function() {
            playerStats.hidden = true;      // server problem: hide instead of showing wrong numbers
        });
}

loadPlayerStats();

    //DOES THIS WoRK ELEPHANT
// Create new entry in games database for current game if user is logged in.
const request = {
    method: "POST",
    headers: new Headers({
        "Content-Type": "application/json"
    }),
    body: JSON.stringify({
        
    })
};

// Get the list of extra allowed guesses from guesses.php
fetch("guesses.php")
    .then(function(response) {
        if(!response.ok) {
            throw new Error("the server returned error " + response.status + ".");
        }
        return response.text();
    }) .then(function(text) {
        const json = JSON.parse(text);

        // Make sure we actually got a list of words back
        if(!Array.isArray(json) || json.length == 0) {
            throw new Error("the guess list is empty or in the wrong format.");
        }

        allowedGuesses = json.map(function(word) {
            return word.toUpperCase();
        })
        
        //Start timer if all server calls finish.
        beginTimer();
    }) .catch(function(err) {
        message.textContent = "Couldn't load the guess list: " + err.message + " Please refresh the page.";
    });

// Get word list from words.php
fetch("words.php")
    .then(function(response) {
        if(!response.ok) {
            throw new Error("the server returned error " + response.status + ".");
        }
        return response.text();
    }) .then(function(text) {
        const json = JSON.parse(text);

        // Make sure we actually got a list of words back
        if(!Array.isArray(json) || json.length == 0) {
            throw new Error("the word list is empty or in the wrong format.");
        }

        wordList = json.map(function(word) {
            return word.toUpperCase();
        })

        //Randomly select the targetWord.
        let wordNumber = Math.floor(Math.random() * json.length);
        targetWord = json[wordNumber].toUpperCase();
        
        console.log("The target word is: " + targetWord);
        
        countOccurances();
        
        //Start timer if all server calls finish.
        beginTimer();
    }) .catch(function(err) {
        message.textContent = "Couldn't load the word list: " + err.message + " Please refresh the page.";
    });

// Show why a finished game couldn't be saved, after the win/lose message.
function showSaveError(reason) {
    message.textContent = message.textContent + " (Your result couldn't be saved: " + reason + ")";
}

function displayResults () {
    if(winFlag) {
        outcome.textContent = "You Win!";
        outcomeScore.textContent = currentScore.textContent;

    } else {
        outcome.textContent = "You Lose.";
        outcomeScore.textContent = 0;

    }

    outcomeWord.textContent = targetWord;

    outcomeTime.textContent = timeElapsed;


    outcomeSummary.hidden = false;
}

function loadNewGame() {
    fetch("new_game.php", request)
    .then(function(response) {
        return response.text();
    }) .then(function(text) {
    
                console.log(text);

        const json = JSON.parse(text);
                   
        if(json.gameID != null) {
            console.log("Game started #" + json.gameID);
            gameID = json.gameID;
            loadPlayerStats();          // "games played" just went up
        } else {
            console.log("Currently playing a game as a guest. User results will not be saved to the server.")
            message.textContent = "Currently playing a game as a guest. Performance will not be recorded on the server.";
        }  
        startFlag = true;

        //When game begins start timer.
        beginTimer();

    }) .catch(function(err) {
        message.textContent = "Starting a game without saving user results.";
        startFlag = true;

        //When game begins start timer.
        beginTimer();
    });
}

loadNewGame();






// After pressing new game button, reset all variables and feed in a new word
function beginNewGame() {
    if(startFlag == false || wordList.length == 0 || allowedGuesses.length == 0) {
        return;
    }

    outcomeSummary.hidden = true;

    //Reset timer
    clearInterval(timer);

    // Reset all game variables
    // Array of guesses made by user
    currentWord = [];
    // targetWord is later defined in a fetch request to words.php
    targetWord = null;
    currentRow = table.firstElementChild;
 
    winFlag = false;
    gameID = null;

    timerStart = null;
    timeElapsed = 0;
    timer = null;

    attemptNumber = 1;
    letterCount = {};
    startFlag = false;

    // Reset tile color and letters to blank
    currentRow =  table.firstElementChild;
    let tiles = document.querySelectorAll(".tile");
    for(let tile of tiles) {
        tile.textContent = "";
        tile.classList.remove("correct", "incorrect", "out-of-order");
    }
    
    // Reset keyboard
    for(let key of keys) {
        key.classList.remove("inactive");
    }

    //Call php file
    loadNewGame();

    //Find new word:
    //Randomly select the targetWord.
    let wordNumber = Math.floor(Math.random() * wordList.length);
    targetWord = wordList[wordNumber].toUpperCase();

    countOccurances();

    //Reset html visuals:
    updateScore();
    timeDisplay.textContent = timeElapsed;
    message.textContent = "";
}

function beginTimer() {
    if(startFlag == true && targetWord != null && timer == null && allowedGuesses.length > 0) {
            timerStart = Date.now();

            timer = setInterval(function() {
            timeElapsed = Math.floor((Date.now() - timerStart) / 1000);
            timeDisplay.textContent = timeElapsed;

            console.log(timeElapsed);
       }, 1000);
    }
}

//Update the current score in the html file 
function updateScore() {
    switch (attemptNumber) {
        case 1:
            currentScore.textContent = 1024
            break;
        case 2:
            currentScore.textContent = 512
            break;
        case 3:
            currentScore.textContent = 256
            break;
        case 4:
            currentScore.textContent = 128
            break;
        case 5:
            currentScore.textContent = 64
            break;
        case 6:
            currentScore.textContent = 32;
            break;
        default:
            currentScore.textContent = 0;
            break;
    }

}
 
//Win Screen function. Called by checkWord if winFlag is true.
function gameComplete() {
    clearInterval(timer);

    message.textContent = "You win!";
    displayResults();
    
    const request = {
        method:  "POST",
        headers: new Headers({
            "Content-Type": "application/json"
        }),
        body: JSON.stringify({
            status: "won",
            attempts_used: attemptNumber,
            gameID: gameID,
            duration_seconds: timeElapsed
        })
    }
    
    if(gameID != null) {
        fetch("end_game.php", request) 
            .then(function(response) {
                return response.text();
            }) .then(function(text) {
                const json = JSON.parse(text);
                console.log(json);
                if(json.game_updated == true) {
                    loadPlayerStats();      // score, wins and time changed
                } else {
                    showSaveError(json.err_msg || "server error.");
                }
            }) .catch(function() {
                showSaveError("could not reach the server.");
            });
    }
}
 
//Lose Screen function. Called by checkWord after the sixth wrong guess.
function gameLost() {
    clearInterval(timer);
    message.textContent = "Out of guesses. The word was " + targetWord + ".";
    displayResults();
    
    const request = {
        method: "POST",
        headers: new Headers({
            "Content-Type": "application/json"
        }),
        body: JSON.stringify({
            status: "lost",
            attempts_used: attemptNumber,
            gameID: gameID,
            duration_seconds: timeElapsed
        })
    }
    
    if(gameID != null) {
        fetch("end_game.php", request)
            .then(function(response) {
                return response.text();
            }) .then(function(text) {
                const json = JSON.parse(text);
                console.log(json);
                if(json.game_updated == true) {
                    loadPlayerStats();      // score, wins and time changed
                } else {
                    showSaveError(json.err_msg || "server error.");
                }
            }) .catch(function() {
                showSaveError("could not reach the server.");
            });
    }
}
 
//Updates letterCount with the amount of times that each letter appears in the targetWord.
function countOccurances() {
    for (let i = 0; i < targetWord.length; i++) {
        let currentLetter = targetWord[i];
 
        if (currentLetter in letterCount) {
            letterCount[currentLetter]++;
        }
        else {
            letterCount[currentLetter] = 1;
        }
    }
}
 
// If key is incorrect, then this function greys out the key on the on-screen keyboard.
function deactivateKey(currentLetter) {
    for (let key of keys) {
        if (key.textContent == currentLetter) {
            key.classList.add("inactive");
        }
    }
}
 
//When Enter is pressed, check the user's inputted word for correctness. Two passes that check the user's input for correctness then occurances and location. Set Win/Lose condition. Increment attemptNumber.
function checkWord() {

    //If fetch have not completed yet:
    if (startFlag == false) {
        message.textContent = "Game is still uploading user data to the server."
        return;
    }

    // if fetch is not complete.
    if (targetWord == null) {
        message.textContent = "Still searching for target word.";
        return;
    }

    if (allowedGuesses.length == 0) {
        return;
    }
 
    if (winFlag) {
        return;
    }
    else if (attemptNumber > 6) {
        return;
    }
 
    let currentCell = currentRow.firstElementChild;
    let tempAvailableLetters = { ...letterCount };
 
    if (currentWord.length < 5) {
        message.textContent = "Need 5 letters.";
        return;
    }
    message.textContent = "";

    //Check currentWord against all of the words in the wordlist. If not alert user and return to prevent submitting a non-existent word.
    if(!wordList.includes(currentWord.join("")) && !allowedGuesses.includes(currentWord.join(""))) {
        message.textContent = "Word is not in the list.";

        // Ensure that the currentWord is reset if the word doesn't exist in the word list.
        currentWord = [];
        displayLetter();
        return;
    }
 
    //Correct letter Pass
    for (let i = 0; i < 5; i++) {
        if (currentWord[i] == targetWord[i]) {
            currentCell.classList.add("correct");
            tempAvailableLetters[currentWord[i]]--;
        }
 
        currentCell = currentCell.nextElementSibling;
    }
 
    currentCell = currentRow.firstElementChild;
 
    //Out-of-Order/Incorrect letter Pass
    for (let i = 0; i < 5; i++) {
 
        if (currentCell.classList.contains("correct")) {
        }
        else if (tempAvailableLetters[currentWord[i]] > 0) {
            currentCell.classList.add("out-of-order");
            tempAvailableLetters[currentWord[i]]--;
        }
        else {
            currentCell.classList.add("incorrect");
 
            if (!(currentWord[i] in letterCount)) {
                deactivateKey(currentWord[i]);
            }
        }
        currentCell = currentCell.nextElementSibling;
    }

    // Read this guess's results out loud for screen readers (live region).
    announceGuess();
 
    // COMMENT THIS!
    if (currentWord.join("") == targetWord) {
        winFlag = true;
    }
 
    if (winFlag) {
        gameComplete();
    }
    else if (attemptNumber == 6) {
        gameLost();
    }
 
    attemptNumber++;

    if(winFlag == false) {
        updateScore();      //update score after attempt number increments. 
    }

    //Move to next tile row.
    currentRow = currentRow.nextElementSibling;
    currentWord = [];
}
 
// Put the current row's results in #message, which has role="status" (a live region),
// so screen readers announce it automatically (spec 13: not color alone).
// Example: "Guess 2: C correct, R wrong spot, A not in word, N not in word, E correct."
function announceGuess() {
    let results = [];
    let currentCell = currentRow.firstElementChild;

    for (let i = 0; i < 5; i++) {
        let state = "not in word";
        if (currentCell.classList.contains("correct")) {
            state = "correct";
        } else if (currentCell.classList.contains("out-of-order")) {
            state = "wrong spot";
        }
        results.push(currentWord[i] + " " + state);
        currentCell = currentCell.nextElementSibling;
    }

    message.textContent = "Guess " + attemptNumber + ": " + results.join(", ") + ".";
}

// Give user input by displaying the pressed key inside the current cell.
function displayLetter() {
    let currentCell = currentRow.firstElementChild;
 
    for (let i = 0; i < 5; i++) {
        if (currentWord.length <= i) {
            currentCell.textContent = "";
        }
        else {
            currentCell.textContent = currentWord[i];
        }
        currentCell = currentCell.nextElementSibling;
    }
}
 
// Get key pressed and push it into the currentWord array which contains the user's guess
function insertLetter(newLetter) {
    

    if (currentWord.length < 5 && !winFlag && attemptNumber <= 6 && startFlag == true && targetWord != null && allowedGuesses.length > 0) {
        currentWord.push(newLetter);
        displayLetter();
    }
}
 
// Remove previous letter from the user's current attempt
function removeLetter() {
    if (currentWord.length > 0 && !winFlag && attemptNumber <= 6) {
        currentWord.pop();
        displayLetter();
    }
}
 
// On-screen keyboard listener function for user input. Calls insertLetter function.
function getLetter(event) {
    let key = event.currentTarget.textContent;
    insertLetter(key);
    event.currentTarget.blur();   // so a later physical Enter doesn't "click" this button again
}
 
// Physical keyboard listener. Same actions as the on-screen keyboard.
function getPhysicalKey(event) {
    if (event.key === "Enter") {
        event.preventDefault();   // stops Enter from also clicking a focused button
        checkWord();
    }
    else if (event.key === "Backspace") {
        removeLetter();
    }
    else if (/^[a-zA-Z]$/.test(event.key)) {
        insertLetter(event.key.toUpperCase());
    }
}
 
for (const key of keys) {
    key.addEventListener("click", getLetter);
}
backspace.addEventListener("click", function () { removeLetter(); backspace.blur(); });
enter.addEventListener("click", function () { checkWord(); enter.blur(); });
document.addEventListener("keydown", getPhysicalKey);
newGame.addEventListener("click", beginNewGame)
