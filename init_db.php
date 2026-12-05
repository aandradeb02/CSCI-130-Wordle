<?php

    /* This php file creates a mysql database.
        The database called Wordle_DB is created and 2 tables are established:
            1. user_accounts
            2. games
    */
    
    require_once "connect_db.php";
    
    //Check/Create database
    $sql = "CREATE DATABASE IF NOT EXISTS Wordle_DB"; //ELEPHANT CHECK IF NOT EXISTS 
    if($conn->query($sql)) {
        echo "Created database.";
    } else {
        echo "Failed to create database. #" . $conn->errno . ". " . $conn->error;
    }
    
    //Now that the database has been established, this selects it.
    $conn->select_db("Wordle_DB");
    
    
    //Creation of user_accounts:
    $sql = "CREATE TABLE IF NOT EXISTS user_accounts(
                userID INT AUTO_INCREMENT PRIMARY KEY,
                username VARCHAR(30) NOT NULL UNIQUE,
                password_hash VARCHAR(255) NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )";

    if($conn->query($sql)) {
        echo "Created user accounts table.";
    } else {
        echo "Failed to create user accounts table. #" . $conn->errno;
    }
    
    //Creation of games table for each game.
    $sql = "CREATE TABLE IF NOT EXISTS games(
                userID INT NOT NULL,
                FOREIGN KEY (userID) REFERENCES user_accounts(userID),
                gameID INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
                started_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
                completed_at TIMESTAMP NULL DEFAULT NULL,
                status VARCHAR(20) NOT NULL DEFAULT 'in_progress' CHECK(status IN('in_progress', 'won', 'lost', 'abandoned')),
                attempts_used INT DEFAULT NULL CHECK(attempts_used >= 0 AND attempts_used <= 6),
                score INT NOT NULL DEFAULT 0 CHECK(score >= 0),
                duration_seconds INT DEFAULT NULL CHECK(duration_seconds >= 0)
            )";
            
    if($conn->query($sql)) {
        echo "Created games table.";
    } else {
        echo "Failed to create games table. #" . $conn->errno;
    }

    $conn->close();
?>