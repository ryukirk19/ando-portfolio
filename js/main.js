/* =========================================================
   Kirk Andrew Ando — portfolio interactions
   ========================================================= */
(function () {
    "use strict";

    const root = document.documentElement;
    const body = document.body;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const finePointer = window.matchMedia("(pointer: fine)").matches;

    /* Particle state (declared early: theme init reads it) */
    let particles = [];
    let width = 0;
    let height = 0;
    let particleColor = "34, 211, 238";
    let particleAnimation = null;

    /* ---------- Preloader ---------- */
    const preloader = document.getElementById("preloader");
    const preloaderBar = document.getElementById("preloaderBar");
    let progress = 0;
    const progressTimer = setInterval(() => {
        progress = Math.min(progress + Math.random() * 18, 92);
        preloaderBar.style.width = progress + "%";
    }, 120);

    function finishLoading() {
        clearInterval(progressTimer);
        preloaderBar.style.width = "100%";
        setTimeout(() => preloader.classList.add("hidden"), 260);
    }
    if (document.readyState === "complete") {
        finishLoading();
    } else {
        window.addEventListener("load", finishLoading);
        setTimeout(finishLoading, 3200);
    }

    /* ---------- Theme ---------- */
    const themeToggle = document.getElementById("themeToggle");
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    const savedTheme = localStorage.getItem("ka-theme");
    const systemLight = window.matchMedia("(prefers-color-scheme: light)").matches;
    let theme = savedTheme || (systemLight ? "light" : "dark");

    function applyTheme(next) {
        theme = next;
        root.setAttribute("data-theme", theme);
        themeToggle.setAttribute("aria-pressed", String(theme === "light"));
        themeToggle.setAttribute("aria-label", theme === "light" ? "Switch to dark theme" : "Switch to light theme");
        metaTheme.setAttribute("content", theme === "light" ? "#f4f8fc" : "#070b14");
        localStorage.setItem("ka-theme", theme);
        refreshParticleColors();
    }
    applyTheme(theme);
    themeToggle.addEventListener("click", () => applyTheme(theme === "light" ? "dark" : "light"));

    /* ---------- Header / scroll chrome ---------- */
    const header = document.getElementById("siteHeader");
    const scrollProgress = document.getElementById("scrollProgress");
    const backToTop = document.getElementById("backToTop");

    function onScroll() {
        const y = window.scrollY;
        const max = document.documentElement.scrollHeight - window.innerHeight;
        header.classList.toggle("scrolled", y > 10);
        scrollProgress.style.width = (max > 0 ? (y / max) * 100 : 0) + "%";
        backToTop.classList.toggle("show", y > 640);
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    backToTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" }));

    /* ---------- Mobile menu ---------- */
    const burger = document.getElementById("burger");
    const nav = document.getElementById("primaryNav");

    function closeMenu() {
        burger.classList.remove("active");
        nav.classList.remove("open");
        burger.setAttribute("aria-expanded", "false");
        body.style.overflow = "";
    }
    burger.addEventListener("click", () => {
        const open = nav.classList.toggle("open");
        burger.classList.toggle("active", open);
        burger.setAttribute("aria-expanded", String(open));
        body.style.overflow = open ? "hidden" : "";
    });
    nav.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeMenu));
    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && nav.classList.contains("open")) closeMenu();
    });

    /* ---------- Active nav link ---------- */
    const navLinks = Array.from(document.querySelectorAll(".nav-link"));
    const sections = navLinks
        .map((link) => document.querySelector(link.getAttribute("href")))
        .filter(Boolean);

    const navObserver = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                navLinks.forEach((link) => {
                    link.classList.toggle("active", link.getAttribute("href") === "#" + entry.target.id);
                });
            });
        },
        { rootMargin: "-42% 0px -52% 0px", threshold: 0 }
    );
    sections.forEach((section) => navObserver.observe(section));

    /* ---------- Reveal on scroll ---------- */
    const revealItems = document.querySelectorAll(".reveal");
    revealItems.forEach((item) => {
        const siblings = Array.from(item.parentElement.children).filter((el) => el.classList.contains("reveal"));
        const index = siblings.indexOf(item);
        item.style.setProperty("--d", Math.min(index, 6) * 70 + "ms");
    });

    if (reduceMotion) {
        revealItems.forEach((item) => item.classList.add("in"));
    } else {
        const revealObserver = new IntersectionObserver(
            (entries, observer) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add("in");
                        observer.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
        );
        revealItems.forEach((item) => revealObserver.observe(item));
    }

    /* ---------- Counters ---------- */
    const counters = document.querySelectorAll("[data-counter]");
    const counterObserver = new IntersectionObserver(
        (entries, observer) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                const el = entry.target;
                const target = Number(el.dataset.counter);
                const duration = 1400;
                const start = performance.now();

                function tick(now) {
                    const t = Math.min((now - start) / duration, 1);
                    const eased = 1 - Math.pow(1 - t, 3);
                    el.textContent = Math.round(target * eased);
                    if (t < 1) requestAnimationFrame(tick);
                }
                if (reduceMotion) {
                    el.textContent = target;
                } else {
                    requestAnimationFrame(tick);
                }
                observer.unobserve(el);
            });
        },
        { threshold: 0.6 }
    );
    counters.forEach((counter) => counterObserver.observe(counter));

    /* ---------- Skill bars ---------- */
    const skills = document.querySelectorAll(".skill");
    const skillObserver = new IntersectionObserver(
        (entries, observer) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                const bar = entry.target.querySelector(".bar span");
                bar.style.width = entry.target.dataset.skill + "%";
                observer.unobserve(entry.target);
            });
        },
        { threshold: 0.4 }
    );
    skills.forEach((skill) => skillObserver.observe(skill));

    /* ---------- Typewriter ---------- */
    const typewriter = document.getElementById("typewriter");
    const roles = ["Web Developer", "Frontend Developer", "PHP & Python Programmer", "BSIT Student"];

    if (reduceMotion) {
        typewriter.textContent = "Web Developer";
    } else {
        let roleIndex = 0;
        let charIndex = 0;
        let deleting = false;

        function typeLoop() {
            const word = roles[roleIndex];
            typewriter.textContent = word.slice(0, charIndex);

            if (!deleting && charIndex < word.length) {
                charIndex++;
                setTimeout(typeLoop, 75);
            } else if (!deleting) {
                deleting = true;
                setTimeout(typeLoop, 1500);
            } else if (charIndex > 0) {
                charIndex--;
                setTimeout(typeLoop, 38);
            } else {
                deleting = false;
                roleIndex = (roleIndex + 1) % roles.length;
                setTimeout(typeLoop, 320);
            }
        }
        typeLoop();
    }

    /* ---------- Cursor glow ---------- */
    if (finePointer && !reduceMotion) {
        const dot = document.getElementById("cursorDot");
        const ring = document.getElementById("cursorRing");
        let mouseX = window.innerWidth / 2;
        let mouseY = window.innerHeight / 2;
        let ringX = mouseX;
        let ringY = mouseY;
        let shown = false;

        window.addEventListener("mousemove", (event) => {
            mouseX = event.clientX;
            mouseY = event.clientY;
            dot.style.transform = "translate(" + mouseX + "px," + mouseY + "px) translate(-50%,-50%)";
            if (!shown) {
                shown = true;
                ringX = mouseX;
                ringY = mouseY;
                body.classList.add("cursor-on");
            }
        });
        window.addEventListener("mouseover", (event) => {
            const interactive = event.target.closest("a, button, .project-card, input, textarea, select");
            ring.classList.toggle("hovering", Boolean(interactive));
        });
        (function animateRing() {
            ringX += (mouseX - ringX) * 0.16;
            ringY += (mouseY - ringY) * 0.16;
            ring.style.transform = "translate(" + ringX + "px," + ringY + "px) translate(-50%,-50%)";
            requestAnimationFrame(animateRing);
        })();
    }

    /* ---------- Particle network ---------- */
    const canvas = document.getElementById("particles");
    const context = canvas.getContext("2d");

    function hexToRgb(hex) {
        const value = hex.replace("#", "").trim();
        const full = value.length === 3 ? value.split("").map((c) => c + c).join("") : value;
        const num = parseInt(full, 16);
        return [(num >> 16) & 255, (num >> 8) & 255, num & 255].join(", ");
    }

    function refreshParticleColors() {
        const accent = getComputedStyle(root).getPropertyValue("--accent");
        particleColor = hexToRgb(accent || "#22d3ee");
    }

    function sizeCanvas() {
        const rect = canvas.getBoundingClientRect();
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        width = rect.width;
        height = rect.height;
        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
        context.setTransform(dpr, 0, 0, dpr, 0, 0);
        spawnParticles();
    }

    function spawnParticles() {
        const count = Math.min(90, Math.max(26, Math.floor((width * height) / 19000)));
        particles = Array.from({ length: count }, () => ({
            x: Math.random() * width,
            y: Math.random() * height,
            vx: (Math.random() - 0.5) * 0.35,
            vy: (Math.random() - 0.5) * 0.35,
            r: Math.random() * 1.7 + 0.6
        }));
    }

    function drawParticles() {
        context.clearRect(0, 0, width, height);

        particles.forEach((p) => {
            p.x += p.vx;
            p.y += p.vy;
            if (p.x < -10) p.x = width + 10;
            if (p.x > width + 10) p.x = -10;
            if (p.y < -10) p.y = height + 10;
            if (p.y > height + 10) p.y = -10;

            context.beginPath();
            context.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            context.fillStyle = "rgba(" + particleColor + ", 0.55)";
            context.fill();
        });

        for (let i = 0; i < particles.length; i++) {
            for (let j = i + 1; j < particles.length; j++) {
                const dx = particles[i].x - particles[j].x;
                const dy = particles[i].y - particles[j].y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                if (dist < 120) {
                    context.beginPath();
                    context.strokeStyle = "rgba(" + particleColor + ", " + (0.14 * (1 - dist / 120)).toFixed(3) + ")";
                    context.lineWidth = 0.7;
                    context.moveTo(particles[i].x, particles[i].y);
                    context.lineTo(particles[j].x, particles[j].y);
                    context.stroke();
                }
            }
        }
        particleAnimation = requestAnimationFrame(drawParticles);
    }

    function startParticles() {
        if (reduceMotion) {
            canvas.style.display = "none";
            return;
        }
        sizeCanvas();
        refreshParticleColors();
        cancelAnimationFrame(particleAnimation);
        drawParticles();
    }

    let resizeTimer;
    window.addEventListener("resize", () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
            sizeCanvas();
            refreshParticleColors();
        }, 180);
    });
    document.addEventListener("visibilitychange", () => {
        if (document.hidden) {
            cancelAnimationFrame(particleAnimation);
        } else if (!reduceMotion) {
            drawParticles();
        }
    });
    startParticles();

    /* ---------- Project data ---------- */
    const projects = {
        registrar: {
            kicker: "Client work · Web system",
            title: "Valencia NHS Registrar System",
            hero: "hero-registrar",
            desc: "A records management platform built for Valencia National High School and used in a live client pilot. It centralizes student records, document archives, certificates, and follow-ups behind a role-based PHP application — with the boring but essential parts done properly: audit logs, backups, and deploy files.",
            highlights: [
                "Student profiles, enrollment records, and document cabinets with upload, preview, and download.",
                "Certificate issuance and certification enrollment flows for registrar staff.",
                "Reports with export, follow-up tracking, presence monitoring, and a full audit trail.",
                "Security-conscious structure with role-based users, protected storage, and database backups.",
                "Packaged with Docker and deployed to shared hosting as a real client pilot."
            ],
            stack: ["PHP 8", "SQLite", "Docker", "HTML & CSS"],
            meta: [["Role", "Solo developer"], ["Client", "Valencia National High School"], ["Status", "Live pilot"], ["Focus", "Records, documents, reports"]]
        },
        omni: {
            kicker: "Academic · Web Systems & Technology",
            title: "OmniMobilePH Storefront",
            hero: "hero-omni",
            desc: "A five-page multi-brand smartphone retail site built by hand for our Web Systems & Technology lab series. The goal was an honest, organized storefront: six budget tiers, 121 models, clear peso pricing, and a spec comparison table — all with class-covered layout techniques and a consistent visual identity.",
            highlights: [
                "Five connected pages: home, about, shop by tier, compare specs, and contact.",
                "Catalog organized into six budget tiers, from entry-level to ultra flagship.",
                "Side-by-side spec comparison table with sortable, readable rows.",
                "Responsive layout built with float-and-clearfix techniques practiced in class.",
                "Navy and cyan design system with Poppins typography and a custom logo mark."
            ],
            stack: ["HTML5", "CSS3", "Responsive design", "Figma planning"],
            meta: [["Role", "Student developer"], ["Course", "Web Systems & Technology"], ["Status", "Completed lab series"], ["Pages", "5"]]
        },
        adventure: {
            kicker: "Academic · Data Structures & Algorithms",
            title: "Adventure Workbench",
            hero: "hero-dsa",
            desc: "A group project where the workbench generates terrain and our Python components decide what the explorer does. I implemented the character and entity models, the terrain and level generators, and the agent controller that plans routes across increasingly demanding maps.",
            highlights: [
                "Character, Artifact, and Enemy classes with clean, read-only properties.",
                "Terrain and level generators that place valid start and exit points from a seed.",
                "Controller using BFS, DFS, and Dijkstra to collect artifacts and avoid penalties.",
                "Scoring-aware planning: accepted actions plus encounter cost, against the level's limit.",
                "Cleared 34 levels and defended the logic in a panel Q&A."
            ],
            stack: ["Python", "BFS · DFS", "Dijkstra", "Graph search"],
            meta: [["Role", "Group member — logic & controller"], ["Course", "Data Structures & Algorithms"], ["Status", "Defended"], ["Levels", "34"]]
        },
        archive: {
            kicker: "Academic · Computer Programming",
            title: "Archive Range Locator",
            hero: "hero-archive",
            desc: "A Module 5 lab on recursion, divide-and-conquer, and binary search. Given a sorted archive and query ranges, the program reports every record that falls inside each range without scanning the whole list for every query.",
            highlights: [
                "Binary-search boundary detection driven by recursion instead of linear scans.",
                "Divide-and-conquer structure that keeps lookups at O(log n) plus output size.",
                "Handles empty input, duplicates, negative values, and extreme ranges.",
                "Ships with paired .in/.out tests, a pseudocode document, and a trace write-up."
            ],
            stack: ["Python", "Binary search", "Recursion", "Testing"],
            meta: [["Role", "Student developer"], ["Course", "Computer Programming"], ["Status", "Submitted"], ["Tests", "7 pairs"]]
        },
        merge: {
            kicker: "Academic · Computer Programming",
            title: "Stable Incident Merge",
            hero: "hero-merge",
            desc: "A lab on stable sorting: incident reports arrive out of order, and the program must return them sorted by priority and timestamp while keeping equal records in their original order. I implemented a merge sort and verified stability with purpose-built test cases.",
            highlights: [
                "Stable merge sort: ties keep their original submission order.",
                "Two-key comparison on priority and timestamp, in O(n log n).",
                "Twelve test cases including all-tied, cross-half ties, empty, and reverse order.",
                "Every case documented with expected output and a trace of the merge steps."
            ],
            stack: ["Python", "Merge sort", "Stability", "Testing"],
            meta: [["Role", "Student developer"], ["Course", "Computer Programming"], ["Status", "Submitted"], ["Tests", "14 pairs"]]
        },
        bot: {
            kicker: "Side project · Bots & APIs",
            title: "Messenger Auto-Reply Bot",
            hero: "hero-bot",
            desc: "A Flask webhook that connects a Facebook Page to a small auto-reply service. It answers Meta's verification handshake, receives messaging events, and posts replies back through the Messenger Graph API.",
            highlights: [
                "GET verification endpoint with token matching for Meta's webhook subscription.",
                "POST event handling for page messages, including sender and text extraction.",
                "Graph API client that sends replies back to the right conversation.",
                "Clear separation of credentials and token configuration."
            ],
            stack: ["Python", "Flask", "Meta Graph API", "Webhooks"],
            meta: [["Role", "Solo developer"], ["Type", "Experiment"], ["Status", "Working prototype"], ["Platform", "Facebook Messenger"]]
        },
        quake: {
            kicker: "Side project · Mobile app",
            title: "Earthquake Detector App",
            hero: "hero-quake",
            desc: "A Kivy application that keeps an eye on seismic activity: it pulls recent earthquake data from an API, shows the latest magnitude on the home screen, plots events on a map, and stores a searchable local history.",
            highlights: [
                "Kivy screens for home, map, history, and settings.",
                "Live earthquake feed with magnitude, location, and time.",
                "SQLite database for offline history and repeat lookups.",
                "Buildozer configuration for packaging as a mobile app."
            ],
            stack: ["Python", "Kivy", "SQLite", "REST API"],
            meta: [["Role", "Solo developer"], ["Type", "Side project"], ["Status", "Prototype"], ["Platform", "Android build"]]
        },
        ai: {
            kicker: "Experiment · AI tooling",
            title: "Personal AI Scripts",
            hero: "hero-ai",
            desc: "Small command-line experiments that put AI APIs to work for studying: explaining code, generating practice questions, and summarizing notes. The focus was learning prompt design and API plumbing without over-engineering.",
            highlights: [
                "Scripts for both Gemini and ChatGPT-style APIs.",
                "Prompt patterns for explanations, summaries, and quiz generation.",
                "Environment-based key handling so secrets stay out of the code.",
                "Reusable helper functions shared across scripts."
            ],
            stack: ["Python", "Gemini API", "OpenAI API", "Prompt design"],
            meta: [["Role", "Solo developer"], ["Type", "Experiment"], ["Status", "Ongoing"], ["Use", "Study assistant"]]
        }
    };

    /* ---------- Project modal ---------- */
    const modal = document.getElementById("projectModal");
    const modalPanel = modal.querySelector(".modal-panel");
    const modalHero = document.getElementById("modalHero");
    const modalKicker = document.getElementById("modalKicker");
    const modalTitle = document.getElementById("modalTitle");
    const modalDesc = document.getElementById("modalDesc");
    const modalList = document.getElementById("modalList");
    const modalStack = document.getElementById("modalStack");
    const modalMeta = document.getElementById("modalMeta");
    let lastFocused = null;

    function openModal(key) {
        const project = projects[key];
        if (!project) return;

        lastFocused = document.activeElement;
        modalHero.className = "modal-hero " + project.hero;
        modalKicker.textContent = project.kicker;
        modalTitle.textContent = project.title;
        modalDesc.textContent = project.desc;
        modalList.innerHTML = project.highlights.map((item) => "<li>" + item + "</li>").join("");
        modalStack.innerHTML = project.stack.map((item) => "<span>" + item + "</span>").join("");
        modalMeta.innerHTML = project.meta
            .map(([label, value]) => "<div><strong>" + label + "</strong>" + value + "</div>")
            .join("");

        closeMenu();
        modal.hidden = false;
        modalPanel.scrollTop = 0;
        body.style.overflow = "hidden";
        modal.querySelector(".modal-close").focus();
    }

    function closeModal() {
        modal.hidden = true;
        body.style.overflow = "";
        if (lastFocused) lastFocused.focus();
    }

    document.querySelectorAll("[data-project]").forEach((card) => {
        card.addEventListener("click", (event) => {
            if (event.target.closest("[data-close-modal]")) return;
            openModal(card.dataset.project);
        });
        card.addEventListener("keydown", (event) => {
            if (event.target !== card) return;
            if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                openModal(card.dataset.project);
            }
        });
    });

    modal.addEventListener("click", (event) => {
        if (event.target.closest("[data-close-modal]")) closeModal();
    });

    document.addEventListener("keydown", (event) => {
        if (modal.hidden) return;
        if (event.key === "Escape") {
            closeModal();
            return;
        }
        if (event.key !== "Tab") return;

        const focusables = modalPanel.querySelectorAll(
            'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];

        if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first.focus();
        }
    });

    /* ---------- Project filters ---------- */
    const filterButtons = document.querySelectorAll(".filter-btn");
    const projectCards = document.querySelectorAll(".project-card");

    filterButtons.forEach((button) => {
        button.addEventListener("click", () => {
            filterButtons.forEach((btn) => {
                btn.classList.toggle("active", btn === button);
                btn.setAttribute("aria-selected", String(btn === button));
            });
            const filter = button.dataset.filter;
            projectCards.forEach((card) => {
                const show = filter === "all" || card.dataset.category === filter;
                card.classList.toggle("hide", !show);
                if (show) card.classList.add("in");
            });
        });
    });

    /* ---------- Contact form ---------- */
    const form = document.getElementById("contactForm");
    const toast = document.getElementById("toast");
    let toastTimer;

    function showToast(message, type) {
        toast.textContent = message;
        toast.classList.toggle("error", type === "error");
        toast.classList.add("show");
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => toast.classList.remove("show"), 4200);
    }

    function setError(fieldName, message) {
        const input = form.elements[fieldName];
        const field = input.closest(".field");
        const error = field.querySelector("[data-error-for]");
        field.classList.toggle("invalid", Boolean(message));
        error.textContent = message || "";
    }

    function validateForm() {
        const name = form.elements.name.value.trim();
        const email = form.elements.email.value.trim();
        const subject = form.elements.subject.value.trim();
        const message = form.elements.message.value.trim();
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
        let valid = true;

        if (name.length < 2) {
            setError("name", "Please enter your name.");
            valid = false;
        } else {
            setError("name", "");
        }

        if (!emailPattern.test(email)) {
            setError("email", "Enter a valid email address.");
            valid = false;
        } else {
            setError("email", "");
        }

        if (subject.length < 3) {
            setError("subject", "Add a short subject.");
            valid = false;
        } else {
            setError("subject", "");
        }

        if (message.length < 10) {
            setError("message", "Tell me a bit more (10+ characters).");
            valid = false;
        } else {
            setError("message", "");
        }

        return valid ? { name, email, subject, message } : null;
    }

    form.addEventListener("submit", (event) => {
        event.preventDefault();
        const data = validateForm();
        if (!data) {
            showToast("Please fix the highlighted fields.", "error");
            return;
        }

        const subject = encodeURIComponent("[Portfolio] " + data.subject);
        const bodyText = "Name: " + data.name + "\nEmail: " + data.email + "\n\n" + data.message;
        const mailto = "mailto:Kirkandrew@Gmail.com?subject=" + subject + "&body=" + encodeURIComponent(bodyText);

        showToast("Opening your email app — just hit send!");
        window.location.href = mailto;
    });

    form.querySelectorAll("input, textarea").forEach((input) => {
        input.addEventListener("input", () => setError(input.name, ""));
    });

    /* ---------- Interactive terminal ---------- */
    const terminal = document.getElementById("terminal");
    const terminalForm = document.getElementById("terminalForm");
    const terminalInput = document.getElementById("terminalInput");
    const terminalOutput = document.getElementById("terminalOutput");
    const commandHistory = [];
    let historyIndex = 0;

    function termPrint(text, className) {
        const line = document.createElement("p");
        if (className) line.className = className;
        line.textContent = text;
        terminalOutput.appendChild(line);
        terminalOutput.scrollTop = terminalOutput.scrollHeight;
    }

    function scrollToSection(id) {
        document.getElementById(id).scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
    }

    const terminalCommands = {
        help() {
            termPrint("Available commands:");
            termPrint("  whoami        who I am and what I focus on");
            termPrint("  skills        my main stack");
            termPrint("  projects      list case studies · open <name>");
            termPrint("  contact       jump to the contact section");
            termPrint("  theme         switch light / dark");
            termPrint("  ai            how I use AI");
            termPrint("  clear         wipe this screen");
        },
        whoami() {
            termPrint("Kirk Andrew R. Ando — web developer and BSIT student.");
            termPrint("Focus: web development. Stack: HTML, CSS, JS, PHP, Python, Java, C#, SQL.");
        },
        skills() {
            termPrint("Frontend   HTML5 · CSS3 · JavaScript (ES6+)");
            termPrint("Backend    PHP 8 · Python · Java · C# · SQL / SQLite");
            termPrint("Tools      Git · VS Code · PyCharm · Flask · Docker");
        },
        projects() {
            termPrint("registrar · omni · adventure · archive · merge · bot · quake · ai");
            termPrint("Run: open <name>  (example: open registrar)");
        },
        contact() {
            termPrint("Scrolling to the contact form...");
            scrollToSection("contact");
        },
        theme() {
            applyTheme(theme === "light" ? "dark" : "light");
            termPrint("Theme switched to " + theme + ".");
        },
        ai() {
            termPrint("I use AI for ideas, drafts, and study aids — the logic and shipped code are mine.");
        },
        clear() {
            terminalOutput.textContent = "";
        },
        sudo() {
            termPrint("Guest accounts don't get root here. Try the contact form instead.");
        }
    };

    function runCommand(raw) {
        const input = raw.trim();
        if (!input) return;
        termPrint("visitor@portfolio:~$ " + input, "terminal-echo");
        commandHistory.push(input);
        historyIndex = commandHistory.length;

        const parts = input.toLowerCase().split(/\s+/);
        const key = parts[1];

        if (parts[0] === "open") {
            const card = key && document.querySelector('.project-card[data-project="' + key + '"]');
            if (!card) {
                termPrint('No project called "' + (key || "") + '". Type projects to see the list.');
                return;
            }
            const allFilter = document.querySelector('.filter-btn[data-filter="all"]');
            if (allFilter) allFilter.click();
            scrollToSection("projects");
            termPrint("Opening the " + key + " case study...");
            setTimeout(() => openModal(key), reduceMotion ? 80 : 520);
            return;
        }

        if (Object.prototype.hasOwnProperty.call(terminalCommands, parts[0])) {
            terminalCommands[parts[0]]();
        } else {
            termPrint('Unknown command "' + input + '". Type help.');
        }
    }

    terminalForm.addEventListener("submit", (event) => {
        event.preventDefault();
        const value = terminalInput.value;
        terminalInput.value = "";
        runCommand(value);
    });

    terminalInput.addEventListener("keydown", (event) => {
        if (!commandHistory.length) return;
        if (event.key === "ArrowUp") {
            event.preventDefault();
            historyIndex = Math.max(0, historyIndex - 1);
            terminalInput.value = commandHistory[historyIndex];
        } else if (event.key === "ArrowDown") {
            event.preventDefault();
            historyIndex = Math.min(commandHistory.length, historyIndex + 1);
            terminalInput.value = commandHistory[historyIndex] || "";
        }
    });

    terminal.querySelectorAll("[data-cmd]").forEach((button) => {
        button.addEventListener("click", () => {
            runCommand(button.dataset.cmd);
            terminalInput.focus();
        });
    });

    terminal.addEventListener("click", (event) => {
        if (event.target.closest("button, a, input, label")) return;
        terminalInput.focus();
    });

    /* ---------- Footer year ---------- */
    document.getElementById("year").textContent = new Date().getFullYear();
})();
