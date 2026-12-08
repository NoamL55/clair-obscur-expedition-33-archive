<div align="center">

<img src="public/favicon.png" alt="Logo de L'Archive" width="96" height="96" />

# L'Archive — Clair Obscur: Expedition 33

**Un guide de fan, sourcé et immersif, du jeu *Clair Obscur: Expedition 33*.**
Personnages, builds, Pictos, atlas, boss, bestiaire et astuces, dans une interface cinématographique.

[Voir le site](https://clair-obscur-expedition-33-archive.vercel.app/?lang=fr) · [Fonctionnalités](#fonctionnalités) · [Contenu](#contenu) · [Démarrage rapide](#démarrage-rapide) · [API Rust](#api-rust-optionnelle) · [Structure](#structure-du-projet) · [Crédits](#crédits-et-mentions)

![React](https://img.shields.io/badge/React-19-61dafb?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178c6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646cff?logo=vite&logoColor=white)
![Three.js](https://img.shields.io/badge/Three.js-WebGL-000000?logo=threedotjs&logoColor=white)
![Rust](https://img.shields.io/badge/API-Rust%20%2B%20Axum-dea584?logo=rust&logoColor=black)

</div>

> [!WARNING]
> Ce guide **contient des spoilers** sur l'histoire, les personnages et les boss.

## Fonctionnalités

- **Interface immersive** : décor panoramique surréaliste, scène WebGL / Three.js (fragments éclairés, anneaux, poussière), caméra pilotée au pointeur, effets lumineux sur les boutons.
- **Parcours scrollé** : présentation des personnages un par un sur la page d'accueil, descente cinématique vers les boss.
- **Bilingue** : français et anglais (`frontend/locales/`).
- **Recherche et filtres** sur les Pictos, builds, boss et bestiaire.
- **Atlas du Continent** avec zoom, index régional et liens vers des cartes interactives externes.
- **Playground** : « La Toile » (exploration du décor), « La Toile décide » (tirage de build fun) et « L'art de la parade » (mini-jeu de rythme local).
- **Accessibilité et performance** : interface responsive, mode Calme, respect de `prefers-reduced-motion`, décor de secours sans WebGL, moteur 3D chargé à part (≈ 30 images/s, ressources GPU libérées au démontage).
- **Fonctionne sans serveur** : le catalogue statique suffit. L'API Rust est un bonus.

## Contenu

| Rubrique | Détail |
| --- | --- |
| Personnages | 6 personnages : compétences, armes, rotations, coûts de Luminas |
| Builds | 12 propositions, puissantes et fun |
| Pictos | 210 fiches : effet en français, coût, région, source |
| Boss | 12 grands boss avec équipes conseillées, 33 épreuves de Tour, index de 152 rencontres (variantes comprises) |
| Bestiaire | 30 Névrons avec affinités ; les attaques inconnues sont signalées, jamais inventées |
| Astuces | 8 fiches, dont deux pistes de farm des couleurs de Lumina |
| Atlas, Collectibles, Chapitres, Gestrals | Carte, objets à trouver, récit par chapitre, guide des Gestrals |
| Fleurs | 10 fiches FR/EN issues du PDF d'un contributeur ([`public/documents/`](public/documents)) |
| Réseaux | YouTube, Twitch, TikTok et Discord de l'auteur (liens externes, aucun traceur) |

> [!NOTE]
> Les builds sont des **recommandations éditoriales**, pas des résultats de tests sur une sauvegarde. Certaines appellations restent en anglais pour correspondre aux guides communautaires. Les coffres ne sont pas positionnés artificiellement.

## Démarrage rapide

**Prérequis** : Node.js 22.13 ou plus récent.

```sh
npm ci
npm run dev
```

Vite affiche l’adresse du serveur de développement dans le terminal. Le site en ligne : <https://clair-obscur-expedition-33-archive.vercel.app>.

| Commande | Rôle |
| --- | --- |
| `npm run dev` | Serveur de développement Vite |
| `npm run test:data` | Valide les références, identifiants uniques et images du catalogue |
| `npm run build` | Vérification TypeScript puis build de production |
| `npm run start` | Prévisualisation du build |

## API Rust (optionnelle)

L'API Axum expose le même catalogue en JSON. **Prérequis** : Rust stable.

```sh
cargo test --locked --manifest-path backend/Cargo.toml
cargo run --locked --manifest-path backend/Cargo.toml
```

Elle écoute par défaut sur `127.0.0.1:8080`. Les variables de [`backend/.env.example`](backend/.env.example) sont à définir dans le shell ou chez l'hébergeur : elles ne sont pas chargées automatiquement.

| Route | Description |
| --- | --- |
| `GET /health` | État du service |
| `GET /api/catalog` | Catalogue complet |
| `GET /api/pictos?q=painted&limit=20&offset=0` | Recherche paginée |
| `GET /api/pictos/painted-power` | Fiche par identifiant |

Le même schéma s'applique à `characters`, `builds`, `bosses`, `enemies`, `towerTrials`, `tips` et `bossIndex`.

Pour brancher le frontend sur l'API en développement, créer `.env.development.local` :

```dotenv
VITE_API_BASE_URL=http://127.0.0.1:5173
```

Vite relaie `/api` vers le port 8080. Si l'API devient indisponible, le frontend bascule sur le catalogue local et l'indique en bas de page.

## Déploiement

- **Frontend** : édition statique, hébergeable sur n'importe quel service de fichiers statiques. L'API Rust ne s'exécute pas sur ce type d'hébergement.
- **API** avec Docker :

  ```sh
  # Définir FRONTEND_ORIGIN=https://votre-site.example dans l'environnement
  docker compose up --build -d
  ```

  Placer ensuite un reverse proxy HTTPS, définir `VITE_API_BASE_URL` au build du frontend et ajouter l'origine de l'API à la directive CSP `connect-src`.

> [!IMPORTANT]
> Lire [SECURITY.md](SECURITY.md) pour le périmètre des protections avant toute mise en ligne de l'API.

## Structure du projet

```text
index.html                 Point d'entrée HTML
frontend/
  main.tsx, App.tsx        Application React / TypeScript
  pages/                   Une rubrique du guide par fichier
  components/              Fiches, portraits, effets, scène 3D (world-engine.ts)
  locales/                 Traductions fr.json et en.json
  *.css                    Styles, responsive et animations
public/
  data/                    Catalogue (catalog.json) et crédits d'images
  images/, fonts/          Visuels et polices (licences incluses)
backend/                   API Rust Axum, migrations, tests, Dockerfile
tools/check-data.mjs       Validation du catalogue
compose.yaml               Conteneurisation de l'API
VALIDATION.md              Journal des vérifications réalisées
```

## Qualité et limites

Le détail des contrôles (build, catalogue, API, affichage mobile et bureau) est consigné dans [VALIDATION.md](VALIDATION.md). Les stratégies ne sont pas testées en jeu, et aucun audit de pénétration ni test de charge n'a été effectué.

## Crédits et mentions

*Clair Obscur: Expedition 33* appartient à Sandfall Interactive / Kepler Interactive. Ce guide est un projet de fan **non affilié** au studio.

- Portraits et décors : site officiel du jeu. Aucune licence libre n'a été identifiée, conservez les crédits.
- Carte du Continent : capture publiée par GMTreks.
- Provenance détaillée : [`public/data/image-credits.json`](public/data/image-credits.json) et les fichiers `*-credits.json` voisins.
- Date de recherche et limites de couverture : disponibles dans le catalogue et affichées dans l'interface.

Projet de **Noam**.
