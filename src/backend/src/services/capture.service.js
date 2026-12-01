import CaptureRepository from "../repositories/domain/capture.repository.js";

export function getCaptures(date) {
    return CaptureRepository.getByDate(date);
}
