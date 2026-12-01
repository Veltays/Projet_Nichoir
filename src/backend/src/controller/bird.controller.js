import { addBird, deleteBird, getAllBirds, getBirdById, updateBird } from "../services/bird.service.js";
import { sendError, sendSuccess } from "../core/response.js";

const SQLITE_CONSTRAINT_FOREIGNKEY = 787;

function getBirdName(body) {
    const name = body?.name ?? body?.Nom_Commun;
    return typeof name === "string" ? name.trim() : "";
}

class BirdController {
    async listBirds(request, response) {
        const birds = await getAllBirds();
        return sendSuccess(response, birds, "Liste des oiseaux récupérée");
    }

    async getBirdById(request, response) {
        const bird = await getBirdById(request.birdId);
        if (!bird) {
            return sendError(response, "Oiseau non trouvé", 404);
        }

        return sendSuccess(response, bird, "Oiseau récupéré");
    }

    async addBird(request, response) {
        const name = getBirdName(request.body);
        if (!name) {
            return sendError(response, "Le nom de l’oiseau est requis", 400);
        }

        const bird = await addBird(name);
        return sendSuccess(response, bird, "Oiseau ajouté", 201);
    }

    async updateBird(request, response) {
        const name = getBirdName(request.body);
        if (!name) {
            return sendError(response, "Le nom de l’oiseau est requis", 400);
        }

        const bird = await updateBird(request.birdId, name);
        if (!bird) {
            return sendError(response, "Oiseau non trouvé", 404);
        }

        return sendSuccess(response, bird, "Oiseau modifié");
    }

    async deleteBird(request, response) {
        try {
            const deleted = await deleteBird(request.birdId);
            if (!deleted) {
                return sendError(response, "Oiseau non trouvé", 404);
            }

            return sendSuccess(response, null, "Oiseau supprimé");
        } catch (error) {
            if (error.code === "ERR_SQLITE_ERROR" && error.errcode === SQLITE_CONSTRAINT_FOREIGNKEY) {
                return sendError(response, "Cet oiseau est lié à une capture", 409);
            }

            throw error;
        }
    }
}

export default new BirdController();
