const sortingCategoryButtons = document.querySelectorAll(".sorting-category");
const sortingOrderButton = document.querySelector("#sorting-order");

function updateLeaderboard(event) {


let sortingCategory = document.querySelector(".sorting-category:checked").value;
let sortingOrder;
    if(document.querySelector("#sorting-order").checked) {
        sortingOrder = "DESC"
    } else {
        sortingOrder = "ASC";
    }

let json = [];

fetch("leaderboard.php?sortingCategory=" + sortingCategory + "&sortingOrder=" + sortingOrder)
    .then(function(response) {
        return response.text();
    }) .then(function(text) {
        json = JSON.parse(text);
        
        console.log(json);
        
        let leaderboardBody = document.querySelector("#leaderboard-body");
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
            recordData.textContent = json[i].total_time;
            record.appendChild(recordData);
    
            leaderboardBody.appendChild(record);
        }
    });
    
}


for(const option of sortingCategoryButtons) {
    option.addEventListener("click", updateLeaderboard);
}

sortingOrderButton.addEventListener("click", updateLeaderboard);

updateLeaderboard();
