const sortingCategoryButtons = document.querySelectorAll(".sorting-category");
const sortingOrderButtons = document.querySelectorAll(".sorting-order");

// Turn seconds into hh:mm:ss, e.g. 3725 -> "01:02:05" (spec section 9)
function formatTime(totalSeconds) {
    let hours = Math.floor(totalSeconds / 3600);
    let minutes = Math.floor((totalSeconds % 3600) / 60);
    let seconds = totalSeconds % 60;
    return [hours, minutes, seconds].map(function(n) {
        return String(n).padStart(2, "0");
    }).join(":");
}

function updateLeaderboard(event) {


let sortingCategory = document.querySelector(".sorting-category:checked").value;
// "DESC" (highest first) or "ASC" (lowest first), from the Order radio buttons.
let sortingOrder = document.querySelector(".sorting-order:checked").value;

let json = [];
let leaderboardBody = document.querySelector("#leaderboard-body");

// Puts a single message row in the table (used for errors and an empty leaderboard)
function showTableMessage(text) {
    leaderboardBody.innerHTML = "";
    let row = document.createElement("tr");
    let cell = document.createElement("td");
    cell.colSpan = 5;
    cell.textContent = text;
    row.appendChild(cell);
    leaderboardBody.appendChild(row);
}

fetch("leaderboard.php?sortingCategory=" + sortingCategory + "&sortingOrder=" + sortingOrder)
    .then(function(response) {
        return response.text();
    }) .then(function(text) {
        json = JSON.parse(text);
        
        console.log(json);

        // The server sends {err_msg: ...} instead of a list when something goes wrong
        if(!Array.isArray(json)) {
            showTableMessage("Couldn't load the leaderboard: " + (json.err_msg || "server error."));
            return;
        }

        if(json.length == 0) {
            showTableMessage("No games played yet.");
            return;
        }
        
        leaderboardBody.innerHTML = "";

        for(let i = 0; i < json.length; i++) {
            let record = document.createElement("tr");
            
            let recordData = document.createElement("td");
            recordData.textContent = json[i].username;
            record.appendChild(recordData);
    
            recordData = document.createElement("td");
            recordData.textContent = json[i].total_score;
            record.appendChild(recordData);
            
            recordData = document.createElement("td");
            recordData.textContent = json[i].games_played;
            record.appendChild(recordData);
            
            recordData = document.createElement("td");
            recordData.textContent = json[i].games_completed;
            record.appendChild(recordData);
            
            recordData = document.createElement("td");
            recordData.textContent = formatTime(json[i].total_time);
            record.appendChild(recordData);
    
            leaderboardBody.appendChild(record);
        }
    }) .catch(function() {
        showTableMessage("Couldn't load the leaderboard: could not reach the server.");
    });
    
}


for(const option of sortingCategoryButtons) {
    option.addEventListener("click", updateLeaderboard);
}

for(const option of sortingOrderButtons) {
    option.addEventListener("click", updateLeaderboard);
}

updateLeaderboard();
