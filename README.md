# L'Équipage Cycliste de Marsilly — app du club

App web des membres : agenda, résultats, sondages, boutique, profil, entraînement.
Site statique (GitHub Pages) + base Supabase. Aucun outil de build : les fichiers sont servis tels quels.

En ligne : https://bbellier.github.io/lequipagecyclistedemarsilly/
Aperçu sans base (données fictives) : ajouter `?demo` à l'adresse.

---

## 1. Arborescence

```
index.html            Squelette de la page (en-tête, onglets, barre du bas) + ordre de chargement
css/app.css           Tous les styles de l'app
js/lib/               Bibliothèques : client Supabase, faux Supabase pour ?demo
js/entrainement.js    Onglets Coach et Entraînement (module autonome)
js/01-config.js       Clés Supabase, version, état global (S)
js/02-outils.js       Fonctions communes ($, esc, toast, panneaux, fichiers, images)
js/03-contenus.js     Textes et blocs modifiables par le bureau (T, B, mode édition)
js/04-donnees.js      Chargement des données (charger, recharger)
js/05-connexion.js    Connexion par code e-mail
js/06-cartes.js       GPX, cartes, recherche de lieux
js/07-agenda.js       Onglet Agenda (évènements, parcours, participants)
js/08-resultats.js    Onglet Résultats (bilan, palmarès, ultras, photos)
js/09-sondages.js     Onglet Sondages
js/10-boutique.js     Onglet Boutique (articles, commandes, paiement)
js/11-profil.js       Onglet Profil (liens, documents, membres, e-mails du bureau)
js/12-guide.js        Droit à l'image, guide de l'app
js/13-partenaires.js  Partenaires
js/14-rendu.js        Thème, rendu général, clics
js/15-demarrage.js    Lancement de l'app
supabase/             Scripts SQL à exécuter dans Supabase
.github/workflows/    E-mails automatiques (rappels, messages du bureau, bilan entraînement)
img/                  Logos, fonds, icônes
```

Règle : **un fichier = un bloc**. Les fichiers sont chargés dans l'ordre des numéros ; une fonction peut appeler une fonction d'un autre fichier.

## 2. Données (Supabase)

| Bloc | Tables |
|---|---|
| Membres | `membres`, `profils`, `documents` |
| Agenda | `evenements`, `parcours`, `participations` |
| Résultats | `resultats`, `medias` |
| Sondages | `sondages`, `votes` |
| Boutique | `boutique`, `articles`, `commandes`, `commandes_suivi` |
| Profil / bureau | `liens`, `notes_bureau`, `notes_membres`, `partenaires`, `envois_libres` |
| Entraînement | `entrainement_athletes`, `objectifs`, `indisponibilites`, `seances`, `ressentis`, `reflexes_jours`, `demandes_seances`, `reglages_entrainement` |
| Textes | `contenus` |

Fichiers : stockage `club` (affiches, GPX, boutique), `medias`, `avatars`, `documents`.

## 3. Modifier les textes (bureau)

1. En-tête › ✎, ou Profil › « Modifier les textes de l'app ».
2. Les textes modifiables sont entourés de pointillés. Toucher un texte → le réécrire, le masquer, ou revenir à l'origine.
3. Les blocs (bilan, palmarès, carte du club, partenaires…) ont un bouton « Masquer » / « Réafficher ».
4. Barre du bas : toucher l'icône change d'onglet, toucher le nom le modifie.
5. « Terminer » pour quitter.

Rien n'est supprimé : un texte masqué se réaffiche en un clic. `**mot**` met en gras.

Mise en place : exécuter `supabase/contenus.sql` une fois.

## 4. Modèle de prépa (Coach)

Coach › **Modèle de prépa**. Tout ce que le générateur de plan utilise, avec les chiffres en clair :

| Carte | Contenu |
|---|---|
| Comment le plan est construit | Les 10 étapes, mises à jour avec les réglages |
| Volume et phases | Départ par niveau, pic, récup, phase spécifique, affûtage |
| Nombre de séances | Maximum par niveau, durée visée, durée minimale par sport |
| Répartition | Séance de qualité, sortie longue, triathlon, point faible, midi, renfo |
| Allures depuis la VMA | % VMA pour l'endurance et pour le 5 km |
| Séances de qualité par phase | La séance type de chaque phase, par sport |
| Lexique | Le mot affiché aux athlètes et son explication |
| Aides (?) | Le texte des boutons d'aide |

Règle des séances : **nombre = le plus petit de (jours dispo, maximum du niveau, temps ÷ durée visée)**, 3 minimum. Les jours en trop restent libres.
Exemple : 5 jours dispo, 4 h, intermédiaire → 4 séances.

Un changement vaut pour les prochains plans. Plan en cours : fiche de l'athlète › Enregistrer.
« Remettre le modèle d'origine » annule tout.

Stockage : `reglages_entrainement` (ligne `id = 1`, colonne `data` : `m` règles, `q` séances, `glo` lexique, `info` aides).

## 5. Tester

1. Lancer un serveur local à la racine : `python3 -m http.server`
2. Ouvrir `http://localhost:8000/?demo`
3. Bureau : `bbellier.perso@gmail.com` · Membre : `lea@exemple.fr` · Code : `123456`

Rien n'est enregistré en démo.

## 6. Mettre en ligne

1. Pousser sur `main` : GitHub Pages publie en 1 à 2 minutes.
2. Changer `VERSION` dans `js/01-config.js` : elle s'affiche en bas du Profil, pour vérifier que la nouvelle version est en ligne.

## 7. Ajouter un texte ou un bloc modifiable (code)

```js
// texte : clé unique, texte d'origine
`<h2>${T("profil.docs.titre","Mes documents")}</h2>`
// bloc entier : clé, html, nom affiché dans le bouton Masquer
B("bloc.palmares",renderPalmares(),"Palmarès")
```

Convention de clé : `onglet.element` (`nav.agenda`, `resultats.bilan.titre`, `bloc.partenaires`).
