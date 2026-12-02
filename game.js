// Game logic by Kevin Tigson.
// Moved out of play.html into its own file, plus: physical keyboard support
// and a lose message.
 
//Declarations:
let keys = document.querySelectorAll(".key");
let backspace = document.querySelector(".backspace");
let enter = document.querySelector(".enter");

let welcomeMessage = document.querySelector("#welcome-message");
let message = document.querySelector("#message");
 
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

fetch("me.php")
    .then(function(response) {
        return response.text();
    }) .then(function(text) {
        const json = JSON.parse(text);
        username = json.username;
        if(username != null) {
            welcomeMessage.textContent = "Hello, " + username + "!";
        } else {
            welcomeMessage.textContent = "Hello, Guest!";
        }
    });

// Create new entry in games database for current game if user is logged in.
const request = {
    method: "POST",
    headers: new Headers({
        "Content-Type": "application/json"
    }),
    body: JSON.stringify({
        
    })
};

fetch("new_game.php", request)
    .then(function(response) {
        return response.text();
    }) .then(function(text) {
    
                console.log(text);

        const json = JSON.parse(text);
                   
        if(json.gameID != null) {
            console.log("Game started #" + json.gameID);
            gameID = json.gameID;
        } else {
            console.log("Currently playing a game as a guest. User results will not be saved to the server.")
            message.textContent = "Currently playing a game as a guest. Performance will not be recorded on the server.";
        }  
        startFlag = true;
    }) .catch(function(err) {
        message.textContent = "Starting a game without saving user results.";
        startFlag = true;
    });
    


// Get word list from words.php
fetch("words.php")
    .then(function(response) {
        return response.text();
    }) .then(function(text) {
        const json = JSON.parse(text);
        let wordNumber = Math.floor(Math.random() * json.length);
        targetWord = json[wordNumber].toUpperCase();
        
        console.log("The target word is: " + targetWord);
        
        countOccurances();
    });
    


 
//Win Screen function. Called by checkWord if winFlag is true.
function gameComplete() {
    message.textContent = "You win!";
    
    const request = {
        method:  "POST",
        headers: new Headers({
            "Content-Type": "application/json"
        }),
        body: JSON.stringify({
            status: "won",
            attempts_used: attemptNumber,
            gameID: gameID
        })
    }
    
    if(gameID != null) {
        fetch("end_game.php", request) 
            .then(function(response) {
                return response.text();
            }) .then(function(text) {
                const json = JSON.parse(text);
                console.log(json);
            });
    }
}
 
//Lose Screen function. Called by checkWord after the sixth wrong guess.
function gameLost() {
    message.textContent = "Out of guesses. The word was " + targetWord + ".";
    
    const request = {
        method: "POST",
        headers: new Headers({
            "Content-Type": "application/json"
        }),
        body: JSON.stringify({
            status: "lost",
            attempts_used: attemptNumber,
            gameID: gameID
        })
    }
    
    if(gameID != null) {
        fetch("end_game.php", request)
            .then(function(response) {
                return response.text();
            }) .then(function(text) {
                const json = JSON.parse(text);
                console.log(json);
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
 
//When Enter is pressed, check the user's inputted word for correctness. Set Win/Lose condition. Increment attemptNumber.
function checkWord() {

    if (startFlag == false) {
        message.textContent = "Game is still uploading user data to the server."
        return;
    }

    if (targetWord == null) {
        message.textContent = "Still searching for target word.";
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
    currentRow = currentRow.nextElementSibling;
    currentWord = [];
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
    

    if (currentWord.length < 5 && !winFlag && attemptNumber <= 6) {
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
 
