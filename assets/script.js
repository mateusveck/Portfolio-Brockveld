const menuToggle = document.querySelector(".menu-toggle");
const mobileMenu = document.querySelector(".mobile-menu");
const mobileMenuOverlay = document.querySelector(".mobile-menu-overlay");
const mobileMenuLinks = document.querySelectorAll(".mobile-menu a");
const loaderProgressBar = document.querySelector(".loader-progress-bar");
const loaderPercent = document.querySelector(".loader-percent");
const themeToggles = document.querySelectorAll(".theme-toggle");
const themeStorageKey = "portfolio-theme";

function getStoredTheme() {
    try {
        return localStorage.getItem(themeStorageKey);
    } catch {
        return null;
    }
}

function setStoredTheme(theme) {
    try {
        localStorage.setItem(themeStorageKey, theme);
    } catch {
        return;
    }
}

function applyTheme(theme) {
    const isDark = theme === "dark";

    document.body.classList.toggle("dark-mode", isDark);

    themeToggles.forEach((button) => {
        const themeText = button.querySelector(".theme-toggle-text");

        button.setAttribute("aria-pressed", String(isDark));
        button.setAttribute("aria-label", isDark ? "Ativar light mode" : "Ativar dark mode");

        if (themeText) {
            themeText.textContent = isDark ? "Light" : "Dark";
        }
    });
}

function getInitialTheme() {
    const storedTheme = getStoredTheme();

    if (storedTheme === "dark" || storedTheme === "light") {
        return storedTheme;
    }

    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

applyTheme(getInitialTheme());

function easeOutCubic(value) {
    return 1 - Math.pow(1 - value, 3);
}

function easeInOutCubic(value) {
    return value < 0.5
        ? 4 * value * value * value
        : 1 - Math.pow(-2 * value + 2, 3) / 2;
}

function finishLoading() {
    document.body.classList.remove("is-loading");
    document.body.classList.add("loading-complete");

    setTimeout(() => {
        const loader = document.querySelector(".site-loader");

        if (loader) {
            loader.remove();
        }
    }, 850);
}

function startLoadingScreen() {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const introDelay = reducedMotion ? 0 : 450;
    const duration = reducedMotion ? 250 : 2800;
    const startTime = performance.now();

    function updateLoader(currentTime) {
        const elapsed = Math.max(currentTime - startTime - introDelay, 0);
        const progress = Math.min(elapsed / duration, 1);
        const easedProgress = easeInOutCubic(progress);
        const percent = Math.round(easedProgress * 100);

        if (loaderProgressBar) {
            loaderProgressBar.style.width = `${percent}%`;
        }

        if (loaderPercent) {
            loaderPercent.textContent = `${percent}%`;
        }

        if (progress < 1) {
            requestAnimationFrame(updateLoader);
            return;
        }

        setTimeout(finishLoading, 260);
    }

    requestAnimationFrame(updateLoader);
}

function setupScrollReveal() {
    const revealItems = document.querySelectorAll("#skills, .skills-cards, #projects, .projetcs-cards, #contact");

    if (!("IntersectionObserver" in window)) {
        revealItems.forEach((item) => item.classList.add("is-visible"));
        return;
    }

    revealItems.forEach((item) => item.classList.add("scroll-reveal"));

    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add("is-visible");
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.16,
        rootMargin: "0px 0px -8% 0px",
    });

    revealItems.forEach((item) => observer.observe(item));
}

setupScrollReveal();
startLoadingScreen();

themeToggles.forEach((button) => {
    button.addEventListener("click", () => {
        const nextTheme = document.body.classList.contains("dark-mode") ? "light" : "dark";

        applyTheme(nextTheme);
        setStoredTheme(nextTheme);
    });
});

function setMenuState(isOpen) {
    document.body.classList.toggle("menu-open", isOpen);
    menuToggle.classList.toggle("is-open", isOpen);
    mobileMenu.classList.toggle("is-open", isOpen);
    mobileMenuOverlay.classList.toggle("is-open", isOpen);

    menuToggle.setAttribute("aria-expanded", String(isOpen));
    menuToggle.setAttribute("aria-label", isOpen ? "Fechar menu" : "Abrir menu");
    mobileMenu.setAttribute("aria-hidden", String(!isOpen));
}

if (menuToggle && mobileMenu && mobileMenuOverlay) {
    menuToggle.addEventListener("click", () => {
        setMenuState(!mobileMenu.classList.contains("is-open"));
    });

    mobileMenuOverlay.addEventListener("click", () => {
        setMenuState(false);
    });

    mobileMenuLinks.forEach((link) => {
        link.addEventListener("click", () => {
            setMenuState(false);
        });
    });

    window.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
            setMenuState(false);
        }
    });

    window.addEventListener("resize", () => {
        if (window.innerWidth > 768) {
            setMenuState(false);
        }
    });
}
