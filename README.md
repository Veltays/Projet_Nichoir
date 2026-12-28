# NestEye · Projet Nichoir

NestEye est un projet de nichoir connecté réalisé dans le cadre de SmartCities 2026–2027. L’objectif est de photographier les oiseaux lorsqu’un mouvement est détecté, tout en limitant la consommation de la batterie. L’interface web permet de parcourir les visites et d’identifier les espèces à partir des photos.

## Aperçu de l’interface

Les captures ci-dessous montrent l’application en fonctionnement, avec les visites d’exemple de la [base SQLite](src/backend/src/database/seeder.sql). L’interface est en anglais. Cliquez sur une image pour l’agrandir.

### Fiche d’une espèce

La fiche de la Mésange charbonnière (*Parus major*) réunit la classification, l’habitat, l’alimentation et les caractéristiques physiques. Le nom scientifique relie les données d’iNaturalist, de BirdFYI, de GBIF et de Wikipédia.

[![Fiche de la Mésange charbonnière avec sa classification et trois photos](documentation/captures/fiche.jpg)](documentation/captures/fiche.jpg)

### Parcourir les visites

| Galerie | Calendrier |
| --- | --- |
| [![Galerie des six espèces enregistrées](documentation/captures/galerie.jpg)](documentation/captures/galerie.jpg) | [![Calendrier de novembre 2026 avec les deux photos du 18 novembre](documentation/captures/calendrier.jpg)](documentation/captures/calendrier.jpg) |
| Chaque carte affiche la dernière photo de l’espèce, la date de capture, le score de confiance et le niveau de batterie enregistré. | Sélectionner une journée affiche les photos prises ce jour-là. Un clic sur une photo identifiée ouvre la fiche de l’espèce. |

### Consulter les observations et tester le modèle

| Carte et historique | Identification sur photo |
| --- | --- |
| [![Observations GBIF en Belgique et historique des trois visites de la Mésange charbonnière](documentation/captures/observations.jpg)](documentation/captures/observations.jpg) | [![Prédiction du modèle pour une photo de Rougegorge familier](documentation/captures/identification.jpg)](documentation/captures/identification.jpg) |
| La carte situe les observations publiques de GBIF en Belgique. L’historique sous la carte provient exclusivement de la base du nichoir. | Sur cette photo, le modèle propose le Rougegorge familier (*Erithacus rubecula*) avec un score de confiance de 93,04 %. L’utilisateur peut indiquer si la prédiction est juste. |

## Architecture

```text
Projet_Nichoir/
├── documentation/
│   ├── 3d/             # Dessin du nichoir
│   ├── Architecture/   # Schéma général du système
│   ├── captures/       # Captures d’écran de l’application
│   ├── consigne/       # Consignes et présentation du projet
│   ├── database/       # Modèle conceptuel des données
│   ├── datasheet/      # Fiches techniques des composants
│   ├── maquette/       # Maquettes de l’interface
│   └── schematic/      # Schémas électroniques et montage
└── src/
    ├── backend/        # API Express, base SQLite et appels aux services externes
    ├── firmware/       # Programme embarqué de l’ESP32 Timer-CAM
    ├── public/         # Interface web en HTML, CSS et JavaScript
    └── pytorch/        # Modèle de reconnaissance des espèces
```

Le [programme embarqué](src/firmware/esp32_TimerCam/src/main.cpp) lit le détecteur de mouvement et commande l’éclairage infrarouge. Le serveur fournit les données de visite à l’interface et transmet les photos à analyser au modèle PyTorch.

- [Présentation du projet](documentation/consigne/Présentation%20du%20projet.pdf)
- [Schéma d’architecture générale](documentation/Architecture/NestEye%20·%20Architecture%20générale.png)
- [Installation et utilisation du modèle PyTorch](src/pytorch/README.md)

## Crédits des captures

- Photos de la fiche sur iNaturalist — [Oscar Valencoso et Salomé Planas](https://www.inaturalist.org/photos/340613122) (CC BY-NC), [hedera.baltica](https://www.inaturalist.org/photos/452217076) (CC BY-SA) et [Antti Henttonen](https://www.inaturalist.org/photos/352663332) (CC BY-NC).
- Description — [Great tit, Wikipédia en anglais](https://en.wikipedia.org/wiki/Great_tit) ([CC BY-SA](https://creativecommons.org/licenses/by-sa/4.0/)). Habitat et caractéristiques — [BirdFYI](https://birdfyi.com/bird/great-tit/).
- Observations — [GBIF](https://www.gbif.org/). Fond de carte — [© les contributeurs d’OpenStreetMap](https://www.openstreetmap.org/copyright).
