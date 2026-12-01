const loginForm = document.querySelector("#login-form");
const registerForm = document.querySelector("#register-form");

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
        });
}

loginForm.addEventListener("submit", submitLoginForm);
registerForm.addEventListener("submit", submitRegisterForm);

