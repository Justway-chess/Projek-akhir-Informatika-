// --- KONFIGURASI AWAL ---
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const box = 20; // Ukuran 1 kotak grid
let snake = [];
let foods = []; // Array untuk menampung banyak makanan
let score = 0;
let d; // Arah gerakan (LEFT, UP, RIGHT, DOWN)
let game; // Variabel interval game loop

// Status Game
let isIrsyadMode = false;
let isPaused = false;
let isCountingDown = false;

// --- EVENT LISTENER (KEYBOARD) ---
document.addEventListener("keydown", direction);

function direction(event) {
    // Mencegah layar scroll saat tekan Spasi atau Panah
    if([32, 37, 38, 39, 40].indexOf(event.keyCode) > -1) {
        event.preventDefault();
    }

    // Tombol Spasi (32) untuk Pause/Resume
    if (event.keyCode == 32 && !isCountingDown) {
        togglePause();
        return;
    }

    // Kontrol Arah (Hanya bisa jika TIDAK Pause dan TIDAK Countdown)
    if (!isPaused && !isCountingDown) {
        if (event.keyCode == 37 && d != "RIGHT") d = "LEFT";
        else if (event.keyCode == 38 && d != "DOWN") d = "UP";
        else if (event.keyCode == 39 && d != "LEFT") d = "RIGHT";
        else if (event.keyCode == 40 && d != "UP") d = "DOWN";
    }
}

// --- LOGIKA MENU & START ---
function startGame() {
    const nameInput = document.getElementById("playerNameInput").value;

    // Validasi Input Kosong
    if (nameInput.trim() === "") {
        alert("Mohon isi nama kamu dulu ya!");
        return;
    }

    // Cek Cheat Code "IRSYAD"
    if (nameInput.toUpperCase() === "IRSYAD") {
        isIrsyadMode = true;
        alert("🔥 Mode IRSYAD Aktif! Banjir Buah & Ular Emas! 🍎🍌");
    } else {
        isIrsyadMode = false;
    }

    // Update UI
    document.getElementById("display-name").innerText = nameInput;
    document.getElementById("menu-screen").classList.add("hidden");
    document.getElementById("game-screen").classList.remove("hidden");

    // Reset Variable Game
    snake = [];
    snake[0] = { x: 9 * box, y: 10 * box }; // Posisi awal tengah
    score = 0;
    document.getElementById("score").innerText = score;
    d = undefined; // Ular diam dulu sebelum ditekan tombol
    foods = [];
    
    isPaused = false;
    isCountingDown = false;
    document.getElementById("overlay").classList.add("hidden");

    // Buat Makanan & Mulai Loop
    generateFood();
    clearInterval(game);
    game = setInterval(draw, 100); // 100ms per frame
}

// --- LOGIKA PAUSE & COUNTDOWN ---
function togglePause() {
    const overlay = document.getElementById("overlay");
    const overlayText = document.getElementById("overlay-text");
    const overlaySub = document.getElementById("overlay-sub");

    if (isPaused) {
        // Saat ini Pause -> Mau main lagi (Trigger Countdown)
        startCountdown();
    } else {
        // Saat ini Main -> Mau Pause
        clearInterval(game);
        isPaused = true;
        
        overlayText.innerText = "PAUSED";
        overlayText.style.color = "#e74c3c"; // Merah
        overlaySub.innerText = "Tekan Spasi untuk lanjut";
        overlaySub.classList.remove("hidden");
        overlay.classList.remove("hidden");
    }
}

function startCountdown() {
    isCountingDown = true; // Kunci input
    let count = 3;
    
    const overlayText = document.getElementById("overlay-text");
    const overlaySub = document.getElementById("overlay-sub");
    
    overlaySub.classList.add("hidden"); // Sembunyikan teks "Tekan spasi"
    overlayText.innerText = count;
    overlayText.style.color = "#f1c40f"; // Kuning

    let countdownInterval = setInterval(() => {
        count--;
        if (count > 0) {
            overlayText.innerText = count;
        } else {
            // Countdown Selesai
            clearInterval(countdownInterval);
            document.getElementById("overlay").classList.add("hidden");
            
            isPaused = false;
            isCountingDown = false;
            game = setInterval(draw, 100); // Lanjutkan Game Loop
        }
    }, 1000);
}

// --- LOGIKA GAMEPLAY ---
function generateFood() {
    // Jika Irsyad Mode: 1-5 buah, Jika Biasa: 1 buah
    let jumlahSpawn = isIrsyadMode ? Math.floor(Math.random() * 5) + 1 : 1;
    
    for (let i = 0; i < jumlahSpawn; i++) {
        let newFood = {
            x: Math.floor(Math.random() * 19 + 1) * box,
            y: Math.floor(Math.random() * 19 + 1) * box
        };
        foods.push(newFood);
    }
}

function checkSelfCollision(head, array) {
    for (let i = 0; i < array.length; i++) {
        if (head.x == array[i].x && head.y == array[i].y) {
            return true;
        }
    }
    return false;
}

function draw() {
    // 1. Gambar Background Hitam
    ctx.fillStyle = "#000"; 
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // 2. Gambar Ular
    for (let i = 0; i < snake.length; i++) {
        // Warna: Jika Irsyad Mode = Emas, Normal = Hijau (Kepala) & Putih (Badan)
        let color;
        if (isIrsyadMode) {
            color = "gold";
        } else {
            color = (i == 0) ? "#2ecc71" : "#fff";
        }

        ctx.fillStyle = color;
        ctx.fillRect(snake[i].x, snake[i].y, box, box);
        
        ctx.strokeStyle = "#000"; // Garis pinggir kotak ular
        ctx.strokeRect(snake[i].x, snake[i].y, box, box);
    }

    // 3. Gambar Makanan
    for (let i = 0; i < foods.length; i++) {
        ctx.fillStyle = "#e74c3c"; // Merah
        ctx.fillRect(foods[i].x, foods[i].y, box, box);
    }

    // 4. Logika Pergerakan
    let snakeX = snake[0].x;
    let snakeY = snake[0].y;

    if (d == "LEFT") snakeX -= box;
    if (d == "UP") snakeY -= box;
    if (d == "RIGHT") snakeX += box;
    if (d == "DOWN") snakeY += box;

    // 5. Cek Makan
    let isEating = false;
    for (let i = 0; i < foods.length; i++) {
        if (snakeX == foods[i].x && snakeY == foods[i].y) {
            score++;
            document.getElementById("score").innerText = score;
            foods.splice(i, 1); // Hapus buah yang dimakan
            isEating = true;
            break; 
        }
    }

    if (isEating) {
        // Jika makanan habis total di layar, spawn baru
        if (foods.length === 0) generateFood();
    } else {
        snake.pop(); // Hapus ekor jika tidak makan
    }

    // 6. Cek Game Over (Tabrak Tembok / Diri Sendiri)
    let newHead = { x: snakeX, y: snakeY };

    if (snakeX < 0 || snakeX >= canvas.width || 
        snakeY < 0 || snakeY >= canvas.height || 
        checkSelfCollision(newHead, snake)) {
        
        clearInterval(game);
        alert("Game Over! Skor kamu: " + score);
        location.reload(); // Refresh halaman
        return;
    }

    snake.unshift(newHead); // Tambahkan kepala baru
}