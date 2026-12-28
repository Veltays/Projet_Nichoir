import { addBird, deleteBird, getAllBirds, getBirdById, updateBird } from "../services/bird.service.js";
import { sendError, sendSuccess } from "../core/response.js";
import { HTTP } from "../constants/domain/http.constantss.js";
import { INVALID_BIRD_ID } from "../constants/domain/ErrorConstant.js";
import { SQLITE_CONSTRAINT_FOREIGNKEY } from "../constants/domain/sql.constants.js";
import { getBirdId, getBirdName } from "../utils/parser/bird.parser.js";
import { getObservationCity } from "../services/bird-data.service.js";

export default {
    async listBirds(request, response) {
        const birds = await getAllBirds();
        return sendSuccess(response, birds, "Liste des oiseaux récupérée");
    },

    async getBirdById(request, response) {
        const id = getBirdId(request.params.id);
        if (!id) return sendError(response, INVALID_BIRD_ID, HTTP.BAD_REQUEST);

        const bird = await getBirdById(id);
        if (!bird) return sendError(response, "Oiseau non trouvé", HTTP.NOT_FOUND);
        return sendSuccess(response, bird, "Oiseau récupéré");
    },

    async getCity(request, response) {
        const id = getBirdId(request.params.id);
        const key = getBirdId(request.params.key);
        if (!id || !key) return sendError(response, "Identifiant invalide", HTTP.BAD_REQUEST);
        const bird = await getBirdById(id);
        if (!bird) return sendError(response, "Oiseau non trouvé", HTTP.NOT_FOUND);
        const point = bird.profile.observations?.find(o => o.key === key);
        return sendSuccess(response, await getObservationCity(point));
    },

    async addBird(request, response) {
        const name = getBirdName(request.body);
        if (!name) {
            return sendError(response, "Le nom de l’oiseau est requis", HTTP.BAD_REQUEST);
        }


        const bird = await addBird(name);

        classidfyBirdById(bird.id);

        return sendSuccess(response, bird, "Oiseau ajouté", HTTP.CREATED);
    },

    async updateBird(request, response) {
        const id = getBirdId(request.params.id);
        if (!id) return sendError(response, INVALID_BIRD_ID, HTTP.BAD_REQUEST);

        const name = getBirdName(request.body);
        if (!name) return sendError(response, "Le nom de l’oiseau est requis", HTTP.BAD_REQUEST);

        const bird = await updateBird(id, name);
        if (!bird) return sendError(response, "Oiseau non trouvé", HTTP.NOT_FOUND);
        return sendSuccess(response, bird, "Oiseau modifié");
    },

    async deleteBird(request, response) {
        const id = getBirdId(request.params.id);
        if (!id)
        {
            return sendError(response, INVALID_BIRD_ID, HTTP.BAD_REQUEST);
        }

        try {
            const deleted = await deleteBird(id);
            if (!deleted) return sendError(response, "Oiseau non trouvé", HTTP.NOT_FOUND);
            return sendSuccess(response, null, "Oiseau supprimé");
        } catch (error) {
            if (error.code === "ERR_SQLITE_ERROR" && error.errcode === SQLITE_CONSTRAINT_FOREIGNKEY) {
                return sendError(response, "Cet oiseau est lié à une capture", HTTP.CONFLICT);
            }

            throw error;
        }
    },
};
