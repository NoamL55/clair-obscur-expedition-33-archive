# API Rust et base MySQL

La configuration locale utilise MAMP MySQL `127.0.0.1:8889`, base `clairobscurproject`. phpMyAdmin est un outil d’administration ; le backend Rust se connecte directement à MySQL, sans passer par PHP.

## État local

Le catalogue est importé dans deux tables :

- `archive_catalog_entries` : 463 fiches, avec collection, identifiant, ordre d’affichage et contenu JSON.
- `archive_catalog_metadata` : métadonnées et sources du catalogue.

Le compte enregistré dans `backend/.env` possède uniquement SELECT sur ces deux tables, depuis localhost. Son mot de passe reste dans ce fichier local, exclu du code distribué et du ZIP. Le compte administrateur MAMP n’est pas utilisé par le serveur en fonctionnement.

## Démarrer

Depuis la racine du projet, avec Rust installé :

```sh
cargo run --locked --manifest-path backend/Cargo.toml
```

Le programme charge automatiquement `backend/.env` (ou `.env` depuis le dossier backend). Les variables déjà définies dans le processus ont priorité. Un autre fichier peut être sélectionné avec `--env-file chemin`.

Dans cet espace de travail Windows, `tools/start-backend.ps1` peut également utiliser la chaîne Rust locale déjà installée dans le dossier de travail voisin.

API locale : `http://127.0.0.1:18083`.

- `/health` : processus actif.
- `/ready` : connexion MySQL disponible et source des données (`mysql` ou `embedded`).
- `/api/catalog` : catalogue complet.
- `/api/pictos?q=painted&limit=20&offset=0` : recherche bornée.
- `/api/pictos/painted-power` : fiche par identifiant.
- Les mêmes routes fonctionnent pour `characters`, `builds`, `bosses`, `enemies`, `towerTrials`, `tips`, `bossIndex`.

Le catalogue est chargé depuis la base au démarrage, validé et rafraîchi toutes les 30 secondes. Une modification invalide est rejetée ; le dernier catalogue valide reste disponible. Rechargez le site après une modification dans phpMyAdmin. Les requêtes API sont en lecture seule ; aucune route d’administration SQL n’est exposée.

## Installer une nouvelle base

1. Créer une base vide dans MySQL et un fichier privé à partir de `backend/.env.example`.
2. Pour l’initialisation seulement, renseigner un compte ayant CREATE, SELECT et INSERT sur cette base.
3. Lancer `cargo run --locked --manifest-path backend/Cargo.toml -- --init-db`.
4. Configurer ensuite un compte de consultation dédié, avec SELECT uniquement sur les deux tables ci-dessus.
5. Lancer `cargo run --locked --manifest-path backend/Cargo.toml -- --check-db` pour vérifier la lecture.

La création des tables est additive. L’import refuse de remplacer un catalogue déjà rempli. Les données sont insérées dans une transaction ; aucun DROP ou DELETE n’est utilisé. Le schéma est dans `migrations/001_catalog.sql`. Ne relancez pas l’import sur la base locale déjà préparée.

## Vérifier

```sh
cargo test --locked --manifest-path backend/Cargo.toml
cargo test --locked --manifest-path backend/Cargo.toml --test mysql -- --ignored
```

Le second test utilise votre base configurée, lit les données puis vérifie qu’un UPDATE sans ligne cible est refusé au compte de consultation. Il ne modifie aucune fiche.

## Production

MAMP reste un environnement de développement local. Pour une mise en ligne, utiliser un serveur MySQL maintenu, un compte dédié, des sauvegardes protégées et une connexion TLS dont le certificat est vérifié. Le backend impose `VerifyIdentity` en production et pour les hôtes distants ; `MYSQL_SSL_CA` permet de définir une autorité privée. Il ne faut pas exposer phpMyAdmin ou MySQL directement au public.

Le conteneur fourni attend les variables MySQL et une origine frontend HTTPS exactes. La configuration MySQL locale ne constitue pas une configuration Docker de production. La publication du site et le choix de l’hébergeur restent à définir.
