// content.js — Clavier Métalo injecté en overlay bas de page

(function () {
    // ─── Données phonèmes ──────────────────────────────────────
    const phonemes = [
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
        { id: 'ill', letter: 'ill', emoji: '👧', type: 'consonant' },
    ];

    const phonemeSounds = {
        'a': 'a', 'i': 'i', 'u': 'u', 'o': 'o', 'ou': 'ou', 'on': 'on', 'an': 'en', 'in': 'ain',
        'e': 'e', 'e_aigu': 'é', 'e_grave': 'è',
        'b': 'be', 'd': 'de', 'f': 'fe', 'g': 'gue', 'k': 'ke', 'j': 'je',
        'l': 'le', 'm': 'me', 'n': 'ne', 'p': 'pe', 'r': 're', 's': 'se', 't': 'te',
        'v': 've', 'z': 'ze', 'ch': 'che', 'w': 'wa', 'ill': 'ye'
    };

    // ─── État ──────────────────────────────────────────────────
    let database = [];
    let currentSequence = [];
    let overlayVisible = false;
    let hostEl = null;
    let shadowRoot = null;
    let dbLoaded = false;

    // ─── TTS ───────────────────────────────────────────────────
    function speakPhoneme(phonemeId) {
        const text = phonemeSounds[phonemeId] || phonemeId;
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = 'fr-FR';
        utterance.rate = 1.0;
        speechSynthesis.speak(utterance);
    }

    // ─── Chargement BDD ───────────────────────────────────────
    async function loadDatabase() {
        if (dbLoaded) return;
        try {
            const url = chrome.runtime.getURL('database.json');
            const response = await fetch(url);
            database = await response.json();
            dbLoaded = true;
        } catch (e) {
            console.error('[Métalo] Échec chargement database.json', e);
        }
    }

    // ─── Recherche mots ────────────────────────────────────────
    function searchWords(root) {
        const msg = root.getElementById('metalo-no-results');
        const wordList = root.getElementById('metalo-word-list');
        const levelSelect = root.getElementById('metalo-level-select');
        const levelVal = levelSelect ? levelSelect.value : 'all';

        wordList.innerHTML = '';

        if (currentSequence.length === 0) {
            msg.textContent = 'Tapez des sons pour trouver des mots.';
            msg.style.display = 'block';
            return;
        }

        const matches = database.filter(entry => {
            if (levelVal !== 'all' && entry.level !== levelVal) return false;
            if (currentSequence.length > entry.phonemes.length) return false;
            for (let i = 0; i < currentSequence.length; i++) {
                if (entry.phonemes[i] !== currentSequence[i]) return false;
            }
            return true;
        });

        if (matches.length > 0) {
            msg.style.display = 'none';
            matches.forEach(match => {
                const li = document.createElement('li');
                li.className = 'metalo-word-item';
                li.textContent = match.word;
                wordList.appendChild(li);
            });
        } else {
            msg.textContent = 'Aucun mot ne correspond.';
            msg.style.display = 'block';
        }
    }

    // ─── Affichage séquence ───────────────────────────────────
    function updateDisplay(root) {
        const displayArea = root.getElementById('metalo-current-phonemes');
        displayArea.innerHTML = '';
        currentSequence.forEach((ph_id, index) => {
            const phoneme = phonemes.find(p => p.id === ph_id) || { letter: ph_id, type: 'consonant' };
            const badge = document.createElement('div');
            badge.className = `metalo-phoneme-badge metalo-${phoneme.type}`;
            badge.textContent = phoneme.letter;
            badge.title = 'Cliquer pour supprimer';
            badge.addEventListener('click', () => {
                currentSequence.splice(index, 1);
                updateDisplay(root);
                searchWords(root);
            });
            displayArea.appendChild(badge);
        });
    }

    // ─── Construction du HTML de l'overlay ────────────────────
    function buildOverlayHTML() {
        const style = document.createElement('style');
        style.textContent = `
            :host {
                all: initial;
                display: block;
                position: fixed;
                bottom: 0;
                left: 0;
                width: 100vw;
                height: 33vh;
                min-height: 260px;
                z-index: 2147483647;
                font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                box-sizing: border-box;
            }

            #metalo-wrapper {
                display: flex;
                flex-direction: column;
                width: 100%;
                height: 100%;
                background: #1a0a11;
                border-top: 3px solid #8b2252;
                box-shadow: 0 -6px 30px rgba(0,0,0,0.5);
                box-sizing: border-box;
                overflow: hidden;
                animation: metalo-slide-up 0.25s cubic-bezier(0.22, 1, 0.36, 1);
            }

            @keyframes metalo-slide-up {
                from { transform: translateY(100%); opacity: 0; }
                to   { transform: translateY(0);    opacity: 1; }
            }

            /* ── Barre supérieure ── */
            #metalo-topbar {
                display: flex;
                align-items: center;
                justify-content: space-between;
                background: #2d0b1f;
                padding: 4px 12px;
                flex-shrink: 0;
                gap: 12px;
                border-bottom: 1px solid #5a1835;
            }

            #metalo-topbar h1 {
                margin: 0;
                font-size: 0.95rem;
                font-weight: 700;
                color: #f8b4d0;
                letter-spacing: 0.05em;
                white-space: nowrap;
            }

            #metalo-display-area {
                display: flex;
                align-items: center;
                flex: 1;
                background: #3d0f28;
                border-radius: 8px;
                padding: 4px 10px;
                min-height: 36px;
                gap: 8px;
                overflow: hidden;
            }

            #metalo-current-phonemes {
                display: flex;
                flex-wrap: wrap;
                gap: 6px;
                flex: 1;
            }

            .metalo-phoneme-badge {
                padding: 4px 12px;
                border-radius: 20px;
                font-weight: bold;
                font-size: 1.1rem;
                cursor: pointer;
                transition: transform 0.1s, opacity 0.1s;
                user-select: none;
            }
            .metalo-phoneme-badge:hover { opacity: 0.75; transform: scale(0.95); }

            .metalo-vowel {
                background: #1e3a8a;
                color: #93c5fd;
                border: 2px solid #3b82f6;
            }
            .metalo-consonant {
                background: #7f1d1d;
                color: #fca5a5;
                border: 2px solid #ef4444;
            }

            .metalo-action-buttons {
                display: flex;
                gap: 6px;
                flex-shrink: 0;
            }

            .metalo-action-btn {
                padding: 6px 10px;
                background: #4a1030;
                border: 2px solid #7d2050;
                border-radius: 8px;
                cursor: pointer;
                font-size: 1rem;
                color: #f8b4d0;
                transition: background 0.15s;
                user-select: none;
            }
            .metalo-action-btn:hover { background: #6b1a42; }
            .metalo-action-btn:active { transform: scale(0.95); }

            .metalo-level-select {
                padding: 4px 8px;
                border-radius: 8px;
                border: 2px solid #7d2050;
                background: #2d0b1f;
                color: #f8b4d0;
                font-size: 0.85rem;
                cursor: pointer;
            }

            /* Bouton fermer */
            #metalo-close-btn {
                background: none;
                border: none;
                color: #f8b4d0;
                font-size: 1.2rem;
                cursor: pointer;
                padding: 2px 8px;
                border-radius: 6px;
                transition: background 0.15s;
                line-height: 1;
                flex-shrink: 0;
            }
            #metalo-close-btn:hover { background: #5a1835; }

            /* ── Résultats ── */
            #metalo-results-area {
                flex-shrink: 0;
                height: 42px;
                overflow-x: auto;
                overflow-y: hidden;
                background: #230d18;
                padding: 4px 12px;
                border-bottom: 1px solid #5a1835;
                display: flex;
                align-items: center;
            }

            #metalo-no-results {
                color: #9d6b83;
                font-size: 0.85rem;
                margin: 0;
                white-space: nowrap;
            }

            #metalo-word-list {
                display: flex;
                gap: 8px;
                padding: 0;
                margin: 0;
                list-style: none;
                white-space: nowrap;
            }

            .metalo-word-item {
                background: #3d0f28;
                border: 2px solid #7d2050;
                padding: 2px 10px;
                border-radius: 20px;
                font-size: 1rem;
                font-weight: 700;
                color: #fce7f3;
                cursor: default;
                transition: background 0.15s, transform 0.1s;
                white-space: nowrap;
            }
            .metalo-word-item:hover { background: #5a1835; transform: translateY(-2px); }

            /* ── Clavier ── */
            #metalo-keyboard-area {
                flex: 1;
                overflow: hidden;
                display: flex;
                align-items: center;
                justify-content: center;
                padding: 6px 10px;
            }

            .metalo-keyboard {
                display: flex;
                flex-wrap: wrap;
                justify-content: center;
                align-content: center;
                gap: 5px;
                /* max-width force le retour à la ligne → clavier centré en 2-3 rangées */
                max-width: 1100px;
                width: 100%;
            }

            .metalo-key {
                background: #fff;
                border-radius: 8px;
                padding: 2px;
                cursor: pointer;
                transition: transform 0.1s, box-shadow 0.1s;
                user-select: none;
                display: flex;
                flex-direction: column;
                align-items: center;
                justify-content: center;
                gap: 0;
                width: 80px;
                height: 58px;
                box-sizing: border-box;
                flex-shrink: 0;
            }

            .metalo-key:active { transform: translateY(3px); box-shadow: none !important; }

            .metalo-key .metalo-key-emoji  { font-size: 1.5rem; line-height: 1; }
            .metalo-key .metalo-key-letter { font-size: 1rem; font-weight: bold; line-height: 1.1; text-align: center; }

            .metalo-key.metalo-vowel {
                color: #1d4ed8;
                border: 2px solid #bfdbfe;
                box-shadow: 0 3px 0 #bfdbfe;
            }
            .metalo-key.metalo-vowel:hover {
                background: #eff6ff;
                border-color: #3b82f6;
                box-shadow: 0 4px 0 #3b82f6;
            }

            .metalo-key.metalo-consonant {
                color: #b91c1c;
                border: 2px solid #fee2e2;
                box-shadow: 0 3px 0 #fee2e2;
            }
            .metalo-key.metalo-consonant:hover {
                background: #fef2f2;
                border-color: #ef4444;
                box-shadow: 0 4px 0 #ef4444;
            }

            /* ══════════════════════════════════════════════════
               RESPONSIVE — Tablette (≤ 900px)
            ══════════════════════════════════════════════════ */
            @media (max-width: 900px) {
                :host {
                    height: 42vh;
                    min-height: 240px;
                }
                .metalo-keyboard { max-width: 100%; gap: 4px; }
                .metalo-key { width: 66px; height: 50px; }
                .metalo-key .metalo-key-emoji  { font-size: 1.25rem; }
                .metalo-key .metalo-key-letter { font-size: 0.85rem; }
                #metalo-topbar h1 { font-size: 0.85rem; }
            }

            /* ══════════════════════════════════════════════════
               RESPONSIVE — Smartphone (≤ 600px)
            ══════════════════════════════════════════════════ */
            @media (max-width: 600px) {
                :host {
                    height: 52vh;
                    min-height: 220px;
                }
                #metalo-topbar {
                    padding: 3px 8px;
                    gap: 6px;
                }
                #metalo-topbar h1 { display: none; }
                #metalo-display-area { padding: 3px 6px; min-height: 30px; }
                .metalo-phoneme-badge { font-size: 0.85rem; padding: 3px 8px; }
                .metalo-action-btn { padding: 4px 7px; font-size: 0.85rem; }
                .metalo-level-select { font-size: 0.75rem; padding: 3px 4px; }
                #metalo-results-area { height: 36px; padding: 3px 8px; }
                .metalo-word-item { font-size: 0.85rem; padding: 2px 7px; }
                #metalo-no-results { font-size: 0.75rem; }
                #metalo-keyboard-area { padding: 4px 6px; }
                .metalo-keyboard { gap: 3px; max-width: 100%; }
                .metalo-key { width: 48px; height: 44px; }
                .metalo-key .metalo-key-emoji  { font-size: 1rem; }
                .metalo-key .metalo-key-letter { font-size: 0.72rem; }
            }
        `;

        const wrapper = document.createElement('div');
        wrapper.id = 'metalo-wrapper';
        wrapper.innerHTML = `
            <div id="metalo-topbar">
                <h1>🎹 Mon Clavier Métalo</h1>
                <div id="metalo-display-area">
                    <div id="metalo-current-phonemes"></div>
                    <div class="metalo-action-buttons">
                        <button id="metalo-backspace-btn" class="metalo-action-btn" title="Supprimer le dernier son">⌫</button>
                        <button id="metalo-clear-btn"     class="metalo-action-btn" title="Tout effacer">🗑️</button>
                    </div>
                </div>
                <select id="metalo-level-select" class="metalo-level-select">
                    <option value="all">Tous (CP/CE1)</option>
                    <option value="CP">CP</option>
                    <option value="CE1">CE1</option>
                </select>
                <button id="metalo-close-btn" title="Fermer le clavier">✕</button>
            </div>

            <div id="metalo-results-area">
                <p id="metalo-no-results">Tapez des sons pour trouver des mots.</p>
                <ul id="metalo-word-list"></ul>
            </div>

            <div id="metalo-keyboard-area">
                <div id="metalo-main-keyboard" class="metalo-keyboard"></div>
            </div>
        `;

        return { style, wrapper };
    }

    // ─── Initialisation du clavier ────────────────────────────
    function initKeyboardUI() {
        const root = shadowRoot;
        const keyboardEl = root.getElementById('metalo-main-keyboard');

        phonemes.forEach(ph => {
            const btn = document.createElement('div');
            btn.className = `metalo-key metalo-${ph.type}`;
            btn.innerHTML = `
                <div class="metalo-key-emoji">${ph.emoji}</div>
                <div class="metalo-key-letter">${ph.letter}</div>
            `;
            btn.addEventListener('click', () => {
                speakPhoneme(ph.id);
                currentSequence.push(ph.id);
                updateDisplay(root);
                searchWords(root);
            });
            keyboardEl.appendChild(btn);
        });

        root.getElementById('metalo-backspace-btn').addEventListener('click', () => {
            if (currentSequence.length > 0) {
                currentSequence.pop();
                updateDisplay(root);
                searchWords(root);
            }
        });

        root.getElementById('metalo-clear-btn').addEventListener('click', () => {
            currentSequence = [];
            updateDisplay(root);
            searchWords(root);
        });

        root.getElementById('metalo-level-select').addEventListener('change', () => searchWords(root));

        root.getElementById('metalo-close-btn').addEventListener('click', hideKeyboard);
    }

    // ─── Crée l'overlay (une seule fois) ─────────────────────
    async function createOverlay() {
        hostEl = document.createElement('div');
        hostEl.id = 'metalo-host';
        document.body.appendChild(hostEl);

        shadowRoot = hostEl.attachShadow({ mode: 'closed' });

        const { style, wrapper } = buildOverlayHTML();
        shadowRoot.appendChild(style);
        shadowRoot.appendChild(wrapper);

        // Repousse le contenu de la page pour ne pas le cacher
        updateBodyPadding(true);

        initKeyboardUI();
        await loadDatabase();
    }

    // ─── Afficher / Masquer ────────────────────────────────────
    function showKeyboard() {
        if (!hostEl) return;
        hostEl.style.display = 'block';
        // Re-déclenche l'animation
        const wrapper = shadowRoot.getElementById('metalo-wrapper');
        wrapper.style.animation = 'none';
        wrapper.offsetHeight; // reflow
        wrapper.style.animation = '';
        updateBodyPadding(true);
        overlayVisible = true;
    }

    function hideKeyboard() {
        if (!hostEl) return;
        hostEl.style.display = 'none';
        updateBodyPadding(false);
        overlayVisible = false;
    }

    function updateBodyPadding(active) {
        if (active) {
            const h = Math.max(window.innerHeight * 0.33, 260);
            document.body.style.paddingBottom = h + 'px';
        } else {
            document.body.style.paddingBottom = '';
        }
    }

    // ─── Toggle principal ─────────────────────────────────────
    async function toggle() {
        if (!hostEl) {
            await createOverlay();
            overlayVisible = true;
        } else if (overlayVisible) {
            hideKeyboard();
        } else {
            showKeyboard();
        }
    }

    // ─── Écoute les messages du background ───────────────────
    chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
        if (msg.action === 'TOGGLE_KEYBOARD') {
            toggle();
            sendResponse({ ok: true });
        }
    });

})();
