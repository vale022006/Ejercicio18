const languageSelect = document.getElementById("languageSelect");
const messageBox = document.getElementById("messageBox");
const repoCard = document.getElementById("repoCard");
const refreshBtn = document.getElementById("refreshBtn");

// 1. Cargar lista de lenguajes desde JSON oficial
fetch("https://raw.githubusercontent.com/kamranahmedse/githunt/master/src/components/filters/language-filter/languages.json")
    .then(res => res.json())
    .then(data => {
        data.forEach(lang => {
            const option = document.createElement("option");
            option.value = lang.value;
            option.textContent = lang.title;
            languageSelect.appendChild(option);
        });
    });

// 2. Cuando el usuario selecciona un lenguaje ➜ buscar repo
languageSelect.addEventListener("change", () => {
    if (!languageSelect.value) {
        showEmptyState();
        return;
    }
    fetchRandomRepo();
});

// ESTADOS UI
function showEmptyState() {
    repoCard.classList.add("hidden");
    refreshBtn.classList.add("hidden");
    messageBox.className = "message empty";
    messageBox.textContent = "Please select a language";
}

function showLoadingState() {
    repoCard.classList.add("hidden");
    refreshBtn.classList.add("hidden");
    messageBox.className = "message loading";
    messageBox.textContent = "Loading, please wait..";
}

function showErrorState() {
    repoCard.classList.add("hidden");
    refreshBtn.classList.add("hidden");

    messageBox.className = "message error";
    messageBox.innerHTML = "Error fetching repositories";

    const retryBtn = document.createElement("button");
    retryBtn.classList.add("error-btn");
    retryBtn.textContent = "Click to retry";
    retryBtn.onclick = fetchRandomRepo;

    messageBox.appendChild(retryBtn);
}

// FUNCION PRINCIPAL: Buscar repo aleatorio
async function fetchRandomRepo() {
    showLoadingState();

    const lang = languageSelect.value;

    try {
        const response = await fetch(
            `https://api.github.com/search/repositories?q=language:${lang}&sort=stars&order=desc&per_page=30`
        );

        if (!response.ok) throw new Error("API Error");

        const data = await response.json();

        const repos = data.items;

        if (!repos || repos.length === 0) {
            showErrorState();
            return;
        }

        const randomRepo = repos[Math.floor(Math.random() * repos.length)];

        showRepoCard(randomRepo);

    } catch (error) {
        showErrorState();
    }
}

// Mostrar tarjeta del repositorio
function showRepoCard(repo) {
    messageBox.classList.add("hidden");

    repoCard.classList.remove("hidden");
    refreshBtn.classList.remove("hidden");

    repoCard.innerHTML = `
        <h3>${repo.name}</h3>
        <p>${repo.description || "No description available"}</p>

        <div class="repo-stats">
            <span>⭐ ${repo.stargazers_count}</span>
            <span>🍴 ${repo.forks}</span>
            <span>🐞 ${repo.open_issues}</span>
        </div>
    `;

    refreshBtn.onclick = fetchRandomRepo;
}
