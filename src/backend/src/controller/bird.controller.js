import { getAllBirds } from "../services/bird.service.js";
import { sendSuccess,sendError } from "../core/response.js";



class BirdController {
    async listBirds(response) {
        try {
            const birds = await getAllBirds();

            return sendSuccess(response, birds, "Liste des oiseaux récupérée");
        } catch (error) {
            return sendError(error);
        }
    }



    async getBirdById(request, response, next) {
        try {
            const { id } = request.params;
            const bird = await getBirdById(id);
            
            if (!bird) {
                return sendError(response, "Oiseau non trouvé", 404);
            }
            return sendSuccess(response, bird, "Oiseau récupéré");
        } catch (error) {
            return sendError(error);
        }

    }



    async addBird(request, response, next) {
}

export default new BirdController();

