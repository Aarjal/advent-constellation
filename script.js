import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js";

import { getDatabase, ref, set, onChildAdded } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-database.js";

import { getAuth, signInAnonymously } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyBIqV6noZQHLdxg4PNLWLQ3K4-RnldWc1w",
  authDomain: "advent-constellation.firebaseapp.com",
  projectId: "advent-constellation",
  storageBucket: "advent-constellation.firebasestorage.app",
  messagingSenderId: "355744960956",
  appId: "1:355744960956:web:a2179b486541cef1ec9bb9",
  databaseURL: "https://advent-constellation-default-rtdb.asia-southeast1.firebasedatabase.app/",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getDatabase(app);
const auth = getAuth(app);

const result = await signInAnonymously(auth);
const user = result.user;
const sky = document.getElementById("sky-container");
const nameInput = document.getElementById("name");
const messageInput = document.getElementById("message-input");
const addStar = document.getElementById("add-star");
const panel = document.getElementById("message-panel");
const counter = document.getElementById("star-count");

const starName = document.getElementById("star-name");
const starMessage = document.getElementById("star-message");
const closePanel = document.getElementById("close-panel");
const canvas = document.getElementById("connections");
const ctx = canvas.getContext("2d");

let points = [];

let starCount = 0;

function showStar(star) {
    const dot = document.createElement("button");

    dot.textContent = "✦";
    dot.className = "star";``

    dot.style.left = star.x + "%";
    dot.style.top = star.y + "%";

    dot.addEventListener("click", function () {
        starName.textContent = star.name;
        starMessage.textContent = star.message;
        panel.hidden = false;
    });

    sky.appendChild(dot);
    points.push({ x: star.x, y: star.y });
    drawConnections();

    starCount++;
    counter.textContent = "Messages: " + starCount;
}

const notebook = ref(db, "stars");

onChildAdded(notebook, function (snapshot) {
    showStar(snapshot.val());

    if (snapshot.key === user.uid) {
        addStar.disabled = true;
        addStar.textContent = "Star added";
    }
});

addStar.addEventListener("click", async function () {
    const name = nameInput.value.trim();
    const message = messageInput.value.trim();

    if (!name || !message) {
        alert("Please enter your name and message.");
        return;
    }

    if (name.length > 40 || message.length > 250) {
        alert("Your name or message is too long.");
        return;
    }

    try {
        await set(ref(db, "stars/" + user.uid), {
            name: name,
            message: message,
            x: 5 + Math.random() * 85,
            y: 5 + Math.random() * 85
        });

        nameInput.value = "";
        messageInput.value = "";

    } catch (error) {
        alert("Couldn't add your star.");
        console.log(error);
    }
});

closePanel.addEventListener("click", function () {
    panel.hidden = true;
});

function createBackgroundStars() {
    for (let i = 0; i < 70; i++) {
        const dot = document.createElement("span");

        dot.className = "background-star";
        dot.style.left = Math.random() * 100 + "%";
        dot.style.top = Math.random() * 100 + "%";
        dot.style.opacity = Math.random() * 0.7 + 0.1;

        sky.appendChild(dot);
    }
}

createBackgroundStars();
function drawConnections() {
    canvas.width = sky.clientWidth;
    canvas.height = sky.clientHeight;

    ctx.strokeStyle = "rgba(218, 211, 127, 0.4)";
    ctx.lineWidth = 1;

    ctx.beginPath();

    points.forEach(function (point, i) {
        const x = point.x / 100 * canvas.width;
        const y = point.y / 100 * canvas.height;

        if (i === 0) {
            ctx.moveTo(x, y);
        } else {
            ctx.lineTo(x, y);
        }
    });

    ctx.stroke();
}

window.addEventListener("resize", drawConnections);
