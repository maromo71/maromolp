document.addEventListener("DOMContentLoaded", () => {
    const root = document.documentElement;

    // 1. Acessibilidade: tamanho da fonte e alto contraste
    const decreaseBtn = document.getElementById("font-decrease");
    const increaseBtn = document.getElementById("font-increase");
    const contrastBtn = document.getElementById("contrast-toggle");
    const themeBtn = document.getElementById("theme-toggle");

    let fontScale = Number(localStorage.getItem("lp1-font-scale")) || 1;
    const applyFontScale = () => {
        fontScale = Math.min(1.25, Math.max(0.9, fontScale));
        root.style.setProperty("--font-scale", fontScale.toFixed(2));
        localStorage.setItem("lp1-font-scale", fontScale.toFixed(2));
    };

    const applyContrast = (enabled) => {
        root.classList.toggle("high-contrast", enabled);
        if (contrastBtn) contrastBtn.setAttribute("aria-pressed", String(enabled));
        localStorage.setItem("lp1-high-contrast", String(enabled));
    };

    const applyTheme = (dark) => {
        root.classList.toggle("dark", dark);
        localStorage.setItem("lp1-dark-mode", String(dark));
    };

    applyFontScale();
    applyContrast(localStorage.getItem("lp1-high-contrast") === "true");
    applyTheme(localStorage.getItem("lp1-dark-mode") === "true");

    decreaseBtn?.addEventListener("click", () => {
        fontScale -= 0.08;
        applyFontScale();
    });
    increaseBtn?.addEventListener("click", () => {
        fontScale += 0.08;
        applyFontScale();
    });
    contrastBtn?.addEventListener("click", () => {
        applyContrast(contrastBtn.getAttribute("aria-pressed") !== "true");
    });
    themeBtn?.addEventListener("click", () => {
        applyTheme(!root.classList.contains("dark"));
    });

    // 2. Barra de progresso de rolagem e botão voltar ao topo
    const scrollProgress = document.getElementById("scroll-progress");
    const backToTop = document.getElementById("back-to-top");

    const updateScrollUI = () => {
        const scrollTop = window.scrollY;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const pct = docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;
        if (scrollProgress) scrollProgress.style.width = `${pct}%`;
        if (backToTop) backToTop.hidden = scrollTop < 320;
    };

    window.addEventListener("scroll", updateScrollUI, { passive: true });
    updateScrollUI();
    backToTop?.addEventListener("click", () => {
        window.scrollTo({ top: 0, behavior: "smooth" });
    });

    // 3. Menu mobile (gaveta lateral)
    const menuToggle = document.getElementById("mobile-menu-toggle");
    const drawer = document.getElementById("mobile-drawer");
    const backdrop = document.getElementById("drawer-backdrop");
    const drawerClose = document.getElementById("drawer-close");

    const setDrawerOpen = (open) => {
        if (!drawer || !backdrop || !menuToggle) return;
        drawer.hidden = !open;
        backdrop.hidden = !open;
        menuToggle.setAttribute("aria-expanded", String(open));
    };

    menuToggle?.addEventListener("click", () => setDrawerOpen(drawer.hidden));
    drawerClose?.addEventListener("click", () => setDrawerOpen(false));
    backdrop?.addEventListener("click", () => setDrawerOpen(false));
    drawer?.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", () => setDrawerOpen(false));
    });

    // 4. Abas da IDE no Hero e botão copiar código
    const ideTabs = document.querySelectorAll(".ide-tab");
    const idePanels = document.querySelectorAll(".ide-panel");

    ideTabs.forEach((tab) => {
        tab.addEventListener("click", () => {
            const targetId = tab.getAttribute("aria-controls");
            ideTabs.forEach((t) => {
                const active = t === tab;
                t.classList.toggle("active", active);
                t.setAttribute("aria-selected", String(active));
            });
            idePanels.forEach((panel) => {
                panel.hidden = panel.id !== targetId;
            });
        });
    });

    const copyBtn = document.getElementById("copy-code-btn");
    const heroCode = document.getElementById("hero-code");
    copyBtn?.addEventListener("click", async () => {
        if (!heroCode) return;
        try {
            await navigator.clipboard.writeText(heroCode.textContent);
            const original = copyBtn.textContent;
            copyBtn.textContent = "Copiado!";
            setTimeout(() => { copyBtn.textContent = original; }, 1600);
        } catch {
            copyBtn.textContent = "Erro";
        }
    });

    // 5. Flip-cards dos 4 eixos
    document.querySelectorAll(".flip-card").forEach((card) => {
        card.addEventListener("click", () => {
            const flipped = card.classList.toggle("is-flipped");
            card.setAttribute("aria-pressed", String(flipped));
        });
    });

    // 6. Progresso de estudo, busca e filtro dos materiais
    const STORAGE_KEY = "lp1-studied-modules";
    const materialCards = Array.from(document.querySelectorAll(".material-card"));
    const totalModules = materialCards.length;
    const progressLabel = document.getElementById("progress-label");
    const progressPercent = document.getElementById("progress-percent");
    const progressFill = document.getElementById("progress-fill");
    const progressBarContainer = document.getElementById("progress-bar-container");
    const heroStudiedCount = document.getElementById("hero-studied-count");
    const resetProgressBtn = document.getElementById("reset-progress");

    const loadStudied = () => {
        try {
            const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
            return new Set(Array.isArray(saved) ? saved : []);
        } catch {
            return new Set();
        }
    };

    let studied = loadStudied();

    const saveStudied = () => {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(studied)));
    };

    const renderProgress = () => {
        const count = studied.size;
        const pct = totalModules > 0 ? Math.round((count / totalModules) * 100) : 0;

        materialCards.forEach((card) => {
            const id = card.dataset.id;
            const isDone = studied.has(id);
            card.classList.toggle("is-studied", isDone);
            const btn = card.querySelector(".study-toggle");
            if (btn) {
                btn.setAttribute("aria-pressed", String(isDone));
                btn.textContent = isDone ? "Estudado ✓" : "Marcar estudado";
            }
        });

        if (progressLabel) progressLabel.textContent = `${count} de ${totalModules} materiais concluídos`;
        if (progressPercent) progressPercent.textContent = `${pct}%`;
        if (progressFill) progressFill.style.width = `${pct}%`;
        if (progressBarContainer) progressBarContainer.setAttribute("aria-valuenow", String(pct));
        if (heroStudiedCount) heroStudiedCount.textContent = `${count}/${totalModules}`;
    };

    materialCards.forEach((card) => {
        const btn = card.querySelector(".study-toggle");
        btn?.addEventListener("click", () => {
            const id = card.dataset.id;
            if (studied.has(id)) {
                studied.delete(id);
            } else {
                studied.add(id);
            }
            saveStudied();
            renderProgress();
        });
    });

    resetProgressBtn?.addEventListener("click", () => {
        studied.clear();
        saveStudied();
        renderProgress();
    });

    renderProgress();

    // Busca e chips de filtro
    const searchInput = document.getElementById("material-search");
    const filterChips = document.querySelectorAll(".filter-chip");
    const materialsCount = document.getElementById("materials-count");
    const emptyState = document.getElementById("empty-materials");
    let activeFilter = "all";

    const applyMaterialFilters = () => {
        const query = (searchInput?.value || "").trim().toLowerCase();
        let visible = 0;

        materialCards.forEach((card) => {
            const category = card.dataset.category;
            const haystack = `${card.textContent} ${card.dataset.search || ""}`.toLowerCase();
            const matchCat = activeFilter === "all" || category === activeFilter;
            const matchQuery = !query || haystack.includes(query);
            const show = matchCat && matchQuery;
            card.hidden = !show;
            if (show) visible += 1;
        });

        if (materialsCount) {
            materialsCount.textContent = `Exibindo ${visible} de ${totalModules} materiais`;
        }
        if (emptyState) emptyState.hidden = visible > 0;
    };

    searchInput?.addEventListener("input", applyMaterialFilters);
    filterChips.forEach((chip) => {
        chip.addEventListener("click", () => {
            activeFilter = chip.dataset.filter || "all";
            filterChips.forEach((c) => c.classList.toggle("active", c === chip));
            applyMaterialFilters();
        });
    });

    // 7. Quiz Interativo de C11
    const quizData = [
        {
            q: "Qual função da biblioteca padrão é recomendada em C11 para leitura segura de strings com limite de tamanho?",
            options: ["gets()", "fgets()", "scanf(\"%s\")", "puts()"],
            answer: 1,
            info: "fgets() recebe o tamanho máximo do buffer, evitando estouro de memória (buffer overflow)."
        },
        {
            q: "Qual flag do GCC garante compilação estrita segundo o padrão ISO C11 com avisos ativados?",
            options: [
                "gcc -std=c89 -O0",
                "gcc -std=c11 -Wall -Wextra -pedantic",
                "gcc -ansi -w",
                "gcc -std=c++11 -Wall"
            ],
            answer: 1,
            info: "A combinação -std=c11 -Wall -Wextra -pedantic ativa verificações rigorosas do padrão C11."
        },
        {
            q: "Em ponteiros na linguagem C, o que o operador & retorna quando aplicado a uma variável?",
            options: [
                "O valor armazenado no ponteiro",
                "O tamanho em bytes da variável",
                "O endereço de memória da variável",
                "Uma cópia dinâmica no heap"
            ],
            answer: 2,
            info: "O operador & obtém o endereço de memória, enquanto * realiza a desreferência."
        },
        {
            q: "O que deve acompanhar toda alocação bem-sucedida feita com malloc() quando a memória não for mais necessária?",
            options: ["fclose()", "return 1;", "free()", "sizeof()"],
            answer: 2,
            info: "Todo bloco alocado dinamicamente deve ser liberado com free() para evitar vazamento de memória."
        },
        {
            q: "Qual tipo de ponteiro da biblioteca stdio.h representa um stream de arquivo em C?",
            options: ["STREAM *", "FILE *", "DATA *", "IO_NODE *"],
            answer: 1,
            info: "fopen() retorna um ponteiro FILE * usado por funções de leitura, escrita e fclose()."
        }
    ];

    const quizQuestionEl = document.getElementById("quiz-question");
    const quizOptionsEl = document.getElementById("quiz-options");
    const quizFeedbackEl = document.getElementById("quiz-feedback");
    const quizProgressEl = document.getElementById("quiz-progress");
    const quizNextBtn = document.getElementById("quiz-next");
    const quizRestartBtn = document.getElementById("quiz-restart");

    let quizIndex = 0;
    let quizScore = 0;
    let quizAnswered = false;

    const renderQuiz = () => {
        if (!quizQuestionEl || !quizOptionsEl) return;

        if (quizIndex >= quizData.length) {
            quizProgressEl.textContent = "Desafio concluído";
            quizQuestionEl.textContent = `Você acertou ${quizScore} de ${quizData.length} perguntas sobre C11.`;
            quizOptionsEl.innerHTML = "";
            quizFeedbackEl.hidden = false;
            quizFeedbackEl.textContent =
                quizScore >= 4
                    ? "Excelente domínio dos fundamentos de C11!"
                    : "Vale revisar os módulos correspondentes e tentar novamente.";
            quizNextBtn.hidden = true;
            return;
        }

        const item = quizData[quizIndex];
        quizAnswered = false;
        quizProgressEl.textContent = `Pergunta ${quizIndex + 1} de ${quizData.length}`;
        quizQuestionEl.textContent = item.q;
        quizFeedbackEl.hidden = true;
        quizNextBtn.hidden = true;
        quizOptionsEl.innerHTML = "";

        item.options.forEach((opt, idx) => {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "quiz-option";
            btn.textContent = opt;
            btn.addEventListener("click", () => {
                if (quizAnswered) return;
                quizAnswered = true;
                const buttons = quizOptionsEl.querySelectorAll(".quiz-option");
                buttons.forEach((b, i) => {
                    b.disabled = true;
                    if (i === item.answer) b.classList.add("correct");
                });
                if (idx === item.answer) {
                    quizScore += 1;
                    quizFeedbackEl.textContent = `Correto! ${item.info}`;
                } else {
                    btn.classList.add("wrong");
                    quizFeedbackEl.textContent = `Resposta incorreta. ${item.info}`;
                }
                quizFeedbackEl.hidden = false;
                quizNextBtn.hidden = false;
            });
            quizOptionsEl.appendChild(btn);
        });
    };

    quizNextBtn?.addEventListener("click", () => {
        quizIndex += 1;
        renderQuiz();
    });

    quizRestartBtn?.addEventListener("click", () => {
        quizIndex = 0;
        quizScore = 0;
        renderQuiz();
    });

    renderQuiz();

    // 8. Simulador de Média Final (P1 40% + P2 40% + PIN 20%)
    const p1Range = document.getElementById("p1-range");
    const p1Input = document.getElementById("p1-input");
    const pinRange = document.getElementById("pin-range");
    const pinInput = document.getElementById("pin-input");
    const p2Range = document.getElementById("p2-range");
    const p2Input = document.getElementById("p2-input");
    const gradeValue = document.getElementById("grade-value");
    const gradeStatus = document.getElementById("grade-status");
    const gradeNeeded = document.getElementById("grade-needed");

    const clampGrade = (val) => Math.min(10, Math.max(0, Number(val) || 0));
    const formatBR = (num) => num.toFixed(1).replace(".", ",");

    const updateGrades = () => {
        const p1 = clampGrade(p1Range?.value);
        const pin = clampGrade(pinRange?.value);
        const p2 = clampGrade(p2Range?.value);

        const media = p1 * 0.4 + p2 * 0.4 + pin * 0.2;
        if (gradeValue) gradeValue.textContent = formatBR(media);

        if (gradeStatus) {
            gradeStatus.classList.remove("status-pass", "status-warn", "status-fail");
            if (media >= 6.0) {
                gradeStatus.textContent = "Aprovado na média";
                gradeStatus.classList.add("status-pass");
            } else if (media >= 4.0) {
                gradeStatus.textContent = "Atenção / Recuperação";
                gradeStatus.classList.add("status-warn");
            } else {
                gradeStatus.textContent = "Abaixo da média";
                gradeStatus.classList.add("status-fail");
            }
        }

        const neededP2 = (6.0 - (p1 * 0.4 + pin * 0.2)) / 0.4;
        if (gradeNeeded) {
            if (neededP2 <= 0) {
                gradeNeeded.innerHTML = "Com essas notas de P1 e PIN, você já atingiu a média <strong>6,0</strong>.";
            } else if (neededP2 > 10) {
                gradeNeeded.innerHTML = `Para atingir 6,0 seria necessário <strong>${formatBR(neededP2)}</strong> na P2 (acima de 10,0).`;
            } else {
                gradeNeeded.innerHTML = `Com essas notas de P1 e PIN, você precisaria de <strong>${formatBR(neededP2)}</strong> na P2 para fechar com 6,0.`;
            }
        }
    };

    const syncPair = (rangeEl, numEl) => {
        rangeEl?.addEventListener("input", () => {
            if (numEl) numEl.value = rangeEl.value;
            updateGrades();
        });
        numEl?.addEventListener("input", () => {
            const v = clampGrade(numEl.value);
            if (rangeEl) rangeEl.value = v.toFixed(1);
            updateGrades();
        });
    };

    syncPair(p1Range, p1Input);
    syncPair(pinRange, pinInput);
    syncPair(p2Range, p2Input);
    updateGrades();

    // 9. Acordeões expansíveis
    document.querySelectorAll(".accordion-toggle").forEach((btn) => {
        btn.addEventListener("click", () => {
            const expanded = btn.getAttribute("aria-expanded") === "true";
            const panelId = btn.getAttribute("aria-controls");
            const panel = panelId ? document.getElementById(panelId) : null;
            btn.setAttribute("aria-expanded", String(!expanded));
            if (panel) panel.hidden = expanded;
        });
    });
});