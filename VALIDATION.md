# Refonte du 1er octobre 2026

- TypeScript et build Vite : réussis. Application principale 239 ko / 75 ko gzip ; module 3D séparé 539 ko / 135 ko gzip. Avertissement de taille pour le module Three.js, déjà chargé par import dynamique.
- Catalogue : contrôle des 6 personnages, 12 builds, 210 Pictos et 33 épreuves réussi.
- Génération HTML côté serveur : les 7 composants de rubrique (personnages, Pictos, atlas, boss, bestiaire, astuces et réseaux) se rendent sans erreur ; les commandes du Playground sont présentes.
- Les 4 destinations de Réseaux correspondent exactement aux identifiants ou URL transmis par le propriétaire. Aucun abonnement, message ou accès au serveur Discord n’a été effectué.
- Aperçu local : HTTP 200 pour la page, le module App et le nouveau décor ; API Rust /health : HTTP 200.
- Nouveau décor original généré, inspecté puis optimisé en WebP ; provenance ajoutée aux crédits.
- Revue de code : composants React, nettoyage des écouteurs/animations/ressources GPU, clavier natif pour les boutons, dialogues modaux et mode Calme.

Limite de cette révision : la politique du navigateur a refusé l’accès automatisé à l’aperçu. Les nouveaux rendus bureau/mobile et interactions WebGL n’ont donc pas été vérifiés dans le navigateur. Les contrôles visuels ci-dessous concernent la version précédente uniquement. Le mini-jeu de parade reste à vérifier manuellement au clavier et au toucher.

# Vérifications réalisées le 30 septembre 2026

- TypeScript : compilation sans erreur.
- Vite : build de production réussi (bundle JavaScript ~224 ko, ~70 ko compressé).
- Catalogue : 210 Pictos, 6 personnages, 12 builds, 33 épreuves. Références, identifiants uniques et images validés.
- API Rust : compilation native réussie ; 5 tests d’intégration réussis.
- API en fonctionnement : HTTP 200, 210 Pictos et 152 rencontres dans le catalogue ; en-têtes nosniff et CSP présents.
- Navigateur : chargement depuis l’API Rust confirmé ; recherche Cheater ; ouverture de fiche Picto ; Simon et sa variante ; répartition sans doublon ; atlas chargé et zoom à 150 %.
- Affichage contrôlé en format mobile et en format bureau 1440 px. Aucun débordement horizontal de la page constaté sur mobile ; la navigation est défilable.

La conteneurisation Docker est fournie mais n’a pas été exécutée ici. Les stratégies ne sont pas testées dans le jeu. Aucun audit de pénétration ni test de charge n’a été effectué.

## Ajout Fleurs — 2 décembre 2026

- Route `#fleurs`, entrée du menu et rubrique indépendante du chargement de l’API du catalogue.
- 10 fiches FR/EN transcrites et adaptées du PDF fourni : tailles, couleurs, intérêt, culture et références d’origine.
- 10 photographies extraites du PDF, avec document original consultable et crédit jardin_bota_geek dans la rubrique et les mentions légales.
- Réseaux du contributeur : liens demandés à l’utilisateur, non inventés ; configuration centralisée dans `frontend/components/BotanicalCredit.tsx`.
- TypeScript et build Vite réussis. Vérification du rendu React côté serveur en français et anglais : 10 fiches, recherche ciblée, résultat vide, crédit dans les mentions ; ressources locales présentes.
- Pas de contrôle visuel dans le navigateur pour cette modification ; les restrictions de navigateur précédemment rencontrées restent applicables. Aucune nouvelle publication Sites effectuée.
