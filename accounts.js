const loginForm = document.querySelector("#login-form");
const registerForm = document.querySelector("#register-form");

const loginMessage = document.querySelector("#login-message");
const registerMessage = document.querySelector("#register-message");

const meLeaderboard = document.querySelector("#me-leaderboard-body");
const meLeaderboardHead = document.querySelector("#me-leaderboard-head");

function submitLoginForm(event) {
    event.preventDefault() // ELEPHANT

    const request = {
        "method": "POST",
        headers: new Headers({"Content-Type": "application/json"}),
        body: JSON.stringify({
            "username": document.querySelector("#login-username").value,
            "password": document.querySelector("#login-password").value
        })
    }
    
    fetch("login.php", request)
        .then(function(response) {
            return response.text();
        }) .then(function(text) {
            const json = JSON.parse(text);
            
            console.log(json);
            
            if(json.login_status == true) {
                updateMeLeaderboard();
                loginMessage.textContent = "Successfully logged in!"
            } else {
                loginMessage.textContent = "Failed to log in."
            }
        });
        
}

function submitRegisterForm(event) {
    event.preventDefault() // ELEPHANT

    
    const request = {
        "method": "POST",
        headers: new Headers({"Content-Type": "application/json"}),
        body: JSON.stringify({
            "username": document.querySelector("#register-username").value,
            "password": document.querySelector("#register-password").value,
            "confirm_password": document.querySelector("#register-confirm-password").value
        })
        };
    
    fetch("register.php", request)
        .then(function(response) {
            return response.text();
        }) .then(function(text) {
            const json = JSON.parse(text);
            
            console.log(json);
            if(json.registration_successful == true) {
                registerMessage.textContent = "Registration successful! New account created. Please log in.";
            } else {
                registerMessage.textContent = "Registration failed.";
            }
        });
}

function updateMeLeaderboard() {


let json = null;

// Removes the previous table header and data from the page.
meLeaderboardHead.innerHTML = "";
meLeaderboard.innerHTML = "";

fetch("me.php")
    .then(function(response) {
        return response.text();
    }) .then(function(text) {
        json = JSON.parse(text);
        
        if(json.username != null) {
            //Create me record table
            meLeaderboardHead.innerHTML = "<tr><th>Player</th><th>Score</th><th>Games Played</th><th>Games Completed</th><th>Total Time</th></tr>";

            
            let meRecord = document.createElement("tr");
            let meData = document.createElement("td");
            meData.textContent = json.username;
            meRecord.appendChild(meData);
        
            meData = document.createElement("td");
            meData.textContent = json.total_score;
            meRecord.appendChild(meData);
            
            meData = document.createElement("td");
            meData.textContent = json.games_played;
            meRecord.appendChild(meData);
            
            meData = document.createElement("td");
            meData.textContent = json.games_completed;
            meRecord.appendChild(meData);
            
            meData = document.createElement("td");
            meData.textContent = json.total_time;
            meRecord.appendChild(meData);
            
            meLeaderboard.appendChild(meRecord);
        }
    });

}










loginForm.addEventListener("submit", submitLoginForm);
registerForm.addEventListener("submit", submitRegisterForm);

//Show user's statistics if they're logged in when the page loads.
updateMeLeaderboard();
