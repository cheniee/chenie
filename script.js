// LOGIN SYSTEM
function login() {
    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value;

    if (username === "" || password === "") {
        document.getElementById("loginMessage").textContent =
            "Please enter your username and password!";
        return;
    }

    document.getElementById("loginPage").classList.add("hidden");
    document.getElementById("mainPage").classList.remove("hidden");

    document.getElementById("loginMessage").textContent = "";
}

function logout() {
    clearGame();
    document.getElementById("mainPage").classList.add("hidden");
    document.getElementById("loginPage").classList.remove("hidden");
    document.getElementById("username").value = "";
    document.getElementById("password").value = "";
}

function scrollToGames() {
    document.getElementById("games").scrollIntoView({
        behavior: "smooth"
    });
}

// GAME VARIABLES
const playground = document.getElementById("playground");
const player = document.getElementById("player");
const gameMessage = document.getElementById("gameMessage");

let score = 0;
let time = 30;
let playerPosition = 50;
let stars = [];
let playing = false;
let spawnInterval;
let timerInterval;
let animationFrame;

let best = Number(localStorage.getItem("neonBest")) || 0;
document.getElementById("best").textContent = best;

// OPEN GAME
function startGame() {
    document.getElementById("gameArea").classList.remove("hidden");

    document.getElementById("gameArea").scrollIntoView({
        behavior: "smooth"
    });

    restartGame();
}

// CLEAR GAME
function clearGame() {
    playing = false;

    clearInterval(spawnInterval);
    clearInterval(timerInterval);
    cancelAnimationFrame(animationFrame);

    stars.forEach(star => star.element.remove());
    stars = [];
}

// BEGIN GAME
function beginGame() {
    if (playing) return;

    if (time <= 0) {
        restartGame();
    }

    playing = true;
    gameMessage.textContent = "";

    spawnInterval = setInterval(createStar, 650);

    timerInterval = setInterval(() => {
        time--;
        document.getElementById("timer").textContent = time;

        if (time <= 0) {
            endGame();
        }
    }, 1000);

    animate();
}

// CREATE FALLING STARS
function createStar() {
    if (!playing) return;

    const star = document.createElement("div");

    star.className = "star";
    star.textContent = Math.random() > 0.5 ? "⭐" : "✨";

    const x = Math.random() * (playground.clientWidth - 35);

    star.style.left = x + "px";
    star.style.top = "-35px";

    playground.appendChild(star);

    stars.push({
        element: star,
        x: x,
        y: -35,
        speed: 2 + Math.random() * 2
    });
}

// GAME ANIMATION
function animate() {
    if (!playing) return;

    const playerLeft = player.offsetLeft;
    const playerRight = playerLeft + player.offsetWidth;
    const playerTop = player.offsetTop;

    stars.forEach((star, index) => {
        star.y += star.speed;

        star.element.style.top = star.y + "px";

        const starLeft = star.x;
        const starRight = star.x + 25;
        const starBottom = star.y + 25;

        // CATCH STAR
        if (
            starBottom >= playerTop &&
            star.y <= playerTop + player.offsetHeight &&
            starRight > playerLeft &&
            starLeft < playerRight
        ) {
            score += 10;

            document.getElementById("score").textContent = score;

            star.element.remove();
            stars.splice(index, 1);

            if (score > best) {
                best = score;
                localStorage.setItem("neonBest", best);
                document.getElementById("best").textContent = best;
            }

            return;
        }

        // REMOVE MISSED STARS
        if (star.y > playground.clientHeight) {
            star.element.remove();
            stars.splice(index, 1);
        }
    });

    animationFrame = requestAnimationFrame(animate);
}

// MOVE PLAYER
function movePlayer(direction) {
    if (!playing) return;

    playerPosition += direction * 6;
    playerPosition = Math.max(0, Math.min(100, playerPosition));

    const maxLeft = playground.clientWidth - player.offsetWidth;
    player.style.left =
        Math.min(maxLeft, Math.max(0,
            playerPosition / 100 * playground.clientWidth
        )) + "px";
}

// KEYBOARD CONTROLS
document.addEventListener("keydown", function(event) {
    if (event.key === "ArrowLeft") {
        event.preventDefault();
        movePlayer(-1);
    }

    if (event.key === "ArrowRight") {
        event.preventDefault();
        movePlayer(1);
    }
});

// MOBILE BUTTONS
function holdButton(id, direction) {
    const button = document.getElementById(id);

    button.addEventListener("pointerdown", event => {
        event.preventDefault();
        movePlayer(direction);
    });

    button.addEventListener("pointermove", () => {}
}

holdButton("leftBtn", -1);
holdButton("rightBtn", 1);

// TOUCH AND DRAG
let dragging = false;

playground.addEventListener("pointerdown", event => {
    dragging = true;
    dragPlayer(event);
});

playground.addEventListener("pointermove", event => {
    if (dragging && playing) dragPlayer(event);
});

playground.addEventListener("pointerup", () => {
    dragging = false;
});

playground.addEventListener("pointercancel", () => {
    dragging = false;
});

function dragPlayer(event) {
    if (!playing) return;

    const rect = playground.getBoundingClientRect();

    const x = event.clientX - rect.left;

    const maxLeft = playground.clientWidth - player.offsetWidth;

    const newLeft = Math.max(
        0,
        Math.min(maxLeft, x - player.offsetWidth / 2)
    );

    player.style.left = newLeft + "px";
    playerPosition = newLeft / playground.clientWidth * 100;
}

// PAUSE GAME
function pauseGame() {
    if (!playing) return;

    playing = false;

    clearInterval(spawnInterval);
    clearInterval(timerInterval);
    cancelAnimationFrame(animationFrame);

    gameMessage.textContent = "⏸ GAME PAUSED";
}

// RESTART GAME
function restartGame() {
    clearGame();

    score = 0;
    time = 30;
    playerPosition = 50;

    document.getElementById("score").textContent = score;
    document.getElementById("timer").textContent = time;

    player.style.left = "calc(50% - 22px)";

    gameMessage.textContent = "READY? PRESS START!";
}

// END GAME
function endGame() {
    clearGame();

    gameMessage.textContent =
        "🏆 GAME OVER! YOUR SCORE: " + score;
}