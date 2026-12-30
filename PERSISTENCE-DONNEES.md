# Sauvegarde permanente des blindtests (local)

Les blindtests sont stockés côté serveur dans `server/data/blindtests.json`. Ce fichier est hors du dossier `dist/` généré par Vite : `npm run build` ne le supprime ni ne le remplace.

Le serveur crée automatiquement le fichier s'il n'existe pas. Pour conserver l'historique lors d'une mise à jour du code, remplace les fichiers de l'application sans supprimer le dossier `server/data/` ni son fichier `blindtests.json`.

Pour une sauvegarde de sécurité, copie régulièrement `server/data/blindtests.json` ailleurs (par exemple `backups/blindtests-AAAA-MM-JJ.json`).

En local, les données restent sur le disque de cette machine. Pour une sauvegarde réellement persistante en hébergement, configure `DATA_DIR` vers un volume/disque persistant : un stockage éphémère peut être réinitialisé lors d'un redéploiement.
