const phonemes = [
    // Vowels
    { id: 'a', letter: 'a', emoji: '🍎', type: 'vowel' },
    { id: 'i', letter: 'i', emoji: '🐭', type: 'vowel' },
    { id: 'u', letter: 'u', emoji: '🪐', type: 'vowel' },
    { id: 'o', letter: 'o', emoji: '🍊', type: 'vowel' },
    { id: 'ou', letter: 'ou', emoji: '🐻', type: 'vowel' },
    { id: 'on', letter: 'on', emoji: '🐷', type: 'vowel' },
    { id: 'an', letter: 'an', emoji: '🐼', type: 'vowel' },
    { id: 'in', letter: 'in', emoji: '🐒', type: 'vowel' },
    { id: 'e', letter: 'e', emoji: '🌸', type: 'vowel' },
    { id: 'e_aigu', letter: 'é', emoji: '🐘', type: 'vowel' },
    { id: 'e_grave', letter: 'è', emoji: '🐐', type: 'vowel' },
    // Consonants
    { id: 'b', letter: 'b', emoji: '🍌', type: 'consonant' },
    { id: 'd', letter: 'd', emoji: '🐉', type: 'consonant' },
    { id: 'f', letter: 'f', emoji: '🍓', type: 'consonant' },
    { id: 'g', letter: 'g', emoji: '🐸', type: 'consonant' },
    { id: 'k', letter: 'c/k', emoji: '🦘', type: 'consonant' },
    { id: 'j', letter: 'j', emoji: '🦒', type: 'consonant' },
    { id: 'l', letter: 'l', emoji: '🦁', type: 'consonant' },
    { id: 'm', letter: 'm', emoji: '🏠', type: 'consonant' },
    { id: 'n', letter: 'n', emoji: '☁️', type: 'consonant' },
    { id: 'p', letter: 'p', emoji: '🍐', type: 'consonant' },
    { id: 'r', letter: 'r', emoji: '🦊', type: 'consonant' },
    { id: 's', letter: 's', emoji: '🐍', type: 'consonant' },
    { id: 't', letter: 't', emoji: '🐢', type: 'consonant' },
    { id: 'v', letter: 'v', emoji: '🐄', type: 'consonant' },
    { id: 'z', letter: 'z', emoji: '🦓', type: 'consonant' },
    { id: 'ch', letter: 'ch', emoji: '🐱', type: 'consonant' },
    { id: 'w', letter: 'w/oi', emoji: '🐦', type: 'consonant' },
    { id: 'ill', letter: 'ill', emoji: '👧', type: 'consonant' }
];

let database = [];
let currentSequence = [];
function speakPhoneme(phonemeId) {
    const phonemeSounds = {
        'a': 'a', 'i': 'i', 'u': 'u', 'o': 'o', 'ou': 'ou', 'on': 'on', 'an': 'en', 'in': 'ain',
        'e': 'e', 'e_aigu': 'é', 'e_grave': 'è',
        'b': 'be', 'd': 'de', 'f': 'fe', 'g': 'gue', 'k': 'ke', 'j': 'je',
        'l': 'le', 'm': 'me', 'n': 'ne', 'p': 'pe', 'r': 're', 's': 'se', 't': 'te',
        'v': 've', 'z': 'ze', 'ch': 'che', 'w': 'wa', 'ill': 'ye'
    };

    const textToSpeak = phonemeSounds[phonemeId] || phonemeId;
    const utterance = new SpeechSynthesisUtterance(textToSpeak);
    utterance.lang = 'fr-FR';
    utterance.rate = 1.0;
    speechSynthesis.speak(utterance);
}

async function loadDatabase() {
    try {
        const response = await fetch('./database.json');
        database = await response.json();
    } catch (e) {
        console.error("Failed to load database.json", e);
    }
}

function initKeyboard() {
    const keyboardArea = document.getElementById('main-keyboard');
    keyboardArea.innerHTML = '';

    phonemes.forEach(ph => {
        const btn = document.createElement('div');
        btn.className = `key ${ph.type}`;
        btn.dataset.id = ph.id;

        btn.innerHTML = `
            <div class="emoji">${ph.emoji}</div>
            <div class="letter">${ph.letter}</div>
        `;

        btn.addEventListener('click', () => {
            speakPhoneme(ph.id);
            currentSequence.push(ph.id);
            updateDisplay();
            searchWords();
        });

        keyboardArea.appendChild(btn);
    });
}

function updateDisplay() {
    const displayArea = document.getElementById('current-phonemes');
    displayArea.innerHTML = '';

    currentSequence.forEach((ph_id, index) => {
        const phoneme = phonemes.find(p => p.id === ph_id) || { letter: ph_id, type: 'consonant' };

        const badge = document.createElement('div');
        badge.className = `phoneme-badge ${phoneme.type}`;
        badge.textContent = phoneme.letter;

        // Remove on click
        badge.addEventListener('click', () => {
            currentSequence.splice(index, 1);
            updateDisplay();
            searchWords();
        });

        displayArea.appendChild(badge);
    });
}

function searchWords() {
    const msg = document.getElementById('no-results-msg');
    const wordList = document.getElementById('word-list');
    const levelSelect = document.getElementById('level-select').value;

    wordList.innerHTML = '';

    if (currentSequence.length === 0) {
        msg.textContent = "Tapez des sons pour trouver des mots.";
        msg.style.display = 'block';
        return;
    }

    // Find words that start with the exact sequence of phonemes
    const matches = database.filter(entry => {
        // Match level if not 'all'
        if (levelSelect !== 'all' && entry.level !== levelSelect) {
            return false;
        }

        // Check if the current typed sequence matches the start of the word's phonemes
        if (currentSequence.length > entry.phonemes.length) return false;

        for (let i = 0; i < currentSequence.length; i++) {
            if (entry.phonemes[i] !== currentSequence[i]) {
                return false;
            }
        }
        return true;
    });

    if (matches.length > 0) {
        msg.style.display = 'none';
        matches.forEach(match => {
            const li = document.createElement('li');
            li.className = 'word-item';

            const span = document.createElement('span');
            span.textContent = match.word;

            li.appendChild(span);
            wordList.appendChild(li);
        });
    } else {
        msg.textContent = "Aucun mot ne correspond.";
        msg.style.display = 'block';
    }
}

document.addEventListener('DOMContentLoaded', async () => {
    await loadDatabase();
    initKeyboard();

    document.getElementById('backspace-btn').addEventListener('click', () => {
        if (currentSequence.length > 0) {
            currentSequence.pop();
            updateDisplay();
            searchWords();
        }
    });

    document.getElementById('clear-btn').addEventListener('click', () => {
        currentSequence = [];
        updateDisplay();
        searchWords();
    });

    document.getElementById('level-select').addEventListener('change', searchWords);
});
