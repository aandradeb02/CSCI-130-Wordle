

let json = [];

fetch("leaderboard.php")
    .then(function(response) {
        return response.text();
    }) .then(function(text) {
        json = JSON.parse(text);
        
        console.log(json);
        
        let leaderboardBody = document.querySelector("#leaderboard-body");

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
    
