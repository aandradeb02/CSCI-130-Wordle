# Wordle Project
## Team members: 
* Alexander Andrade
* Kevin Tigson

This is the project code for the Wordle project in CSCI-130. The following technologies were used to process and create each webpage as well as communicate from client to server:
* HTML
* CSS
* JavaScript
* AJAX
* PHP
* JSON
* mySQL

## Prerequisites
* XAMPP with APACHE and MySQL
* Internet Browser
* Text Editor


## Installation
* Download the Wordle folder

## Environment Variables
This project does not use environment variables please modify the connect_db.php file to connect to mysql database.

## Database Setup
1. Start Apache and mySQL in the XAMPP control panel.
2. Place the wordle folder into htdocs
3. Open `connect_db.php` in a text editor.
4. Change the values of $username and $password to your mySQL admin credentials
5. Initialize the database and tables with the php code: Type `localhost/wordle/init_db.php` into your browser's address bar.
6. Type `localhost/wordle/home.html` into your browser's address bar.

### Please modify the $username and $password values in connect_db.php with your own mySQL login credentials.

## Database
Wordle_DB holds two different tables:
### user_accounts: Holds the login information for the user accounts of the registered players.
columns:
* userID - Auto-Incremented, Primary key, used for identifing a user
* username - Player Defined gamertag
* password_hash - Password is hashed for security reasons
* created_at - Time and Date of registration

### games: Holds the game statistics for games played by logged-in players.
Columns:
* userID - Foreign Key, Identifies the player
* gameID - Auto-Incremented, Primary key, identifies the game
* started_at - Date and time of game start
* completed_at - Date and time of game end
* status - Identifies game state: won, lost, in_progress, abandoned
* attempts_used - Number of guesses submitted by the player for the game. Determines score
* score - Score recieved for a completed game. Determined by number of guesses.
* duration_seconds: Time taken by the user.

## API
* GET guesses.php
    - Obtain the list of allowed guesses. Contains a list of more words than the words.php file.
    - PUBLIC: Accessible to everyone.
    - GET request: No parameters
    - JSON response: array of guesses.
* GET words.php
    - Grab the word list of target words.
    - PUBLIC: Accessible to everyone.
    - GET request: No parameters
    - JSON response: array of target words
* POST register.php
    - Register user to the database after validating their inputs. Hash the password before inserting into database.
    - PUBLIC: Accessible to everyone.
    - JSON request: username, password, confirm_password.
    - JSON response: registration successful, registration_falied_message, registration_successful, username_err, password_err, confirm_password_err, error_msg
* POST login.php
    - Authenticate the login credentials to login user. Creates a session variable containing the userID.
    - PUBLIC: Accessible to everyone
    - JSON request: username, password
    - JSON response: login_status, username_err, password_err, login_err, error_msg
* POST logout.php
    - Remove all session variables to log the user out.
    - PRIVAATE: Requires users to be logged in.
    - POST request: No data
    - JSON response: logged_out
    - JSON Error response.
* GET me.php
    - Get logged-in player's lifetime statistics.
    - PRIVATE: Requires users to be logged in.
    - SESSION variable: checking userID to pull records
    - JSON response: username, games_played, total_score, games_won, games_completed, total_time.
    - JSON error response: logged_in, err_msg
* POST new_game.php
    - Create a new game and set all in-progress games of the logged-in player to abandoned.
    - PRIVATE: Requires users to be logged in.
    - POST request: No data.
    - JSON response: gameID.
    - JSON error response: game_start, err_msg
* POST end_game.php
    - Update games mySQL table with the stats of a completed game and calculate the score based on number of attempts
    - PRIVATE: Requires users to be logged in.
    - JSON request: gameID, status, attempts_used, duration_seconds
    - JSON response: err_msg, game_updated
* GET leaderboard.php
    - Obtain statistics for all players and sort according to specified category and order. 
    - PUBLIC: Accessible to everyone.
    - GET request: sortingCategory, sortingOrder
    - JSON response: List of usernames, games_played, total_score, total_time, games_completed, games_won.
 
## Testing Plan
Screenshots showing experiments and testing are in the testImages folder.

## Datasets:
* words.txt: List of target words that may be selected as a solution to the game.
* guesses.txt: List of possible words the player can guess. 

## Citations:
Used the target word list from: `https://github.com/Kinkelin/WordleCompetition/blob/main/data/official/shuffled_real_wordles.txt`
Used the guesses word list from: `https://github.com/Kinkelin/WordleCompetition/blob/main/data/official/official_allowed_guesses`

