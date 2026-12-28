import OpenDB from "../../loaders/database.js";

const BirdRepository = {
    async create(Nom_Commun) {
        const db = OpenDB();
        return db.prepare("INSERT INTO Espece (Nom_Commun) VALUES (?) RETURNING *").get(Nom_Commun);
    },

    async getAll() {
        const db = OpenDB();
        return db.prepare(`
            SELECT e.*, c.image_path, c.date_capture, i.confiance_detection, m.niveau_batterie
            FROM Espece e
            LEFT JOIN Capture c ON c.idCapture = (
                SELECT c2.idCapture FROM Identifier i2
                JOIN Capture c2 ON c2.idCapture = i2.idCapture
                WHERE i2.idEspece = e.idEspece
                ORDER BY c2.date_capture DESC, c2.idCapture DESC LIMIT 1
            )
            LEFT JOIN Identifier i ON i.idCapture = c.idCapture AND i.idEspece = e.idEspece
            LEFT JOIN MesureBatterie m ON m.idMesure = c.idMesure
            ORDER BY e.idEspece
        `).all();
    },

    async getById(idEspece) {
        const db = OpenDB();
        const bird = db.prepare("SELECT * FROM Espece WHERE idEspece = ?").get(idEspece);
        if (bird) {
            bird.captures = await BirdRepository.getCaptures(idEspece);
            bird.images = bird.captures.map(capture => capture.image_path);
        }
        return bird;
    },

    async getCaptures(idEspece) {
        const db = OpenDB();
        return db.prepare(`
            SELECT c.image_path, c.date_capture, i.confiance_detection
            FROM Identifier i
            JOIN Capture c ON c.idCapture = i.idCapture
            WHERE i.idEspece = ?
            ORDER BY c.date_capture DESC, c.idCapture DESC
        `).all(idEspece);
    },

    async getByName(Nom_Commun) {
        const db = OpenDB();
        return db.prepare("SELECT * FROM Espece WHERE Nom_Commun = ? ORDER BY idEspece").get(Nom_Commun);
    },

    async update(idEspece, Nom_Commun) {
        const db = OpenDB();
        const bird = db.prepare("UPDATE Espece SET Nom_Commun = ? WHERE idEspece = ? RETURNING *").get(Nom_Commun, idEspece);
        return { idEspece, updated: Boolean(bird), bird };
    },

    async delete(idEspece) {
        const db = OpenDB();
        const result = db.prepare("DELETE FROM Espece WHERE idEspece = ?").run(idEspece);
        return { deleted: result.changes > 0 };
    },
};

export default BirdRepository;
