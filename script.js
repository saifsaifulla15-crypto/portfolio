(() => {
    "use strict";

    // Enable JS-dependent reveal styles safely (content stays visible if JS fails)
    document.documentElement.classList.add("js-enabled");

    const header = document.getElementById("site-header");
    const scrollProgress = document.getElementById("scroll-progress");
    const typedRoleEl = document.getElementById("typed-role");
    const menuToggle = document.getElementById("menu-toggle");
    const navLinks = document.getElementById("nav-links");
    const navItems = document.querySelectorAll(".nav-links a");
    const sections = document.querySelectorAll("main section[id]");
    const backToTopBtn = document.getElementById("back-to-top");
    const copyEmailBtn = document.getElementById("copy-email-btn");
    const copyEmailLabel = document.getElementById("copy-email-label");
    const filterButtons = document.querySelectorAll(".filter-btn");
    const skillCards = document.querySelectorAll(".skill-card");
    const projectCards = document.querySelectorAll(".project-card");
    const magneticButtons = document.querySelectorAll(".primary-btn");
    const revealElements = document.querySelectorAll(".reveal");
    const timelineWrapper = document.querySelector(".timeline-wrapper");

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isFinePointer = window.matchMedia("(pointer: fine)").matches;

    /* =====================================================
       MOBILE NAVIGATION
    ===================================================== */
    const setMenuState = (isOpen) => {
        if (!menuToggle || !navLinks) return;
        navLinks.classList.toggle("active", isOpen);
        menuToggle.setAttribute("aria-expanded", String(isOpen));
    };

    if (menuToggle && navLinks) {
        menuToggle.addEventListener("click", () => {
            const isOpen = navLinks.classList.contains("active");
            setMenuState(!isOpen);
        });

        navItems.forEach((link) => {
            link.addEventListener("click", () => setMenuState(false));
        });

        document.addEventListener("keydown", (event) => {
            if (event.key === "Escape" && navLinks.classList.contains("active")) {
                setMenuState(false);
                menuToggle.focus();
            }
        });

        document.addEventListener("click", (event) => {
            if (
                navLinks.classList.contains("active") &&
                !navLinks.contains(event.target) &&
                !menuToggle.contains(event.target)
            ) {
                setMenuState(false);
            }
        });
    }

    /* =====================================================
       SCROLL STATE: HEADER, PROGRESS BAR, ACTIVE NAV, TOP
    ===================================================== */
    const updateOnScroll = () => {
        const scrollY = window.scrollY;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;

        if (scrollProgress) {
            const progress = docHeight > 0 ? Math.min(Math.max(scrollY / docHeight, 0), 1) : 0;
            scrollProgress.style.transform = `scaleX(${progress})`;
        }

        if (header) {
            header.classList.toggle("scrolled", scrollY > 16);
        }

        if (backToTopBtn) {
            backToTopBtn.hidden = scrollY < 450;
        }

        let currentSection = "";
        const scrollPosition = scrollY + 140;

        sections.forEach((section) => {
            if (scrollPosition >= section.offsetTop) {
                currentSection = section.getAttribute("id") || "";
            }
        });

        if (currentSection) {
            navItems.forEach((item) => {
                const isActive = item.getAttribute("href") === `#${currentSection}`;
                item.classList.toggle("active", isActive);
            });
        }
    };

    let scrollTicking = false;
    window.addEventListener(
        "scroll",
        () => {
            if (!scrollTicking) {
                window.requestAnimationFrame(() => {
                    updateOnScroll();
                    scrollTicking = false;
                });
                scrollTicking = true;
            }
        },
        { passive: true }
    );

    window.addEventListener("resize", updateOnScroll, { passive: true });
    updateOnScroll();

    if (backToTopBtn) {
        backToTopBtn.addEventListener("click", () => {
            window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" });
        });
    }

    /* =====================================================
       HERO TYPING ANIMATION
    ===================================================== */
    if (typedRoleEl && !prefersReducedMotion) {
        const roles = [
            "Java Full Stack Developer | Backend Developer",
            "Spring Boot & REST API Developer",
            "Microservices & SQL Engineer"
        ];
        let roleIndex = 0;
        let charIndex = roles[0].length;
        let isDeleting = true;

        const tick = () => {
            const current = roles[roleIndex];
            let delay = isDeleting ? 40 : 72;

            if (isDeleting) {
                charIndex -= 1;
                typedRoleEl.textContent = current.slice(0, charIndex);
                if (charIndex === 0) {
                    isDeleting = false;
                    roleIndex = (roleIndex + 1) % roles.length;
                    delay = 380;
                }
            } else {
                charIndex += 1;
                typedRoleEl.textContent = current.slice(0, charIndex);
                if (charIndex === current.length) {
                    isDeleting = true;
                    delay = 2200;
                }
            }

            window.setTimeout(tick, delay);
        };

        // Hold initial full title briefly before starting subtle cycle
        window.setTimeout(tick, 2400);
    }

    /* =====================================================
       SKILLS PROFICIENCY FILTER
    ===================================================== */
    filterButtons.forEach((btn) => {
        btn.addEventListener("click", () => {
            const filter = btn.dataset.filter || "all";

            filterButtons.forEach((otherBtn) => {
                const isSelected = otherBtn === btn;
                otherBtn.classList.toggle("active", isSelected);
                otherBtn.setAttribute("aria-pressed", String(isSelected));
            });

            skillCards.forEach((card) => {
                const tags = card.querySelectorAll(".skill-tag");
                let hasMatch = false;

                tags.forEach((tag) => {
                    const matches = filter === "all" || tag.dataset.level === filter;
                    tag.classList.toggle("is-dimmed", !matches);
                    if (matches) hasMatch = true;
                });

                card.classList.toggle("is-hidden", filter !== "all" && !hasMatch);
            });
        });
    });

    /* =====================================================
       COPY EMAIL BUTTON
    ===================================================== */
    if (copyEmailBtn && copyEmailLabel) {
        let resetTimer = null;

        copyEmailBtn.addEventListener("click", async () => {
            const email = copyEmailBtn.dataset.email || "";
            if (!email) return;

            try {
                if (navigator.clipboard && window.isSecureContext) {
                    await navigator.clipboard.writeText(email);
                } else {
                    const textarea = document.createElement("textarea");
                    textarea.value = email;
                    textarea.setAttribute("readonly", "");
                    textarea.style.position = "fixed";
                    textarea.style.opacity = "0";
                    document.body.appendChild(textarea);
                    textarea.select();
                    document.execCommand("copy");
                    document.body.removeChild(textarea);
                }

                copyEmailLabel.textContent = "Copied!";
                if (resetTimer) window.clearTimeout(resetTimer);
                resetTimer = window.setTimeout(() => {
                    copyEmailLabel.textContent = "Copy Email";
                }, 2200);
            } catch {
                copyEmailLabel.textContent = email;
            }
        });
    }

    /* =====================================================
       DSA COUNTERS & INTERACTIVE FILTERS
    ===================================================== */
    const dsaCounters = document.querySelectorAll("[data-counter]");
    const dsaTopicButtons = document.querySelectorAll("[data-dsa-topic]");
    const dsaGroups = document.querySelectorAll(".dsa-group[data-group]");
    const dsaDiffButtons = document.querySelectorAll("[data-difficulty]");
    const dsaProblemCards = document.querySelectorAll(".dsa-problem-card[data-difficulty]");
    const dsaEmptyState = document.getElementById("dsa-empty-state");

    const animateCounter = (el) => {
        const target = Number(el.dataset.counter || 0);
        const suffix = el.dataset.suffix || "";
        if (!target || prefersReducedMotion) {
            el.textContent = `${target}${suffix}`;
            return;
        }

        const duration = 1100;
        const startTime = performance.now();

        const step = (now) => {
            const elapsed = now - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            el.textContent = `${Math.round(target * eased)}${suffix}`;

            if (progress < 1) {
                window.requestAnimationFrame(step);
            } else {
                el.textContent = `${target}${suffix}`;
            }
        };

        window.requestAnimationFrame(step);
    };

    if (dsaCounters.length) {
        if (prefersReducedMotion || !("IntersectionObserver" in window)) {
            dsaCounters.forEach((el) => {
                el.textContent = `${el.dataset.counter}${el.dataset.suffix || ""}`;
            });
        } else {
            const counterObserver = new IntersectionObserver(
                (entries, obs) => {
                    entries.forEach((entry) => {
                        if (entry.isIntersecting) {
                            animateCounter(entry.target);
                            obs.unobserve(entry.target);
                        }
                    });
                },
                { threshold: 0.4 }
            );
            dsaCounters.forEach((el) => counterObserver.observe(el));
        }
    }

    dsaTopicButtons.forEach((btn) => {
        btn.addEventListener("click", () => {
            const selected = btn.dataset.dsaTopic || "all";

            dsaTopicButtons.forEach((other) => {
                const isSelected = other === btn;
                other.classList.toggle("active", isSelected);
                other.setAttribute("aria-pressed", String(isSelected));
            });

            dsaGroups.forEach((group) => {
                const show = selected === "all" || group.dataset.group === selected;
                group.classList.toggle("is-hidden", !show);
            });
        });
    });

    dsaDiffButtons.forEach((btn) => {
        btn.addEventListener("click", () => {
            const selected = btn.dataset.difficulty || "all";
            let visibleCount = 0;

            dsaDiffButtons.forEach((other) => {
                const isSelected = other === btn;
                other.classList.toggle("active", isSelected);
                other.setAttribute("aria-pressed", String(isSelected));
            });

            dsaProblemCards.forEach((card) => {
                const show = selected === "all" || card.dataset.difficulty === selected;
                card.classList.toggle("is-hidden", !show);
                if (show) visibleCount += 1;
            });

            if (dsaEmptyState) {
                dsaEmptyState.hidden = visibleCount > 0;
            }
        });
    });

    /* =====================================================
       DSA TOPIC DETAIL MODAL (23 TOPICS, ZERO FAKE DATA)
    ===================================================== */
    const dsaTopicData = {
        arrays: {
            category: "Data Structure",
            title: "Arrays",
            status: "Comfortable",
            statusClass: "status-comfortable",
            desc: "Contiguous indexed storage for constant-time reads. Forms the foundation for in-place updates, rotations, subarrays, and range queries in Java.",
            patterns: ["Two Pointers", "Sliding Window", "Prefix Sum", "Kadane's Algorithm", "Binary Search"]
        },
        strings: {
            category: "Data Structure",
            title: "Strings",
            status: "Comfortable",
            statusClass: "status-comfortable",
            desc: "Immutable character sequences in Java, often optimized with StringBuilder and frequency arrays for parsing, matching, and palindrome problems.",
            patterns: ["Two Pointers", "Sliding Window", "Hashing", "Frequency Counting"]
        },
        "linked-lists": {
            category: "Data Structure",
            title: "Linked Lists",
            status: "Practising",
            statusClass: "status-practising",
            desc: "Dynamic node-based structures linked by references. Builds skill in pointer manipulation, reversal, cycle checks, and merging sorted lists.",
            patterns: ["Fast & Slow Pointers", "Two Pointers", "Recursion", "Dummy Node"]
        },
        stack: {
            category: "Data Structure",
            title: "Stack",
            status: "Comfortable",
            statusClass: "status-comfortable",
            desc: "Last-In, First-Out (LIFO) structure used for nested validation, undo history, call stacks, and next-greater-element problems.",
            patterns: ["Monotonic Stack", "Parentheses Matching", "Expression Evaluation"]
        },
        queue: {
            category: "Data Structure",
            title: "Queue",
            status: "Practising",
            statusClass: "status-practising",
            desc: "First-In, First-Out (FIFO) structure essential for scheduling, buffering, deque sliding windows, and breadth-first traversals.",
            patterns: ["BFS & DFS", "Monotonic Deque", "Level Order Traversal"]
        },
        "hashmap-hashset": {
            category: "Data Structure",
            title: "HashMap & HashSet",
            status: "Comfortable",
            statusClass: "status-comfortable",
            desc: "Hash-based Java Collections providing average O(1) lookup, insertion, and membership checks for counting, deduplicating, and complement queries.",
            patterns: ["Hashing", "Frequency Map", "Prefix Sum + Map", "Grouping"]
        },
        trees: {
            category: "Data Structure",
            title: "Trees",
            status: "Practising",
            statusClass: "status-practising",
            desc: "Acyclic hierarchical structures with root, parent, and child nodes. Frequently traversed recursively or level-by-level with a Queue.",
            patterns: ["DFS Traversals", "BFS / Level Order", "Recursion"]
        },
        "binary-trees": {
            category: "Data Structure",
            title: "Binary Trees",
            status: "Practising",
            statusClass: "status-practising",
            desc: "Trees where each node has at most two children. Core problems focus on inorder, preorder, postorder, height, symmetry, and path sums.",
            patterns: ["Recursion", "BFS & DFS", "Divide & Conquer"]
        },
        bst: {
            category: "Data Structure",
            title: "Binary Search Trees",
            status: "Learning",
            statusClass: "status-learning",
            desc: "Ordered binary trees where left values are smaller and right values are larger, enabling logarithmic search when balanced.",
            patterns: ["Binary Search", "Inorder Traversal", "Recursion"]
        },
        heap: {
            category: "Data Structure",
            title: "Heap / Priority Queue",
            status: "Learning",
            statusClass: "status-learning",
            desc: "Complete binary tree structure exposed via Java's PriorityQueue for efficiently retrieving minimum or maximum elements.",
            patterns: ["Top-K Elements", "Two Heaps", "Greedy Algorithms"]
        },
        graphs: {
            category: "Data Structure",
            title: "Graphs",
            status: "Learning",
            statusClass: "status-learning",
            desc: "Networks of vertices and edges represented with adjacency lists or matrices. Essential for connectivity, shortest paths, and dependency modeling.",
            patterns: ["BFS & DFS", "Connected Components", "Topological Basics"]
        },
        "two-pointers": {
            category: "Algorithm Pattern",
            title: "Two Pointers",
            status: "Comfortable",
            statusClass: "status-comfortable",
            desc: "Uses two coordinated indices moving toward each other or in the same direction to avoid nested loops and save extra space.",
            patterns: ["Arrays", "Strings", "Linked Lists", "Sorting"]
        },
        "sliding-window": {
            category: "Algorithm Pattern",
            title: "Sliding Window",
            status: "Practising",
            statusClass: "status-practising",
            desc: "Maintains a moving contiguous range to compute optimal subarray or substring results in linear time without recomputing overlaps.",
            patterns: ["Arrays", "Strings", "HashMap & HashSet"]
        },
        "binary-search": {
            category: "Algorithm Pattern",
            title: "Binary Search",
            status: "Comfortable",
            statusClass: "status-comfortable",
            desc: "Repeatedly halves a monotonic search space to locate targets, lower/upper bounds, or optimal feasible answers in O(log n) time.",
            patterns: ["Arrays", "Sorted Spaces", "Binary Search on Answer"]
        },
        sorting: {
            category: "Algorithm Pattern",
            title: "Sorting",
            status: "Comfortable",
            statusClass: "status-comfortable",
            desc: "Arranges elements in order using built-in Java sorting, custom Comparators, and classic algorithms to unlock simpler downstream logic.",
            patterns: ["Two Pointers", "Greedy Algorithms", "Intervals"]
        },
        recursion: {
            category: "Algorithm Pattern",
            title: "Recursion",
            status: "Practising",
            statusClass: "status-practising",
            desc: "Solves a problem by breaking it down into smaller identical instances with clear base cases and clean call-stack transitions.",
            patterns: ["Backtracking", "Trees", "Dynamic Programming"]
        },
        backtracking: {
            category: "Algorithm Pattern",
            title: "Backtracking",
            status: "Learning",
            statusClass: "status-learning",
            desc: "Systematically explores candidate solutions via recursion, undoing choices that violate constraints to generate subsets or permutations.",
            patterns: ["Recursion", "Decision Trees", "Pruning"]
        },
        kadane: {
            category: "Algorithm Pattern",
            title: "Kadane's Algorithm",
            status: "Practising",
            statusClass: "status-practising",
            desc: "Tracks the best running subarray ending at each index to find the maximum contiguous sum in a single linear pass.",
            patterns: ["Arrays", "Dynamic Programming", "Prefix Sum"]
        },
        "prefix-sum": {
            category: "Algorithm Pattern",
            title: "Prefix Sum",
            status: "Practising",
            statusClass: "status-practising",
            desc: "Precomputes cumulative totals so range sums and target-sum subarray counts can be answered quickly without repeated loops.",
            patterns: ["Arrays", "HashMap & HashSet", "Range Queries"]
        },
        hashing: {
            category: "Algorithm Pattern",
            title: "Hashing",
            status: "Comfortable",
            statusClass: "status-comfortable",
            desc: "Trades modest memory for fast O(1) average lookup using hash maps and sets to detect duplicates, count frequencies, and match pairs.",
            patterns: ["HashMap & HashSet", "Arrays", "Strings"]
        },
        greedy: {
            category: "Algorithm Pattern",
            title: "Greedy Algorithms",
            status: "Learning",
            statusClass: "status-learning",
            desc: "Builds a solution step by step by making the locally optimal choice, commonly applied to scheduling, intervals, and minimum-step tasks.",
            patterns: ["Sorting", "Heap / Priority Queue", "Intervals"]
        },
        dp: {
            category: "Algorithm Pattern",
            title: "Dynamic Programming",
            status: "Learning",
            statusClass: "status-learning",
            desc: "Optimizes problems with overlapping subproblems and optimal substructure by storing intermediate results via memoization or tabulation.",
            patterns: ["Recursion", "1D / 2D States", "Kadane's Algorithm"]
        },
        "bfs-dfs": {
            category: "Algorithm Pattern",
            title: "BFS & DFS",
            status: "Learning",
            statusClass: "status-learning",
            desc: "Foundational traversal techniques exploring level-by-level with a Queue (BFS) or branch-by-branch with recursion/Stack (DFS).",
            patterns: ["Queue", "Stack", "Trees", "Graphs"]
        }
    };

    const dsaModal = document.getElementById("dsa-modal");
    const dsaModalClose = document.getElementById("dsa-modal-close");
    const dsaModalCategory = document.getElementById("dsa-modal-category");
    const dsaModalTitle = document.getElementById("dsa-modal-title");
    const dsaModalStatus = document.getElementById("dsa-modal-status");
    const dsaModalDesc = document.getElementById("dsa-modal-desc");
    const dsaModalPatterns = document.getElementById("dsa-modal-patterns");
    const dsaTopicCards = document.querySelectorAll(".dsa-topic-card[data-topic-id]");
    let lastFocusedCard = null;

    const closeDsaModal = () => {
        if (!dsaModal || dsaModal.hidden) return;
        dsaModal.hidden = true;
        document.body.classList.remove("modal-open");
        if (lastFocusedCard) {
            lastFocusedCard.focus();
            lastFocusedCard = null;
        }
    };

    const openDsaModal = (topicId, triggerEl) => {
        const data = dsaTopicData[topicId];
        if (!dsaModal || !data) return;

        lastFocusedCard = triggerEl || null;
        dsaModalCategory.textContent = data.category;
        dsaModalTitle.textContent = data.title;
        dsaModalDesc.textContent = data.desc;

        dsaModalStatus.className = `dsa-status ${data.statusClass}`;
        dsaModalStatus.innerHTML = `<i class="status-dot dot-${data.status.toLowerCase()}" aria-hidden="true"></i>${data.status}`;

        dsaModalPatterns.innerHTML = "";
        data.patterns.forEach((pattern) => {
            const span = document.createElement("span");
            span.textContent = pattern;
            dsaModalPatterns.appendChild(span);
        });

        dsaModal.hidden = false;
        document.body.classList.add("modal-open");
        if (dsaModalClose) dsaModalClose.focus();
    };

    dsaTopicCards.forEach((card) => {
        card.addEventListener("click", () => {
            openDsaModal(card.dataset.topicId, card);
        });
    });

    if (dsaModal) {
        if (dsaModalClose) {
            dsaModalClose.addEventListener("click", closeDsaModal);
        }

        dsaModal.querySelectorAll("[data-close-modal]").forEach((el) => {
            el.addEventListener("click", closeDsaModal);
        });

        document.addEventListener("keydown", (event) => {
            if (event.key === "Escape" && !dsaModal.hidden) {
                closeDsaModal();
            }
        });
    }

    /* =====================================================
       SCROLL REVEAL & STAGGERED DELAYS
    ===================================================== */
    // Apply subtle stagger delays to skill cards, project cards, and DSA cards
    skillCards.forEach((card, index) => {
        card.style.setProperty("--reveal-delay", `${(index % 3) * 70}ms`);
    });

    projectCards.forEach((card, index) => {
        card.style.setProperty("--reveal-delay", `${index * 110}ms`);
    });

    document.querySelectorAll(".dsa-topic-card, .dsa-problem-card").forEach((card, index) => {
        card.style.setProperty("--reveal-delay", `${(index % 3) * 60}ms`);
    });

    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
        revealElements.forEach((el) => el.classList.add("is-visible"));
        if (timelineWrapper) timelineWrapper.classList.add("is-visible");
    } else {
        const observer = new IntersectionObserver(
            (entries, obs) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add("is-visible");
                        obs.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.12, rootMargin: "0px 0px -36px 0px" }
        );

        revealElements.forEach((el) => observer.observe(el));
        if (timelineWrapper) observer.observe(timelineWrapper);
    }

    /* =====================================================
       DESKTOP-ONLY: PROJECT CARD 3D TILT
    ===================================================== */
    if (isFinePointer && !prefersReducedMotion) {
        projectCards.forEach((card) => {
            const maxTilt = 4.5;

            card.addEventListener("mousemove", (event) => {
                const rect = card.getBoundingClientRect();
                const x = (event.clientX - rect.left) / rect.width;
                const y = (event.clientY - rect.top) / rect.height;
                const rotateX = (0.5 - y) * maxTilt * 2;
                const rotateY = (x - 0.5) * maxTilt * 2;

                card.style.transform = `perspective(900px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-5px)`;
            });

            card.addEventListener("mouseleave", () => {
                card.style.transform = "";
            });
        });

        /* =====================================================
           DESKTOP-ONLY: SUBTLE MAGNETIC PRIMARY BUTTONS
        ===================================================== */
        magneticButtons.forEach((btn) => {
            const strength = 0.18;

            btn.addEventListener("mousemove", (event) => {
                const rect = btn.getBoundingClientRect();
                const deltaX = (event.clientX - (rect.left + rect.width / 2)) * strength;
                const deltaY = (event.clientY - (rect.top + rect.height / 2)) * strength;
                btn.style.transform = `translate(${deltaX.toFixed(2)}px, ${deltaY.toFixed(2)}px)`;
            });

            btn.addEventListener("mouseleave", () => {
                btn.style.transform = "";
            });
        });
    }
})();
