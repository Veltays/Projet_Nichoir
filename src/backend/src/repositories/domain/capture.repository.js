import OpenDB from "../../loaders/database.js";

const CaptureRepository = {
    getByDate(date) {
        return OpenDB().prepare(`
            SELECT c.*, (
                SELECT idEspece
                FROM Identifier
                WHERE idCapture = c.idCapture
                ORDER BY confiance_detection DESC, idEspece
                LIMIT 1
            ) AS idEspece
            FROM Capture c
            WHERE c.date_capture LIKE COALESCE(?, (
                SELECT substr(MAX(date_capture), 1, 7) FROM Capture
            )) || '%'
            ORDER BY c.date_capture DESC, c.idCapture DESC
        `).all(date);
    },
};

export default CaptureRepository;
