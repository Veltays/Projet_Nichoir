import { ClassifyImage } from "../api/api.js";
import {
    RenderPhoto,
    RenderPrediction,
    RenderStatus,
    RenderSummary,
    ResetPhoto
} from "../render/dashboard.js";

const trials = [];
const imageTypes = ["image/jpeg", "image/png", "image/webp"];
const maxSize = 8 * 1024 * 1024;

function SetLoading(main, loading) {
    const controls = main.querySelectorAll("input, .examples button, #reset");

    for (const control of controls) {
        control.disabled = loading;
    }
}

async function LoadExample(button) {
    const image = button.querySelector("img");
    const response = await fetch(image.src);
    if (!response.ok) throw new Error("Exemple indisponible.");

    return response.blob();
}

async function AnalyzePhoto(main, file, example) {
    if (main.querySelector("input").disabled) return;

    ResetPhoto(main);
    SetLoading(main, true);
    RenderStatus(main, "Analyse en cours… Le premier chargement peut prendre quelques secondes.");

    try {
        if (example) {
            file = await LoadExample(example);
        }

        if (!file || !imageTypes.includes(file.type) || !file.size || file.size > maxSize) {
            RenderStatus(main, "Choisissez une seule photo JPEG, PNG ou WebP de 8 Mo maximum.");
            return;
        }

        await RenderPhoto(main, file);
        const result = await ClassifyImage(file);
        if (!main.isConnected) return;

        result.name = example ? example.textContent.trim() : file.name;
        trials.unshift(result);

        RenderPrediction(main, result);
        RenderSummary(main, trials);
    } catch (error) {
        const networkError = "Connexion au serveur impossible.";
        RenderStatus(main, error instanceof TypeError ? networkError : error.message);
    } finally {
        SetLoading(main, false);
    }
}

function EnableUpload(main) {
    const input = main.querySelector("input");
    const drop = main.querySelector(".drop");

    input.addEventListener("change", () => {
        if (input.files.length) AnalyzePhoto(main, input.files[0]);
        input.value = "";
    });

    drop.addEventListener("dragover", event => {
        event.preventDefault();
        if (!input.disabled) drop.classList.add("over");
    });

    drop.addEventListener("dragleave", () => {
        drop.classList.remove("over");
    });

    drop.addEventListener("drop", event => {
        event.preventDefault();
        drop.classList.remove("over");

        const files = event.dataTransfer.files;
        AnalyzePhoto(main, files.length === 1 ? files[0] : null);
    });

    for (const button of main.querySelectorAll(".examples button")) {
        button.addEventListener("click", () => AnalyzePhoto(main, null, button));
    }
}

function EnableTabs(main) {
    const tabs = main.querySelectorAll("nav button");

    for (const tab of tabs) {
        tab.addEventListener("click", () => {
            for (const button of tabs) {
                const id = button.getAttribute("aria-controls");
                button.setAttribute("aria-pressed", button === tab);
                main.querySelector("#" + id).hidden = button !== tab;
            }
        });
    }
}

function EnableVotes(main) {
    const votes = main.querySelectorAll(".votes button");

    for (const button of votes) {
        button.addEventListener("click", () => {
            trials[0].correct = button.value === "yes";

            for (const vote of votes) {
                vote.setAttribute("aria-pressed", vote === button);
            }

            RenderSummary(main, trials);
        });
    }
}

export function InitDashboard(main) {
    EnableTabs(main);
    EnableUpload(main);
    EnableVotes(main);
    RenderSummary(main, trials);

    const message = main.querySelector(".waiting p").textContent;

    main.querySelector("#reset").addEventListener("click", () => {
        trials.length = 0;
        ResetPhoto(main);
        RenderStatus(main, message);
        RenderSummary(main, trials);
    });
}
