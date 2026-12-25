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

    // 4. Passcode-gated (4488) drag-and-drop file attachment
    const PASSCODE = "4488";
    const attachToggleBtn = document.getElementById("attach-toggle-btn");
    const attachDrawer = document.getElementById("attach-drawer");
    const passcodeForm = document.getElementById("passcode-form");
    const passcodeInput = document.getElementById("passcode-input");
    const passcodeStatus = document.getElementById("passcode-status");
    const dropzoneArea = document.getElementById("dropzone-area");
    const dropzone = document.getElementById("dropzone");
    const fileInput = document.getElementById("file-input");
    const attachedList = document.getElementById("attached-list");
    const attachedFiles = [];

    const formatBytes = (bytes) => {
        if (bytes < 1024) return `${bytes} B`;
        if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
        return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
    };

    const renderAttachedFiles = () => {
        if (!attachedList) return;
        attachedList.innerHTML = "";
        attachedFiles.forEach((entry, idx) => {
            const li = document.createElement("li");
            li.className = "attached-item";

            const nameSpan = document.createElement("span");
            nameSpan.className = "attached-name";
            nameSpan.textContent = entry.file.name;

            const metaDiv = document.createElement("div");
            metaDiv.className = "attached-meta";

            const sizeSpan = document.createElement("span");
            sizeSpan.textContent = formatBytes(entry.file.size);

            const dlLink = document.createElement("a");
            dlLink.className = "action-link action-primary";
            dlLink.href = entry.url;
            dlLink.download = entry.file.name;
            dlLink.textContent = "Download";

            const removeBtn = document.createElement("button");
            removeBtn.type = "button";
            removeBtn.className = "action-link";
            removeBtn.textContent = "Remove";
            removeBtn.addEventListener("click", () => {
                URL.revokeObjectURL(entry.url);
                attachedFiles.splice(idx, 1);
                renderAttachedFiles();
            });

            metaDiv.append(sizeSpan, dlLink, removeBtn);
            li.append(nameSpan, metaDiv);
            attachedList.appendChild(li);
        });
    };

    const addFiles = (fileList) => {
        Array.from(fileList || []).forEach((file) => {
            attachedFiles.push({ file, url: URL.createObjectURL(file) });
        });
        renderAttachedFiles();
    };

    if (attachToggleBtn && attachDrawer) {
        attachToggleBtn.addEventListener("click", () => {
            const isHidden = attachDrawer.hidden;
            attachDrawer.hidden = !isHidden;
            attachToggleBtn.setAttribute("aria-expanded", String(isHidden));
            if (isHidden && passcodeInput && !passcodeForm.hidden) {
                passcodeInput.focus();
            }
        });
    }

    if (passcodeForm) {
        passcodeForm.addEventListener("submit", (event) => {
            event.preventDefault();
            if (passcodeInput.value.trim() === PASSCODE) {
                passcodeForm.hidden = true;
                dropzoneArea.hidden = false;
                passcodeStatus.textContent = "";
            } else {
                passcodeStatus.textContent = "Incorrect passcode";
                passcodeInput.select();
            }
        });
    }

    if (dropzone && fileInput) {
        dropzone.addEventListener("click", () => fileInput.click());
        dropzone.addEventListener("keydown", (event) => {
            if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                fileInput.click();
            }
        });
        fileInput.addEventListener("change", () => {
            addFiles(fileInput.files);
            fileInput.value = "";
        });
        ["dragenter", "dragover"].forEach((evtName) => {
            dropzone.addEventListener(evtName, (event) => {
                event.preventDefault();
                dropzone.classList.add("is-dragover");
            });
        });
        ["dragleave", "drop"].forEach((evtName) => {
            dropzone.addEventListener(evtName, (event) => {
                event.preventDefault();
                dropzone.classList.remove("is-dragover");
            });
        });
        dropzone.addEventListener("drop", (event) => {
            if (event.dataTransfer?.files?.length) {
                addFiles(event.dataTransfer.files);
            }
        });
    }
});
