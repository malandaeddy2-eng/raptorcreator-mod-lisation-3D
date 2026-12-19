# Atelier 3D — appli Android + mises à jour automatiques

L’application est une page web (`web/app.html`) emballée dans une APK avec Capacitor.
L’APK contient une **coque** (`web/index.html`) qui, à chaque lancement et dès que la connexion revient,
vérifie ton dépôt GitHub. Tu n’as donc **plus besoin de réinstaller** l’appli pour chaque modification.

## Mise en place (une seule fois)

1. **Crée un dépôt GitHub** (public : c’est ce qui permet à GitHub Pages d’être gratuit) et envoie-y tout le contenu de ce dossier
   (dossier `.github` compris), sur la branche `main`.
2. **Active GitHub Pages** : *Settings → Pages → Source : GitHub Actions*.
   Puis *Actions → « Publier la mise à jour » → Run workflow* pour publier la première version.
3. **Choisis un mot de passe long** (16 caractères minimum, que tu gardes précieusement), puis
   *Settings → Secrets and variables → Actions → New repository secret* :
   nom `KEY_PASSPHRASE`, valeur = ton mot de passe.
4. *Actions → « 1 · Créer la clé de signature » → Run workflow*. À faire **une seule fois** : la clé est
   enregistrée dans le dépôt (`signing/atelier.p12`), protégée par ton mot de passe. Ne la recrée jamais :
   Android refuse d’installer par-dessus une APK signée avec une autre clé.
5. *Actions → « 2 · Construire l’APK » → Run workflow*. Au bout de quelques minutes, l’APK est dans l’onglet **Releases**.
   Installe-la sur ton téléphone (autorise « sources inconnues » si Android le demande).

## Faire une mise à jour (tous les jours, sans réinstaller)

1. Modifie `web/app.html` (ou demande-moi la modification) et enregistre-la (*commit*) sur `main`.
2. GitHub publie automatiquement la nouvelle version (workflow « Publier la mise à jour », ~1 à 3 minutes).
3. Sur le téléphone, la version est cherchée au lancement de l’appli, au retour de la connexion, et quand tu touches
   le petit numéro de version sous le titre. Elle est téléchargée en arrière-plan, puis s’applique **au lancement suivant**
   (ou tout de suite si tu touches « Redémarrer maintenant »). Aucun numéro à modifier : il augmente tout seul à chaque commit.
4. Pour changer le numéro affiché (`v1.2.0`), modifie `web/version.json`.

## Ce qui protège tes créations

- Une mise à jour est **vérifiée** (empreinte SHA-256 du manifeste) puis **essayée à blanc** dans un cadre caché,
  sans toucher à tes données, avant d’être acceptée. Si elle ne démarre pas, elle est refusée et jamais retentée.
- Au moment de l’appliquer, tes créations sont **copiées en sauvegarde** (les 5 dernières sont gardées).
- Si une version acceptée échoue quand même au démarrage (15 s), l’appli **revient seule à la version précédente**
  et affiche un message. Tes créations restent dans le même espace de stockage : elles ne sont jamais supprimées par une mise à jour.
- Hors ligne ou GitHub injoignable : l’appli démarre normalement avec la version déjà installée.
- Les anciennes sauvegardes restent lisibles : si tu changes le format d’enregistrement, garde la lecture de l’ancien format
  (c’est déjà le cas depuis la version 1).

## Ce qui demande une nouvelle APK (étape 5 de nouveau)

Un changement natif : nouvelle permission, nouveau plugin Capacitor, icône, nom de l’appli.
Si tu mets `"minShell": 2` dans `web/version.json`, les anciennes APK ignorent cette mise à jour et le signalent.
Installe toujours la nouvelle APK **par-dessus** l’ancienne : tes créations sont conservées.

## Dépannage

- *Pas de mise à jour ?* Vérifie que le workflow « Publier la mise à jour » est vert, puis ouvre
  `https://TON-PSEUDO.github.io/TON-DEPOT/manifest.json` dans le navigateur. GitHub peut mettre ~10 minutes à rafraîchir son cache.
- *Retrouver une sauvegarde :* depuis un ordinateur connecté au téléphone (chrome://inspect), `AtelierShell.listBackups()` puis
  `AtelierShell.restoreBackup("nom")`.
- *« La clé existe déjà » :* c’est normal, ne la recrée pas.

## Contenu

`web/` appli + coque + three.js · `scripts/` assemblage, version Android, signature · `.github/workflows/` publication, clé, APK.
