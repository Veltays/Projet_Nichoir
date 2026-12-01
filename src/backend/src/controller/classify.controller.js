import { addBird, deleteBird, getAllBirds, getBirdById, updateBird } from "../services/bird.service.js";
import { sendError, sendSuccess } from "../core/response.js";
import { HTTP } from "../constants/domain/http.constantss.js";
import { INVALID_BIRD_ID } from "../constants/domain/ErrorConstant.js";
import { SQLITE_CONSTRAINT_FOREIGNKEY } from "../constants/domain/sql.constants.js";
import { getBirdId, getBirdName } from "../utils/parser/bird.parser.js";

export default {
    async classidfyBirdById(request, response) {
        const birds = await getAllBirds();

        //
        
        
        return sendSuccess(response, birds, "Liste des oiseaux récupérée");
    },

 
};
