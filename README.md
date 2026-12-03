# L’Archive — Clair Obscur: Expedition 33

Projet de **Noam**.

Guide français avec portraits officiels, décor panoramique surréaliste original, scène WebGL / Three.js (fragments éclairés, anneaux et poussière en profondeur), caméra au pointeur, recherche et filtres. Les cartes ont plusieurs plans de profondeur ; les boutons réagissent avec des éclats lumineux. Interface responsive et mode Calme ; la préférence système de réduction des mouvements est respectée. Le décor reste visible si WebGL est indisponible.

## Interactions et réseaux
- « La Toile » : exploration du décor, lumière dorée ou lunaire, réglage de profondeur et dispersion des fragments.
- « La Toile décide » : tirage d’un build fun, sans répéter immédiatement le même résultat.
- « L’art de la parade » : mini-jeu de rythme local avec série et record de session. Ce ne sont pas les timings des boss du jeu.
- Page Réseaux : YouTube @Nomanetantho, Twitch nomanlv, TikTok noam.l.l et invitation Discord fournie par le propriétaire. Liens externes, sans intégrations ni traceurs.
- Le moteur 3D est chargé séparément, limité à environ 30 images/s et à une densité de pixels de 1 à 1,5. Les ressources GPU et écouteurs sont libérés au démontage. Animation suspendue en arrière-plan et en mode Calme.

## Contenu
- 6 personnages, 12 propositions de builds (puissants et fun), compétences, armes, rotations et coûts de Luminas.
- 210 Pictos : effet en français, coût, région et source ; parcours détaillés pour une sélection.
- Vraie carte du Continent avec zoom et index régional. Les coffres ne sont pas positionnés artificiellement ; des liens ouvrent les cartes interactives externes.
- 12 fiches de grands boss avec équipes ; 33 épreuves de Tour ; index de 152 rencontres, variantes comprises.
- 30 Névrons avec affinités ; attaques inconnues signalées, sans invention.
- 8 fiches d’astuces dont deux pistes de farm des couleurs de Lumina.

Les builds sont des recommandations éditoriales, pas des résultats de tests sur une sauvegarde. Certaines appellations restent en anglais pour correspondre aux guides. Contient des spoilers.

## Fichiers
- index.html : point d’entrée HTML
- frontend/main.tsx et App.tsx : application React / TypeScript
- frontend/pages/ : rubriques du guide
- frontend/components/ : fiches, portraits et effets
- frontend/styles.css et immersion.css : styles, responsive et animations
- frontend/components/world-engine.ts : scène 3D Three.js
- frontend/components/Playground.tsx : explorateur, tirage de builds et mini-jeu
- frontend/pages/Socials.tsx : liens des réseaux
- public/data/catalog.json : catalogue et sources par entrée
- public/data/image-credits.json : provenance et droits des images
- tools/check-data.mjs : validation des références
- backend/src/ : API Rust Axum
- backend/tests/ : tests de l’API
- backend/Dockerfile et compose.yaml : conteneurisation de l’API

## Démarrer le frontend
Node.js 22.13 ou plus récent :
~~~sh
npm ci
npm run dev
~~~
Ouvrir http://127.0.0.1:5173. Le catalogue statique permet d’utiliser tout le guide sans serveur Rust.

~~~sh
npm run test:data
npm run build
npm run start
~~~

## Démarrer l’API Rust
Rust stable avec sa chaîne native de compilation :
~~~sh
cargo test --locked --manifest-path backend/Cargo.toml
cargo run --locked --manifest-path backend/Cargo.toml
~~~
L’API écoute par défaut sur 127.0.0.1:8080. Les variables du fichier backend/.env.example sont à définir dans le shell ou dans l’hébergeur ; elles ne sont pas chargées automatiquement.

Routes :
- GET /health
- GET /api/catalog
- GET /api/pictos?q=painted&limit=20&offset=0
- GET /api/pictos/painted-power
- Même schéma pour characters, builds, bosses, enemies, towerTrials, tips et bossIndex.

Pour utiliser l’API depuis Vite, créer .env.development.local avec :
~~~dotenv
VITE_API_BASE_URL=http://127.0.0.1:5173
~~~
Vite relaie /api vers le port 8080. Si l’API devient indisponible, le frontend utilise le catalogue local et l’indique en bas de page.

## Hébergement
Le déploiement Sites prévu correspond à une édition frontend statique et privée. La publication n’a pas encore été effectuée. L’API Rust est un service natif séparé ; elle ne s’exécute pas sur l’hébergement statique.

Pour un déploiement Rust :
~~~sh
# Définir FRONTEND_ORIGIN=https://votre-site.example dans l’environnement
docker compose up --build -d
~~~
Configurer ensuite un reverse proxy HTTPS, puis VITE_API_BASE_URL au build frontend et la directive CSP connect-src pour cette origine d’API. Lire SECURITY.md pour le périmètre des protections.

## Images et sources
Clair Obscur: Expedition 33 appartient à Sandfall Interactive / Kepler Interactive. Portraits et décors proviennent du site officiel ; la carte est une capture publiée par GMTreks. Aucune licence libre des images n’a été identifiée. Conserver les crédits. Ce guide n’est pas affilié au studio.

La date de recherche et les limites de couverture sont disponibles dans le catalogue et affichées dans l’interface.

