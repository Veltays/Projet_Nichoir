const percent = new Intl.NumberFormat("fr-BE", {
    style: "percent",
    maximumFractionDigits: 2
});

export function RenderStatus(main, message) {
    main.querySelector(".waiting").hidden = false;
    main.querySelector("#prediction").hidden = true;
    main.querySelector(".waiting p").textContent = message;
}

export function ResetPhoto(main) {
    const preview = main.querySelector("#preview");

    preview.hidden = true;
    preview.removeAttribute("src");
    main.querySelector("#prompt").hidden = false;
    main.querySelector(".choose").textContent = "Choisir une photo";
}

export async function RenderPhoto(main, file) {
    const preview = main.querySelector("#preview");
    const url = URL.createObjectURL(file);

    try {
        preview.src = url;
        await preview.decode();
    } catch {
        throw new Error("Impossible de lire cette image.");
    } finally {
        URL.revokeObjectURL(url);
    }

    preview.hidden = false;
    main.querySelector("#prompt").hidden = true;
    main.querySelector(".choose").textContent = "Changer de photo";
}

export function RenderPrediction(main, result) {
    main.querySelector(".waiting").hidden = true;
    main.querySelector("#prediction").hidden = false;

    main.querySelector("#prediction h3").textContent = result.species;
    main.querySelector("#score").textContent = percent.format(result.confidence);
    main.querySelector("progress").value = result.confidence;

    for (const button of main.querySelectorAll(".votes button")) {
        button.setAttribute("aria-pressed", false);
    }
}

function GetSuccessRate(trials) {
    const rated = trials.filter(trial => trial.correct !== undefined);
    if (!rated.length) return "Aucune prédiction notée";

    const correct = rated.filter(trial => trial.correct).length;
    const rate = percent.format(correct / rated.length);

    return `${rate} de bonnes réponses · ${correct}/${rated.length}`;
}

export function RenderSummary(main, trials) {
    main.querySelector("#count").textContent = trials.length;
    main.querySelector("#rate").textContent = GetSuccessRate(trials);
    main.querySelector("#reset").hidden = trials.length === 0;

    const history = main.querySelector("#summary ol");
    history.replaceChildren();

    for (const trial of trials) {
        const row = document.createElement("li");
        const score = percent.format(trial.confidence);

        let verdict = "Non évalué";
        if (trial.correct === true) verdict = "Correct";
        if (trial.correct === false) verdict = "Incorrect";

        row.textContent = `${trial.name} → ${trial.species} · ${score} · ${verdict}`;
        history.append(row);
    }
}
