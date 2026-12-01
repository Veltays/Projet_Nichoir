import { HTTP } from "../constants/domain/http.constantss.js";
import { sendError, sendSuccess } from "../core/response.js";
import { getCaptures } from "../services/capture.service.js";

export default {
    listCaptures(request, response) {
        const { date } = request.query;
        if (date !== undefined && (typeof date !== "string" ||
            !/^\d{4}-(0[1-9]|1[0-2])(?:-(0[1-9]|[12]\d|3[01]))?$/.test(date))) {
            return sendError(response, "Date de capture invalide", HTTP.BAD_REQUEST);
        }

        return sendSuccess(response, getCaptures(date ?? null));
    },
};
