import { classifyBirdById } from "../services/bird-classification.service.js";
import { sendError, sendSuccess } from "../core/response.js";
import { HTTP } from "../constants/domain/http.constantss.js";
import { INVALID_BIRD_ID } from "../constants/domain/ErrorConstant.js";
import { getBirdId } from "../utils/parser/bird.parser.js";

export default {
    async classifyBirdById(request, response) {
        const id = getBirdId(request.params.id);
        if (!id) return sendError(response, INVALID_BIRD_ID, HTTP.BAD_REQUEST);

        const result = await classifyBirdById(id);
        if (!result) return sendError(response, "Oiseau ou image introuvable", HTTP.NOT_FOUND);
        return sendSuccess(response, result);
    },
};
