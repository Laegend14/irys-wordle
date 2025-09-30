// --- GAME CONFIGURATION ---
const WORD_LENGTH = 5;
const MAX_ATTEMPTS = 6;
// Custom Web3/Crypto word list (must be 5 letters and uppercase)
const CRYPTO_WORDS = [
"CHAIN", "BLOCK", "STORE", "VALUE", "PROOF", "TRUST",   "OWNER", "ASSET", "STORE", "SCALE", "SERVE", "RULES",  "LOGIC", "TOKEN", "FILES", "NODES", "MINER", "CRYPT", "SMART", "IRYNA", "SHUGO", "DESHI", "HIRYS", "COINS", "LEDGR", "HASHY", "KEYSY", "STAKE", "MINTY", 
"GASPY", "LAYER", "SHARD", "BRIDG", "RELAY", "PROXY", 
"ROUTR", "PINGS", "SYNCY", "CACHE", "SIGGY", "AUTHY", 
"ENCRY", "VAULT", "GUARD", "CHECK", "VALET", "TITLE", 
"CLAIM", "SHARE", "BONDS", "FUNDS", "WALTS", "IRYSS", 
"ZYRAH", "KIRYA", "VYNEK", "ORYON", "LUMIX", "ZORIN", 
"RYVEX", "ELYRA", "DRYOS", "CROWD", "TRUST", "VALID", 
"TRACE", "DEALS", "CODES", "METAS", "SWAPS", "LENDS", 
"YIELD", "VAULT"
];
// You should have a larger, separate list for VALID_WORDS in a real game, 
// but for this example, we'll use a subset to keep it simple.
const VALID_WORDS = CRYPTO_WORDS; 

// --- GAME STATE VARIABLES ---
let SECRET_WORD = ""; // Will be set by initGame
let currentGuess = "";
let currentRow = 0;
let gameIsOver = false;

// --- DOM ELEMENTS ---
const boardElement = document.getElementById('board');
const keyboardElement = document.getElementById('keyboard');

// --- HELPER FUNCTIONS ---

/**
 * Initializes or resets the game state.
 */
function initGame() {
    // 1. Select a new secret word randomly
    const randomIndex = Math.floor(Math.random() * CRYPTO_WORDS.length);
    SECRET_WORD = CRYPTO_WORDS[randomIndex];
    
    // Reset state variables
    currentGuess = "";
    currentRow = 0;
    gameIsOver = false;
    
    // Clear the board and keyboard styles
    boardElement.innerHTML = '';
    initializeBoard();
    resetKeyboardStyles();
    
    console.log(`New Secret Word: ${SECRET_WORD}`); // For testing! Remove in production.
}

/**
 * Resets the color classes on the virtual keyboard keys.
 */
function resetKeyboardStyles() {
    document.querySelectorAll('.key').forEach(key => {
        key.classList.remove('correct', 'present', 'absent');
    });
}

/**
 * Creates the initial game board structure (tiles and rows).
 */
function initializeBoard() {
    for (let i = 0; i < MAX_ATTEMPTS; i++) {
        const row = document.createElement('div');
        row.classList.add('row');
        for (let j = 0; j < WORD_LENGTH; j++) {
            const tile = document.createElement('div');
            tile.classList.add('tile');
            tile.setAttribute('id', `tile-${i}-${j}`);
            row.appendChild(tile);
        }
        boardElement.appendChild(row);
    }
}

/**
 * Updates the visual tile with the current guess.
 * @param {string} letter - The letter to display.
 */
function updateTile(letter) {
    const col = currentGuess.length;
    if (col < WORD_LENGTH && currentRow < MAX_ATTEMPTS) {
        const tile = document.getElementById(`tile-${currentRow}-${col}`);
        if (tile) {
            tile.textContent = letter;
            tile.classList.add('filled');
            currentGuess += letter;
        }
    }
}

/**
 * Removes the last letter from the current guess.
 */
function deleteLetter() {
    const col = currentGuess.length - 1;
    if (col >= 0) {
        const tile = document.getElementById(`tile-${currentRow}-${col}`);
        if (tile) {
            tile.textContent = "";
            tile.classList.remove('filled');
            currentGuess = currentGuess.slice(0, -1);
        }
    }
}

/**
 * Checks the guess against the secret word and updates tile colors.
 */
function checkGuess() {
    if (currentGuess.length !== WORD_LENGTH) {
        alert("Not enough letters!");
        return;
    }

    if (!VALID_WORDS.includes(currentGuess) && currentGuess !== SECRET_WORD) {
        // Only show this alert if the word isn't the secret word itself
        if (!CRYPTO_WORDS.includes(currentGuess)) {
            alert("Word not in list!");
            return;
        }
    }

    const guess = currentGuess.split('');
    const secret = SECRET_WORD.split('');
    const currentTiles = document.querySelectorAll(`#board .row:nth-child(${currentRow + 1}) .tile`);
    
    let secretCopy = [...secret];

    // First pass: Find CORRECT letters (Green)
    for (let i = 0; i < WORD_LENGTH; i++) {
        if (guess[i] === secret[i]) {
            currentTiles[i].classList.add('correct');
            document.querySelector(`.key[data-key="${guess[i]}"]`).classList.add('correct');
            secretCopy[i] = null;
        }
    }

    // Second pass: Find PRESENT/ABSENT letters (Yellow/Gray)
    for (let i = 0; i < WORD_LENGTH; i++) {
        if (!currentTiles[i].classList.contains('correct')) {
            const letterIndex = secretCopy.indexOf(guess[i]);
            if (letterIndex > -1) {
                currentTiles[i].classList.add('present');
                let key = document.querySelector(`.key[data-key="${guess[i]}"]`);
                if (!key.classList.contains('correct')) {
                    key.classList.add('present');
                }
                secretCopy[letterIndex] = null;
            } else {
                currentTiles[i].classList.add('absent');
                let key = document.querySelector(`.key[data-key="${guess[i]}"]`);
                if (!key.classList.contains('correct') && !key.classList.contains('present')) {
                     key.classList.add('absent');
                }
            }
        }
    }
    
    // Apply flip animation
    currentTiles.forEach((tile, index) => {
        // Need a slight delay to allow the colors to be set before the flip
        setTimeout(() => {
            tile.classList.add('flip');
        }, index * 100); 
    });


    // --- GAME OVER CHECK ---
    const ANIMATION_DELAY = 600; // Time for the flip animation to finish
    if (currentGuess === SECRET_WORD) {
        setTimeout(() => {
            alert("✅ You guessed the Web3 word! Starting a new game...");
            gameIsOver = true;
            initGame(); // Start a new game with a new word
        }, ANIMATION_DELAY);
    } else if (currentRow === MAX_ATTEMPTS - 1) {
        setTimeout(() => {
            alert(`Game Over! The word was: ${SECRET_WORD}. Starting a new game...`);
            gameIsOver = true;
            initGame(); // Start a new game with a new word
        }, ANIMATION_DELAY);
    }

    // Prepare for next row
    currentRow++;
    currentGuess = "";
}

// --- EVENT HANDLERS ---

/**
 * Handles all keyboard and screen button presses.
 */
function handleInput(key) {
    if (gameIsOver) return;

    if (key.length === 1 && key.match(/[A-Z]/)) {
        updateTile(key);
    } else if (key === "DELETE" || key === "BACKSPACE") {
        deleteLetter();
    } else if (key === "ENTER") {
        checkGuess();
    }
}

// Virtual Keyboard Listener
keyboardElement.addEventListener('click', (event) => {
    if (event.target.classList.contains('key')) {
        const key = event.target.dataset.key;
        handleInput(key);
    }
});

// Physical Keyboard Listener
document.addEventListener('keydown', (event) => {
    const key = event.key.toUpperCase();
    if (key === 'BACKSPACE') {
        handleInput(key);
    } else if (key === 'ENTER') {
        handleInput(key);
    } else if (key.length === 1 && key.match(/[A-Z]/)) {
        handleInput(key);
    }
});

// --- INITIALIZATION ---
// Start the first game
initGame();