import OpenDB from "../../loaders/database.js";

const BirdRepository = {
    async create(Nom_Commun) {
        const db = OpenDB();
        return db.prepare("INSERT INTO Espece (Nom_Commun) VALUES (?) RETURNING *").get(Nom_Commun);
    },

    async getAll() {
        const db = OpenDB();
        return db.prepare(`
            SELECT e.*, (
                SELECT c.image_path
                FROM Identifier i
                JOIN Capture c ON c.idCapture = i.idCapture
                WHERE i.idEspece = e.idEspece
                ORDER BY c.date_capture DESC, c.idCapture DESC
                LIMIT 1
            ) AS image_path
            FROM Espece e
            ORDER BY e.idEspece
        `).all();
    },

    async getById(idEspece) {
        const db = OpenDB();
        const bird = db.prepare("SELECT * FROM Espece WHERE idEspece = ?").get(idEspece);
        if (bird) {
            bird.images = await BirdRepository.getImagePaths(idEspece);
        }
        return bird;
    },

    async getImagePaths(idEspece) {
        const db = OpenDB();
        const captures = db.prepare(`
            SELECT c.image_path
            FROM Identifier i
            JOIN Capture c ON c.idCapture = i.idCapture
            WHERE i.idEspece = ?
            ORDER BY c.date_capture DESC, c.idCapture DESC
        `).all(idEspece);
        return captures.map(capture => capture.image_path);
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
