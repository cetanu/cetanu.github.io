(() => {
	async function copyText(text) {
		if (navigator.clipboard && window.isSecureContext) {
			await navigator.clipboard.writeText(text);
			return;
		}
		const textarea = document.createElement("textarea");
		textarea.value = text;
		textarea.setAttribute("readonly", "");
		textarea.style.position = "fixed";
		textarea.style.opacity = "0";
		document.body.appendChild(textarea);
		textarea.select();
		const ok = document.execCommand("copy");
		document.body.removeChild(textarea);
		if (!ok) throw new Error("Copy failed");
	}

	function detectLanguage(pre) {
		const code = pre.querySelector("code");
		if (code && code.dataset.lang) return code.dataset.lang;
		const sources = [pre.className, code ? code.className : ""].join(" ");
		const match = sources.match(/language-([a-z0-9_+-]+)/i);
		if (match) return match[1];
		return "text";
	}

	function enhanceCodeBlocks() {
		document.querySelectorAll("#main-content pre").forEach((pre) => {
			if (pre.classList.contains("not-found-sigil") || pre.closest(".code-pane")) return;

			const lang = detectLanguage(pre);
			const pane = document.createElement("div");
			pane.className = "code-pane";

			const bar = document.createElement("div");
			bar.className = "code-pane-bar";

			const meta = document.createElement("div");
			meta.className = "code-pane-meta";
			meta.innerHTML = `<span class="code-pane-dots" aria-hidden="true"><span></span><span></span><span></span></span><span class="code-pane-lang">${lang}</span>`;

			const btn = document.createElement("button");
			btn.type = "button";
			btn.className = "code-copy-btn";
			btn.textContent = "copy";
			btn.setAttribute("aria-label", "Copy code to clipboard");

			let resetTimer = null;
			btn.addEventListener("click", async () => {
				const text = (pre.querySelector("code") || pre).innerText;
				clearTimeout(resetTimer);
				try {
					await copyText(text);
					btn.textContent = "copied ✓";
					btn.classList.add("is-copied");
					resetTimer = setTimeout(() => {
						btn.textContent = "copy";
						btn.classList.remove("is-copied");
					}, 1800);
				} catch {
					btn.textContent = "error";
					resetTimer = setTimeout(() => {
						btn.textContent = "copy";
					}, 1800);
				}
			});

			bar.appendChild(meta);
			bar.appendChild(btn);

			pre.parentNode.insertBefore(pane, pre);
			pane.appendChild(bar);
			pane.appendChild(pre);
		});
	}

	function setupCopyLink() {
		const btn = document.getElementById("copy-link");
		if (!btn) return;

		const icon = btn.querySelector(".cmd-icon");
		const label = btn.querySelector(".cmd-label");
		const defaultIcon = icon ? icon.textContent : "";
		const defaultLabel = label ? label.textContent : btn.textContent;
		let resetTimer = null;

		btn.addEventListener("click", async () => {
			const url = btn.dataset.url || window.location.href;
			clearTimeout(resetTimer);
			try {
				await copyText(url);
				if (icon) icon.textContent = "✓";
				if (label) label.textContent = "Copied";
				else btn.textContent = "Copied ✓";
				btn.classList.add("is-copied");
				resetTimer = setTimeout(() => {
					if (icon) icon.textContent = defaultIcon;
					if (label) label.textContent = defaultLabel;
					else btn.textContent = defaultLabel;
					btn.classList.remove("is-copied");
				}, 1800);
			} catch {
				if (label) label.textContent = "Error";
				else btn.textContent = "Error";
				resetTimer = setTimeout(() => {
					if (icon) icon.textContent = defaultIcon;
					if (label) label.textContent = defaultLabel;
					else btn.textContent = defaultLabel;
				}, 1800);
			}
		});
	}

	function init() {
		enhanceCodeBlocks();
		setupCopyLink();
	}

	if (document.readyState === "loading") {
		document.addEventListener("DOMContentLoaded", init);
	} else {
		init();
	}
})();
