document.addEventListener("DOMContentLoaded", () => {
    // 1. Quiet 1px reading progress hairline
    const progressBar = document.getElementById("progress-bar");
    let ticking = false;

    const updateProgress = () => {
        const scrollTop = window.scrollY || document.documentElement.scrollTop;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;
        if (progressBar) {
            progressBar.style.width = `${pct}%`;
        }
        ticking = false;
    };

    window.addEventListener("scroll", () => {
        if (!ticking) {
            window.requestAnimationFrame(updateProgress);
            ticking = true;
        }
    }, { passive: true });
    updateProgress();

    // 2. Accessible segmented control for the 3 bridging models
    const tabs = Array.from(document.querySelectorAll('[role="tab"]'));
    const panels = Array.from(document.querySelectorAll('[role="tabpanel"]'));

    const activateTab = (tab) => {
        tabs.forEach((t) => {
            const selected = t === tab;
            t.classList.toggle("is-active", selected);
            t.setAttribute("aria-selected", String(selected));
            t.tabIndex = selected ? 0 : -1;
        });

        const targetId = tab.getAttribute("aria-controls");
        panels.forEach((panel) => {
            const isTarget = panel.id === targetId;
            panel.hidden = !isTarget;
            panel.classList.toggle("is-active", isTarget);
        });
    };

    tabs.forEach((tab, index) => {
        tab.addEventListener("click", () => activateTab(tab));
        tab.addEventListener("keydown", (event) => {
            if (event.key === "ArrowRight") {
                event.preventDefault();
                const next = tabs[(index + 1) % tabs.length];
                activateTab(next);
                next.focus();
            } else if (event.key === "ArrowLeft") {
                event.preventDefault();
                const prev = tabs[(index - 1 + tabs.length) % tabs.length];
                activateTab(prev);
                prev.focus();
            }
        });
    });

    // 3. Minimal sharing links & copy-to-clipboard
    const pageUrl = window.location.href;
    const pageTitle = document.title;

    const shareX = document.getElementById("share-x");
    const shareLinkedIn = document.getElementById("share-linkedin");
    const copyBtn = document.getElementById("copy-link-btn");

    if (shareX) {
        shareX.href = `https://x.com/intent/tweet?text=${encodeURIComponent(pageTitle)}&url=${encodeURIComponent(pageUrl)}`;
    }
    if (shareLinkedIn) {
        shareLinkedIn.href = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(pageUrl)}`;
    }
    if (copyBtn) {
        copyBtn.addEventListener("click", async () => {
            try {
                await navigator.clipboard.writeText(pageUrl);
                copyBtn.textContent = "Copied";
                setTimeout(() => {
                    copyBtn.textContent = "Copy link";
                }, 1800);
            } catch {
                copyBtn.textContent = "Copy failed";
            }
        });
    }
});
