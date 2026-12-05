// The Google Map object (set once the API finishes loading)
let map;

// Quiz locations: each has a name and the rectangle that counts as "correct"
const locations = [
    { name: "Bookstein Hall", bounds: { north: 34.242439, south: 34.241490, west: -118.531159, east: -118.530086 } },
    { name: "Bayramian Hall", bounds: { north: 34.240727, south: 34.239911, west: -118.531513, east: -118.530193 } },
    { name: "the University Library", bounds: { north: 34.240417, south: 34.239441, west: -118.530043, east: -118.528627 } },
    { name: "the University Student Union", bounds: { north: 34.240408, south: 34.239805, west: -118.527251, east: -118.526811 } },
    { name: "Jacaranda Hall", bounds: { north: 34.242084, south: 34.241029, west: -118.529418, east: -118.527809 } }
];

let currentQuestion = 0; // index of the location being asked
let correctCount = 0; // how many the player got right

const questionList = document.getElementById("question-list");
const finalScore = document.getElementById("final-score");
const timerDisplay = document.getElementById("timer");
const playAgainButton = document.getElementById("play-again");

let drawnAreas = []; // the rectangles on the map, so Play Again can remove them
let startTime; // when the current game started
let timerInterval; // ID of the running timer, so we can stop it

// Google Maps calls this function automatically when the API is ready
function initMap() {
    map = new google.maps.Map(document.getElementById("map"), {
        center: { lat: 34.2400, lng: -118.5290 },   // middle of CSUN
        zoom: 17,

        // Turn off all panning and zooming (project requirement)
        gestureHandling: "none",
        zoomControl: false,
        disableDoubleClickZoom: true, // double-click is our quiz action, not zoom
        keyboardShortcuts: false,
        disableDefaultUI: true, // hides the other buttons (map type, street view, etc.)

        // Hide all labels so building names don't give away the answers
        styles: [
            { elementType: "labels", stylers: [{ visibility: "off" }] }
        ]
    });

    // Every double-click on the map is an answer
    map.addListener("dblclick", checkAnswer);

    playAgainButton.addEventListener("click", playAgain);
    startTimer();
    askQuestion();
}

// Add the current question to the list on the left
function askQuestion() {
    let item = document.createElement("li");
    item.className = "question";
    item.textContent = "Where is " + locations[currentQuestion].name + "?";
    questionList.appendChild(item);
}

// Check the double-click against the current location's rectangle
function checkAnswer(event) {
    // Ignore double-clicks after the quiz is over
    if (currentQuestion >= locations.length) {
        return;
    }

    let location = locations[currentQuestion];
    let correctArea = new google.maps.LatLngBounds(
        { lat: location.bounds.south, lng: location.bounds.west },   // southwest corner
        { lat: location.bounds.north, lng: location.bounds.east }    // northeast corner
    );
    let isCorrect = correctArea.contains(event.latLng);

    if (isCorrect) {
        correctCount++;
        drawArea(location.bounds, "#2e7d32");    // green
    } else {
        drawArea(location.bounds, "#d32f2f");    // red
    }
    showResult(isCorrect);

    // Move on to the next question, or end the quiz
    currentQuestion++;
    if (currentQuestion < locations.length) {
        askQuestion();
    } else {
        showFinalScore();
    }
}

// Draw the correct location's area on the map in the given color
function drawArea(bounds, color) {
    let area = new google.maps.Rectangle({
        map: map,
        bounds: bounds,
        strokeColor: color,
        strokeWeight: 2,
        fillColor: color,
        fillOpacity: 0.35,
        clickable: false // so later double-clicks on top of it still reach the map
    });
    drawnAreas.push(area);
}

// Add "correct" or "wrong" under the question
function showResult(isCorrect) {
    let item = document.createElement("li");
    if (isCorrect) {
        item.className = "correct";
        item.textContent = "Your answer is correct!!";
    } else {
        item.className = "incorrect";
        item.textContent = "Sorry, wrong location.";
    }
    questionList.appendChild(item);
}

// Show the total after the last question
function showFinalScore() {
    stopTimer();
    let incorrectCount = locations.length - correctCount;
    finalScore.textContent = correctCount + " Correct, " + incorrectCount + " Incorrect";
    playAgainButton.classList.remove("hidden");
}

// Add a leading zero to numbers 9 or below (same helper as Project 3)
function leadingZero(number) {
    if (number <= 9) {
        number = "0" + number;
    }
    return number;
}

// Turn milliseconds into MM:SS.hh
function formatTime(ms) {
    let totalHundredths = Math.floor(ms / 10);
    let minutes = Math.floor(totalHundredths / 6000);
    let seconds = Math.floor(totalHundredths / 100) % 60;
    let hundredths = totalHundredths % 100;
    return leadingZero(minutes) + ":" + leadingZero(seconds) + "." + leadingZero(hundredths);
}

// Start the game timer and update the display every hundredth of a second
function startTimer() {
    startTime = Date.now();
    timerInterval = setInterval(function () {
        timerDisplay.textContent = "Time: " + formatTime(Date.now() - startTime);
    }, 10);
}

// Stop the timer and show the exact final time
function stopTimer() {
    clearInterval(timerInterval);
    timerDisplay.textContent = "Time: " + formatTime(Date.now() - startTime);
}

// Clear the board and start a new game
function playAgain() {
    // Remove every rectangle from the map
    drawnAreas.forEach(function (area) {
        area.setMap(null);
    });
    drawnAreas = [];

    // Reset the game state and the page
    currentQuestion = 0;
    correctCount = 0;
    questionList.innerHTML = "";
    finalScore.textContent = "";
    playAgainButton.classList.add("hidden");

    startTimer();
    askQuestion();
}
