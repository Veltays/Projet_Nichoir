export async function LoadFragment(name) {
    const url = new URL(`../../../assets/fragment/${name}.html`, import.meta.url);
    const response = await fetch(url);
    if (!response.ok) {
        throw new Error(`Fragment introuvable : ${name}`);
    }

    return response.text();
}

export async function InjectAside() {
    const html = await LoadFragment("aside");
    document.body.insertAdjacentHTML("afterbegin", html);
}
