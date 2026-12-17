document.addEventListener("DOMContentLoaded", () => {
    const root = document.documentElement;
    const decrease = document.getElementById("font-decrease");
    const increase = document.getElementById("font-increase");
    const contrast = document.getElementById("contrast-toggle");

    let fontScale = Number(localStorage.getItem("font-scale")) || 1;
    const minScale = 0.9;
    const maxScale = 1.3;
    const step = 0.1;

    const applyFontScale = () => {
        fontScale = Math.min(maxScale, Math.max(minScale, fontScale));
        root.style.setProperty("--font-scale", fontScale.toFixed(1));
        localStorage.setItem("font-scale", fontScale.toFixed(1));
    };

    const applyContrast = (enabled) => {
        root.classList.toggle("high-contrast", enabled);
        contrast.setAttribute("aria-pressed", String(enabled));
        localStorage.setItem("high-contrast", String(enabled));
    };

    applyFontScale();
    applyContrast(localStorage.getItem("high-contrast") === "true");

    decrease.addEventListener("click", () => {
        fontScale -= step;
        applyFontScale();
    });

    increase.addEventListener("click", () => {
        fontScale += step;
        applyFontScale();
    });

    contrast.addEventListener("click", () => {
        applyContrast(contrast.getAttribute("aria-pressed") !== "true");
    });
});