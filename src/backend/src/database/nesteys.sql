-- @conn Nesteys
PRAGMA foreign_keys = ON;

CREATE TABLE MesureBatterie (
    idMesure INTEGER PRIMARY KEY,
    date_mesure TEXT NOT NULL,
    niveau_batterie INTEGER NOT NULL CHECK (niveau_batterie BETWEEN 0 AND 100)
);

CREATE TABLE Capture (
    idCapture INTEGER PRIMARY KEY,
    date_capture TEXT NOT NULL,
    image_path TEXT NOT NULL,
    idMesure INTEGER NOT NULL UNIQUE,
    FOREIGN KEY (idMesure) REFERENCES MesureBatterie(idMesure)
);

CREATE TABLE Espece (
    idEspece INTEGER PRIMARY KEY,
    Nom_Commun TEXT NOT NULL
);

CREATE TABLE Identifier (
    idCapture INTEGER NOT NULL,
    idEspece INTEGER NOT NULL,
    confiance_detection REAL CHECK (confiance_detection BETWEEN 0 AND 100),
    PRIMARY KEY (idCapture, idEspece),
    FOREIGN KEY (idCapture) REFERENCES Capture(idCapture),
    FOREIGN KEY (idEspece) REFERENCES Espece(idEspece)
);
