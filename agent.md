# Carnet de Bord : Projet "Mon Clavier Métalo"

Ce fichier sert de journal de bord (logbook) pour tracer toutes les étapes de développement, les choix techniques et les modifications apportées à l'extension Google Chrome "Mon Clavier Métalo".

## 📅 Historique des versions et modifications

### Étape 1 : Création de l'interface (UI) et structure de base
- **Création des fichiers de base :** `manifest.json`, `popup.html`, `style.css`, `logic.js`.
- **Design du clavier :** Mise en place d'un clavier phonétique structuré avec séparation par couleurs :
  - Voyelles et sons complexes en bleu.
  - Consonnes en rouge.
- **Affichage visuel :** Chaque touche possède un émoji représentatif et la lettre/phonème associé.

### Étape 2 : Création de la base de données phonétique (`database.json`)
- **Extraction des données :** Écriture d'un script Node.js (`build_db.js`) pour lire plus de 3000 mots depuis le fichier fourni `vob.xls`.
- **Phonétisation automatique :** Création d'algorithmes et heuristiques basiques (dans `build_db.js`) pour diviser automatiquement les mots français en phonèmes.
- **Format de données :** Stockage des correspondances mot/phonèmes/niveau dans le fichier de base de données `database.json`.

### Étape 3 : Logique de l'application et interactions (`logic.js`)
- **Moteur de recherche :** Ajout de la logique permettant de comparer la séquence de phonèmes cliquée par l'utilisateur avec la base de données pour afficher les mots correspondants en temps réel.
- **Bouton Effacer / Retour arrière :** Ajout d'une touche "⌫" pour supprimer le dernier phonème saisi.
- **Images des mots :** Initialement, une connexion à l'API Wikipédia a été créée pour afficher la photo des mots (aide visuelle pour les homonymes).

### Étape 4 : Ajustements selon les retours utilisateurs
- **Retrait des images :** Suite à la demande, le code API de Wikipédia et les images ont été supprimés pour revenir à un simple affichage texte des mots trouvés.
- **Correction manuelle de la BDD :** Correction du mot "araignée" qui était mal découpé. Le mot est désormais répertorié phonétiquement comme `a-r-è-gn-é`.

### Étape 5 : Synthèse vocale (Text-To-Speech)
- **Ajout de l'audio :** Implémentation de la fonction `speakPhoneme` dans `logic.js` utilisant l'API `SpeechSynthesis` intégrée aux navigateurs.
- **Affinage API (Alphabet Phonétique International) :** Map des sons sur leur prononciation pure (ex: 'ain' pour [ɛ̃], 'oi' pour [wa]).
- **Choix technique (Option B) :** Constat des limites robotiques du TTS sur la prononciation des consonnes isolées. Décision de conserver la synthèse vocale pré-intégrée en forçant l'utilisation d'une seule lettre pour les fricatives (ex: 'v', 'f', 's') afin d'éviter des bégaiements désagréables du moteur vocal, acceptant ainsi le léger bruit vocalique inhérent au TTS au lieu d'enregistrer des MP3 manuels.

---

## 🛠️ État actuel du projet
- L'extension est **fonctionnelle**. Le clavier s'affiche, les touches font du bruit (lu par l'ordi), et les mots s'affichent instantanément à la sélection des sons.
- **Prochaines étapes possibles :**
  - Ajustements CSS et Design si nécessaire.
  - Corrections supplémentaires de la phonétisation automatisée dans `database.json`.
  - Intégration éventuelle de la sélection des niveaux scolaires (CP/CE1) si souhaité.

*(Ce fichier sera mis à jour à chaque nouvelle modification).*
