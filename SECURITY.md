# Protections et périmètre

L’API est un service de consultation de données publiques. Ce dépôt ne revendique aucune garantie de sécurité absolue ni audit indépendant.

## Protections présentes
- Rust sans bloc unsafe dans le code applicatif.
- Catalogue JSON embarqué à la compilation : aucune lecture de fichier dérivée d’une requête.
- GET / HEAD seulement, OPTIONS pour CORS. Aucune route d’écriture, connexion utilisateur, SQL ou upload.
- Identifiants ASCII validés après décodage, liste fermée des collections.
- Recherche limitée à 100 caractères, pagination à 100 résultats, offset maximum 10 000.
- Rejet des paramètres inconnus, URI > 2 048 octets, requêtes avec corps.
- Débit global borné : 120 requêtes en rafale, récupération de 40 requêtes/seconde ; 32 traitements concurrents maximum. Aucune table d’IP pouvant grossir sans limite.
- Délai de traitement de 5 secondes ; en-têtes API nosniff, CSP restrictive, Referrer-Policy, X-Frame-Options et Permissions-Policy.
- CORS limité à FRONTEND_ORIGIN, sans cookies ni credentials ; HTTPS obligatoire en mode production.
- Docker sans privilèges, utilisateur non-root, système de fichiers en lecture seule, limites mémoire/CPU/PID.
- Réact échappe les textes ; les liens des fiches sont filtrés sur HTTPS.

## Déploiement
Mettre un reverse proxy TLS devant l’API : terminaison HTTPS, HSTS et limitation par IP au niveau du proxy. Le serveur ne fait pas confiance à X-Forwarded-For. Le budget global protège le processus mais ne constitue pas une protection DDoS complète.

Le frontend destiné à Sites est autonome ; le serveur Rust est fourni séparément. Pour relier les deux, héberger l’API, définir VITE_API_BASE_URL au build frontend, autoriser son origine exacte dans connect-src et configurer FRONTEND_ORIGIN sur le serveur.

Le fichier public/_headers exprime la politique attendue pour un hébergeur qui le prend en charge. Vérifier les en-têtes effectivement servis après tout changement d’hébergement. Ne pas supprimer les règles d’authentification injectées par l’hébergeur privé.

## Vérification
cargo test --locked --manifest-path backend/Cargo.toml

Les tests couvrent la réponse catalogue, les identifiants, les origines, l’interdiction d’écriture, les paramètres invalides, la pagination, le budget de requêtes et les en-têtes d’erreur.

Avant une exploitation publique durable : maintenir les dépendances, exécuter cargo audit et contrôler les versions de l’image de base. Aucun test de charge ni audit de pénétration n’a été effectué.

