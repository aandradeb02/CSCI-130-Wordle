const loginForm = document.querySelector("#login-form");
const registerForm = document.querySelector("#register-form");

const loginMessage = document.querySelector("#login-message");
const registerMessage = document.querySelector("#register-message");

const meLeaderboard = document.querySelector("#me-leaderboard-body");
const meLeaderboardHead = document.querySelector("#me-leaderboard-head");

const loginButton = document.querySelector("#login-button");
const logoutButton = document.querySelector("#logout-button");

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

// Logged in: hide the Login button, show the Log Out button.
function showLoggedIn() {
    loginButton.hidden = true;
    loginButton.disabled = true;    // so pressing Enter in the form does not log in again
    logoutButton.hidden = false;
}

// Logged out: show the Login button, hide the Log Out button.
function showLoggedOut() {
    loginButton.hidden = false;
    loginButton.disabled = false;
    logoutButton.hidden = true;
}

// Called when the Log Out button is clicked.
function logout() {
    logoutButton.disabled = true;   // prevent double clicks while waiting

    fetch("logout.php", { method: "POST" })
        .then(function(response) {
            return response.json();
        })
        .then(function(json) {
            // Either way the user is now logged out (401 = session had already expired)
            showLoggedOut();

            // Remove the stats table
            meLeaderboardHead.innerHTML = "";
            meLeaderboard.innerHTML = "";

            loginMessage.textContent = "You have been logged out.";

            // LATER: send the user to the home page instead
            // window.location.href = "home.html";
        })
        .catch(function() {
            loginMessage.textContent = "Could not reach the server. Please try again.";
        })
        .finally(function() {
            logoutButton.disabled = false;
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
            showLoggedIn();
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
        } else {
            showLoggedOut();
        }
    });

}










loginForm.addEventListener("submit", submitLoginForm);
registerForm.addEventListener("submit", submitRegisterForm);
logoutButton.addEventListener("click", logout);

//Show user's statistics if they're logged in when the page loads.
updateMeLeaderboard();
