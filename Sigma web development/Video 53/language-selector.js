



 // Country-language reference data is based on mledoze/countries (ODbL 1.0).
const languageSelectors = document.querySelectorAll(".language-select");
const languageStatus = document.querySelector(".language-status");
const languageDataUrl = new URL("country-languages.json", document.currentScript.src);

const fontByLanguageCode = new Map([
    ["amh", "Noto Sans Ethiopic"],
    ["ara", "Noto Sans Arabic"],
    ["ben", "Noto Sans Bengali"],
    ["bod", "Noto Sans"],
    ["ell", "Noto Sans"],
    ["fas", "Noto Sans Arabic"],
    ["guj", "Noto Sans Gujarati"],
    ["heb", "Noto Sans Hebrew"],
    ["hin", "Noto Sans Devanagari"],
    ["hye", "Noto Sans Armenian"],
    ["jpn", "Noto Sans JP"],
    ["kan", "Noto Sans Kannada"],
    ["khm", "Noto Sans Khmer"],
    ["kor", "Noto Sans KR"],
    ["kat", "Noto Sans Georgian"],
    ["lao", "Noto Sans Lao"],
    ["mal", "Noto Sans Malayalam"],
    ["mya", "Noto Sans Myanmar"],
    ["nep", "Noto Sans Devanagari"],
    ["prs", "Noto Sans Arabic"],
    ["pus", "Noto Sans Arabic"],
    ["sin", "Noto Sans Sinhala"],
    ["san", "Noto Sans Devanagari"],
    ["tam", "Noto Sans Tamil"],
    ["tel", "Noto Sans Telugu"],
    ["tha", "Noto Sans Thai"],
    ["tir", "Noto Sans Ethiopic"],
    ["urd", "Noto Sans Arabic"],
    ["yid", "Noto Sans Hebrew"],
    ["zho", "Noto Sans SC"],
]);

function applyLanguageFont(languageCode) {
    const fontFamily = fontByLanguageCode.get(languageCode) ?? "Noto Sans";
    document.documentElement.lang = languageCode;
    document.documentElement.style.setProperty(
        "--page-font",
        `"${fontFamily}", "Noto Sans", sans-serif`
    );

    let fontStylesheet = document.querySelector("#selected-language-font");
    if (!fontStylesheet) {
        fontStylesheet = document.createElement("link");
        fontStylesheet.id = "selected-language-font";
        fontStylesheet.rel = "stylesheet";
        fontStylesheet.addEventListener("error", () => {
            console.error("Unable to load the selected language web font.");
            languageStatus.hidden = false;
            languageStatus.textContent = "The selected web font could not load; a system fallback is being used.";
        });
        document.head.append(fontStylesheet);
    }

    fontStylesheet.href = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(fontFamily)}:wght@400;700&display=swap`;
}

async function initializeLanguageSelectors() {
    try {
        const response = await fetch(languageDataUrl);
        if (!response.ok) {
            throw new Error(`Country-language data request failed: ${response.status}`);
        }

        const data = await response.json();
        if (!Array.isArray(data.countries) || data.countries.length !== 196) {
            throw new Error("Country-language data must contain 196 countries.");
        }

        for (const select of languageSelectors) {
            const options = document.createDocumentFragment();

            for (const country of data.countries) {
                const group = document.createElement("optgroup");
                group.label = country.name;

                for (const language of country.languages) {
                    const option = document.createElement("option");
                    option.value = `${country.code}-${language.code}`;
                    option.textContent = language.name;
                    group.append(option);
                }

                options.append(group);
            }

            select.replaceChildren(options);
            select.value = "IN-eng";
        }

        applyLanguageFont("eng");
        languageSelectors.forEach((select) => {
            select.addEventListener("change", () => {
                languageSelectors.forEach((otherSelect) => {
                    otherSelect.value = select.value;
                });
                applyLanguageFont(select.value.slice(3));
            });
        });
    } catch (error) {
        console.error("Unable to initialize the country-language selectors.", error);
        languageStatus.hidden = false;
        languageStatus.textContent = "The language list could not be loaded. Please refresh the page and try again.";
        languageSelectors.forEach((select) => {
            select.disabled = true;
        });
    }
}

initializeLanguageSelectors();
