# PyTorch · Projet Nichoir

Ce module identifie l’espèce d’un oiseau à partir d’une photo. Il utilise un modèle MobileNetV3 Small préentraîné, dont seule la dernière couche est réentraînée sur les espèces du projet.

## Installation

Depuis la racine du dépôt, se placer dans `src/pytorch` et installer les dépendances dans son environnement Python.

```powershell
cd src/pytorch
python -m pip install torch torchvision pillow
```

Les scripts choisissent CUDA si PyTorch le détecte, sinon ils utilisent le processeur. Pour installer une version adaptée à sa carte graphique, utiliser le [sélecteur d’installation de PyTorch](https://docs.pytorch.org/get-started/).

## Classer une photo

Le modèle fourni dans `models/best_model.pth` permet de faire une prédiction dès l’installation. Depuis `src/pytorch`, lancer par exemple cette commande sur une photo du projet.

```powershell
python src/predict.py "../public/assets/image/seeder-data-12-mesange-charbonniere.jpg"
```

Exemple de résultat

```json
{"species": "Parus major", "confidence": 0.6702}
```

`species` contient le nom scientifique de l’espèce prédite. `confidence` est le score du modèle, compris entre 0 et 1.

## Lancer le worker

Depuis `src/pytorch`, démarrer le worker avec

```powershell
python src/worker.py
```

Le worker charge le modèle une fois, puis lit un chemin d’image par ligne sur l’entrée standard (UTF-8). Dans le terminal, saisir un chemin sans guillemets, par exemple `../public/assets/image/seeder-data-12-mesange-charbonniere.jpg`. Les chemins relatifs partent de `src/pytorch`, quel que soit le dossier de lancement.

Chaque chemin reçoit une ligne JSON sur la sortie standard, dans l’ordre d’arrivée. La réponse contient `species` et `confidence`, ou un champ `error` si l’image ne peut pas être traitée. Le worker passe ensuite au chemin suivant et s’arrête quand l’entrée standard est fermée.

## Préparer le dataset

Le dataset complet reste en local et est ignoré par Git. Pour entraîner le modèle, placer les images dans `dataset/curated_50/`, avec un sous-dossier par espèce dans chaque jeu.

```text
dataset/curated_50/
├── train/
│   └── Parus major/
│       └── photo.jpg
├── val/
│   └── Parus major/
│       └── photo.jpg
└── test/
    └── Parus major/
        └── photo.jpg
```

Utiliser les noms scientifiques de [`src/data/species.py`](src/data/species.py) pour les sous-dossiers. Les dossiers `train` et `val` doivent contenir les mêmes espèces. `test` est réservé à une évaluation séparée.

Pour compter les images d’entraînement et de validation par espèce, lancer

```powershell
python src/analyze_dataset.py
```

## Entraîner le modèle

```powershell
python src/main.py
```

Les paramètres se règlent dans [`src/core/config.py`](src/core/config.py). Par défaut, le script utilise 20 époques, des lots de 32 images et un taux d’apprentissage de 0,001.

Au premier lancement, TorchVision télécharge les poids préentraînés si ceux-ci sont absents du cache. Le script affiche la perte et la précision à chaque époque. Il enregistre le meilleur modèle d’après la précision sur `val` dans `models/best_model.pth`. Copier ce fichier avant de relancer l’entraînement pour garder le modèle actuel.

## Organisation

- `src/data/` charge les images et sélectionne les espèces.
- `src/preprocessing/` prépare les images. Les étapes sont décrites dans le [README du pipeline](src/preprocessing/pipeline/README.md).
- `src/modeling/` construit le modèle MobileNetV3 Small.
- `src/training/` gère l’entraînement, la validation et la sauvegarde du modèle.
