# LivraisonSecure

Site pédagogique de réservation de livraison : HTML, CSS, JavaScript vanilla et Supabase.

## Fichiers

- `index.html` : page d'accueil.
- `reservation.html` : formulaire en deux étapes.
- `confirmation.html` : confirmation après insertion réussie.
- `admin.html` : espace de lecture des réservations, protégé par connexion Supabase.
- `style.css` : design responsive blanc, noir et rose.
- `app.js` : validation et insertion Supabase.
- `admin.js` : authentification et lecture des réservations.
- `supabase-config.js` : URL et clé publique du projet.
- `supabase.sql` : création de la table et règles RLS.

## 1. Créer le projet Supabase

1. Crée un projet sur https://supabase.com/.
2. Ouvre **SQL Editor** dans ton projet.
3. Copie tout le contenu de `supabase.sql`, colle-le et clique sur **Run**.
4. Ouvre **Project Settings > API** (ou **Data API** selon l'interface).
5. Copie le **Project URL** et la clé **publishable** (ou ancienne clé `anon`).

## 2. Connecter le site à Supabase

Ouvre `supabase-config.js` et remplace les deux valeurs d'exemple :

```js
export const SUPABASE_URL = "https://TON-PROJET.supabase.co";
export const SUPABASE_ANON_KEY = "TA_CLE_PUBLISHABLE_OU_ANON";
```

La clé publishable/anon est destinée à être utilisée dans le navigateur avec les règles RLS activées. **Ne mets jamais la clé `service_role` ou une clé secrète dans le frontend.**

## 3. Lancer le site

Les modules JavaScript et le client Supabase nécessitent un serveur local HTTP. N'ouvre pas directement les fichiers en `file://`.

Avec VS Code :
1. Ouvre le dossier `LivraisonSecure`.
2. Installe l'extension **Live Server** si nécessaire.
3. Clique droit sur `index.html` puis **Open with Live Server**.

Ou avec Python installé :

```bash
python -m http.server 5500
```

Puis ouvre http://localhost:5500.

## 4. Lire les réservations dans le site

Pour utiliser `admin.html` :
1. Dans Supabase, ouvre **Authentication > Users**.
2. Ajoute/crée un utilisateur administrateur avec son adresse e-mail et un mot de passe.
3. Ouvre `admin.html` via le même serveur local.
4. Connecte-toi avec ce compte : les réservations apparaîtront dans le tableau.

La politique SQL autorise les visiteurs anonymes à insérer des réservations, mais seuls les utilisateurs authentifiés peuvent les lire. N'active pas une politique de lecture publique.

## 5. Tester

1. Depuis l'accueil, clique sur « Réserver une livraison ».
2. Remplis tous les champs de l'étape 1 et clique sur « Continuer ».
3. Remplis tous les champs de l'étape 2 et clique sur « Sécuriser la livraison ».
4. Après l'insertion réussie, la page de confirmation s'affiche.
5. Connecte-toi à `admin.html` pour vérifier la lecture des données.

## Notes pédagogiques

- Les champs texte sont envoyés sans transformation applicative.
- `quantite` est une colonne entière et `date_livraison` une colonne de type date : PostgreSQL applique donc le type de stockage correspondant.
- `created_at` et `id` sont générés par la base.
- Il s'agit d'un formulaire de demande de livraison, pas d'un paiement ni d'un système logistique réel.
- Pour une mise en production, ajouter notamment anti-spam/rate limiting, vérification des demandes, politique de confidentialité et contrôles serveur.
