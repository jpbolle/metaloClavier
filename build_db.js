const xlsx = require('xlsx');
const fs = require('fs');

const wb = xlsx.readFile('vob.xls');
const sheet = wb.Sheets[wb.SheetNames[0]];
const rows = xlsx.utils.sheet_to_json(sheet, { header: 1 });

const words = new Set();
rows.forEach(r => r.forEach(item => {
    if (typeof item === 'string' && item.trim()) {
        const cleaned = item.trim().toLowerCase()
            .replace(/\(.*\)/g, '')
            .replace(/&/g, '')
            .replace(/s'/g, '')
            .replace(/l'/g, '')
            .replace(/d'/g, '')
            .replace(/n'/g, '')
            .replace(/[^a-zàâéèêëîïôùûüç\-]/g, '');
        if (cleaned.length > 0 && cleaned !== '-') words.add(cleaned);
    }
}));

// Basic grapheme to phoneme heuristics for Metalo keys
function phonetize(word) {
    let phs = [];
    let i = 0;
    while (i < word.length) {
        let remaining = word.substring(i);

        if (remaining.startsWith('ou')) { phs.push('ou'); i += 2; continue; }
        if (remaining.startsWith('on') || remaining.startsWith('om')) { phs.push('on'); i += 2; continue; }
        if (remaining.startsWith('an') || remaining.startsWith('am') || remaining.startsWith('en') || remaining.startsWith('em')) { phs.push('an'); i += 2; continue; }
        if (remaining.startsWith('in') || remaining.startsWith('im') || remaining.startsWith('ain') || remaining.startsWith('ein')) { phs.push('in'); i += (remaining.startsWith('ain') || remaining.startsWith('ein')) ? 3 : 2; continue; }
        if (remaining.startsWith('un') || remaining.startsWith('um')) { phs.push('in'); i += 2; continue; }
        if (remaining.startsWith('eau')) { phs.push('o'); i += 3; continue; }
        if (remaining.startsWith('au')) { phs.push('o'); i += 2; continue; }
        if (remaining.startsWith('ch')) { phs.push('ch'); i += 2; continue; }
        if (remaining.startsWith('ph')) { phs.push('f'); i += 2; continue; }
        if (remaining.startsWith('qu')) { phs.push('k'); i += 2; continue; }
        if (remaining.startsWith('gu') && word[i + 2] !== 'ï' && word[i + 2] !== 'e' && word[i + 2] !== 'i' && word[i + 2] !== 'y') { phs.push('g'); i += 2; continue; }
        if (remaining.startsWith('ill')) { phs.push('ill'); i += 3; continue; }
        if (remaining.startsWith('oi')) { phs.push('w'); phs.push('a'); i += 2; continue; }
        if (remaining.startsWith('ui')) { phs.push('w'); phs.push('i'); i += 2; continue; }
        if (remaining.startsWith('gn')) { phs.push('n'); i += 2; continue; }

        let char = word[i];
        if (char === 'é' || char === 'ê' || char === 'ë') { phs.push('e_aigu'); i++; continue; }
        if (char === 'è') { phs.push('e_grave'); i++; continue; }
        if (char === 'â' || char === 'à') { phs.push('a'); i++; continue; }
        if (char === 'î' || char === 'ï') { phs.push('i'); i++; continue; }
        if (char === 'ô') { phs.push('o'); i++; continue; }
        if (char === 'û' || char === 'ù') { phs.push('u'); i++; continue; }
        if (char === 'ç') { phs.push('s'); i++; continue; }

        if (char === 'c') {
            let next = word[i + 1];
            if (next === 'e' || next === 'i' || next === 'y' || next === 'é' || next === 'è') {
                phs.push('s');
            } else {
                phs.push('k');
            }
            i++; continue;
        }
        if (char === 'g') {
            let next = word[i + 1];
            if (next === 'e' || next === 'i' || next === 'y' || next === 'é' || next === 'è') {
                phs.push('j');
            } else {
                phs.push('g');
            }
            i++; continue;
        }
        if (char === 's') {
            let prev = word[i - 1];
            let next = word[i + 1];
            let isVowel = (c) => 'aeiouyàâéèêëîïôùûü'.includes(c);
            if (i > 0 && i < word.length - 1 && isVowel(prev) && isVowel(next)) {
                phs.push('z');
            } else {
                phs.push('s');
            }
            i++; continue;
        }
        if (char === 'x') { phs.push('k', 's'); i++; continue; }
        if (char === 'y') { phs.push('i'); i++; continue; }
        if (char === 'h') { i++; continue; }

        let validPhonemes = ['a', 'i', 'u', 'o', 'e', 'b', 'd', 'f', 'k', 'j', 'l', 'm', 'n', 'p', 'r', 't', 'v', 'z', 'w'];
        if (validPhonemes.includes(char)) {
            if (i > 0 && word[i - 1] === char) {
                // skip double letters
            } else {
                phs.push(char);
            }
        }
        i++;
    }
    // Remove duplicate consecutive phonemes like "a", "a"
    return phs.filter((p, index) => index === 0 || p !== phs[index - 1]);
}

const db = [];
let existingTokens = new Set();

try {
    const existing = JSON.parse(fs.readFileSync('database.json', 'utf8'));
    existing.forEach(e => {
        db.push(e);
        existingTokens.add(e.word.toLowerCase());
    });
} catch (e) { }

words.forEach(w => {
    if (!existingTokens.has(w)) {
        db.push({
            word: w,
            phonemes: phonetize(w),
            level: 'all'
        });
    }
});

fs.writeFileSync('database.json', JSON.stringify(db, null, 2));
console.log(`Added ${words.size} words! DB now has ${db.length} entries.`);
