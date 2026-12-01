-- @conn Nesteys
PRAGMA foreign_keys = ON;

BEGIN TRANSACTION;

INSERT INTO MesureBatterie (idMesure, date_mesure, niveau_batterie) VALUES
    (1, '2026-11-18 08:14:32', 98),
    (2, '2026-11-18 10:37:05', 97),
    (3, '2026-11-19 09:02:48', 95),
    (4, '2026-11-20 11:21:16', 92),
    (5, '2026-11-21 08:43:51', 89),
    (6, '2026-11-21 14:06:27', 88),
    (7, '2026-11-23 09:28:03', 82),
    (8, '2026-11-24 13:15:44', 78),
    (9, '2026-11-25 08:56:12', 74),
    (10, '2026-11-27 10:48:36', 68),
    (11, '2026-11-28 11:32:19', 64),
    (12, '2026-11-28 15:04:58', 63);

INSERT INTO Espece (idEspece, Nom_Commun) VALUES
    (1, 'Mésange charbonnière'),
    (2, 'Mésange bleue'),
    (3, 'Rougegorge familier'),
    (4, 'Moineau domestique'),
    (5, 'Sittelle torchepot'),
    (6, 'Troglodyte mignon');

INSERT INTO Capture (idCapture, date_capture, image_path, idMesure) VALUES
    (1, '2026-11-18 08:14:32', '/assets/image/seeder-data-01-mesange-charbonniere.jpg', 1),
    (2, '2026-11-18 10:37:05', '/assets/image/seeder-data-02-mesange-bleue.jpg', 2),
    (3, '2026-11-19 09:02:48', '/assets/image/seeder-data-03-rougegorge-familier.jpg', 3),
    (4, '2026-11-20 11:21:16', '/assets/image/seeder-data-04-moineau-domestique.jpg', 4),
    (5, '2026-11-21 08:43:51', '/assets/image/seeder-data-05-mesange-charbonniere.jpg', 5),
    (6, '2026-11-21 14:06:27', '/assets/image/seeder-data-06-sittelle-torchepot.jpg', 6),
    (7, '2026-11-23 09:28:03', '/assets/image/seeder-data-07-mesange-bleue.jpg', 7),
    (8, '2026-11-24 13:15:44', '/assets/image/seeder-data-08-troglodyte-mignon.jpg', 8),
    (9, '2026-11-25 08:56:12', '/assets/image/seeder-data-09-rougegorge-familier.jpg', 9),
    (10, '2026-11-27 10:48:36', '/assets/image/seeder-data-10-moineau-domestique.jpg', 10),
    (11, '2026-11-28 11:32:19', '/assets/image/seeder-data-11-sittelle-torchepot.jpg', 11),
    (12, '2026-11-28 15:04:58', '/assets/image/seeder-data-12-mesange-charbonniere.jpg', 12);

INSERT INTO Identifier (idCapture, idEspece, confiance_detection) VALUES
    (1, 1, 98.4),
    (2, 2, 96.7),
    (3, 3, 97.9),
    (4, 4, 93.8),
    (5, 1, 95.6),
    (6, 5, 94.2),
    (7, 2, 98.1),
    (8, 6, 88.6),
    (9, 3, 92.4),
    (10, 4, 95.1),
    (11, 5, 91.3),
    (12, 1, 97.2);

COMMIT;
