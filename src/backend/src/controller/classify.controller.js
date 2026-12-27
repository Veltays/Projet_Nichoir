import { classifyBirdById, classifyUpload } from "../services/bird-classification.service.js";
import { sendError, sendSuccess } from "../core/response.js";
import { HTTP } from "../constants/domain/http.constantss.js";
import { INVALID_BIRD_ID } from "../constants/domain/ErrorConstant.js";
import { getBirdId } from "../utils/parser/bird.parser.js";

export default {
    async classifyUpload(request, response) {
        const bytes = request.body;
        if (!Buffer.isBuffer(bytes) || !bytes.length) {
            return sendError(response, "Envoyez une image JPEG, PNG ou WebP.", 415);
        }

        try {
            const result = await classifyUpload(bytes);

            if (!result) {
                return sendError(response, "Image illisible ou non prise en charge.", 422);
            }

            return sendSuccess(response, result);
        } catch {
            const message = "Le modèle est indisponible. Réessayez dans un instant.";
            return sendError(response, message, 503);
        }
    },

    async classifyBirdById(request, response) {
        const id = getBirdId(request.params.id);
        if (!id) return sendError(response, INVALID_BIRD_ID, HTTP.BAD_REQUEST);

        const result = await classifyBirdById(id);
        if (!result) return sendError(response, "Oiseau ou image introuvable", HTTP.NOT_FOUND);
        return sendSuccess(response, result);
    },
};
