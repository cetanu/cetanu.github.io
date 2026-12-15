(() => {
	let fuse = null;
	let loading = null;
	let selectedIndex = -1;

	function escapeHtml(text) {
		return text
			.replace(/&/g, "&amp;")
			.replace(/</g, "&lt;")
			.replace(/>/g, "&gt;")
			.replace(/"/g, "&quot;");
	}

	async function ensureIndex() {
		if (fuse) return fuse;
		if (loading) return loading;

		const indexEl = document.getElementById("search-index");
		if (!indexEl || typeof Fuse === "undefined") return null;

		loading = fetch(indexEl.textContent.trim())
			.then((res) => {
				if (!res.ok) throw new Error(`HTTP ${res.status}`);
				return res.json();
			})
			.then((docs) => {
				fuse = new Fuse(docs, {
					includeMatches: true,
					ignoreLocation: true,
					threshold: 0.2,
					keys: [
						{ name: "title", weight: 3 },
						{ name: "description", weight: 2 },
						{ name: "body", weight: 1 },
					],
				});
				return fuse;
			})
			.catch((err) => {
				console.error("Failed to load search index:", err);
				loading = null;
				return null;
			});

		return loading;
	}

	function buildSnippet(result) {
		const match = (result.matches || []).find((m) => m.key !== "title" && m.indices && m.indices.length);
		if (!match) {
			return result.item.description ? escapeHtml(result.item.description) : "";
		}

		const [start, end] = match.indices[0];
		const value = match.value || "";
		const pad = 42;
		const sliceStart = Math.max(0, start - pad);
		const sliceEnd = Math.min(value.length, end + pad + 1);
		const prefix = sliceStart > 0 ? "…" : "";
		const suffix = sliceEnd < value.length ? "…" : "";

		const before = escapeHtml(value.slice(sliceStart, start));
		const hit = escapeHtml(value.slice(start, end + 1));
		const after = escapeHtml(value.slice(end + 1, sliceEnd));

		return `${prefix}${before}<mark>${hit}</mark>${after}${suffix}`;
	}

	function init() {
		const toggleBtn = document.getElementById("search-toggle");
		const container = document.getElementById("search-container");
		const input = document.getElementById("search-bar");
		const resultsContainer = document.getElementById("search-results-container");
		const resultsEl = document.getElementById("search-results");

		if (!toggleBtn || !container || !input || !resultsContainer || !resultsEl) return;

		function setOpen(open) {
			container.hidden = !open;
			toggleBtn.setAttribute("aria-expanded", String(open));
			if (open) {
				ensureIndex();
				input.focus();
				input.select();
			} else {
				selectedIndex = -1;
				resultsContainer.hidden = true;
			}
		}

		function updateSelection(items) {
			items.forEach((el, idx) => {
				el.classList.toggle("is-selected", idx === selectedIndex);
			});
			if (selectedIndex >= 0 && items[selectedIndex]) {
				items[selectedIndex].scrollIntoView({ block: "nearest" });
			}
		}

		async function runSearch() {
			const query = input.value.trim();
			selectedIndex = -1;

			if (!query) {
				resultsEl.innerHTML = "";
				resultsContainer.hidden = true;
				return;
			}

			const engine = await ensureIndex();
			if (!engine) return;

			const hits = engine.search(query, { limit: 8 });
			if (!hits.length) {
				resultsEl.innerHTML = `<div class="search-empty">No matches for "${escapeHtml(query)}"</div>`;
				resultsContainer.hidden = false;
				return;
			}

			resultsEl.innerHTML = hits
				.map((hit) => {
					const title = escapeHtml(hit.item.title || hit.item.url);
					const snippet = buildSnippet(hit);
					return `<a class="search-result" role="option" href="${escapeHtml(hit.item.url)}">`
						+ `<span class="result-title">${title}</span>`
						+ (snippet ? `<span class="result-snippet">${snippet}</span>` : "")
						+ `</a>`;
				})
				.join("");
			resultsContainer.hidden = false;
		}

		toggleBtn.addEventListener("click", () => setOpen(container.hidden));
		input.addEventListener("input", runSearch);

		input.addEventListener("keydown", (e) => {
			const items = Array.from(resultsEl.querySelectorAll(".search-result"));
			if (e.key === "Escape") {
				e.preventDefault();
				setOpen(false);
				toggleBtn.focus();
			} else if (e.key === "ArrowDown" && items.length) {
				e.preventDefault();
				selectedIndex = (selectedIndex + 1) % items.length;
				updateSelection(items);
			} else if (e.key === "ArrowUp" && items.length) {
				e.preventDefault();
				selectedIndex = (selectedIndex - 1 + items.length) % items.length;
				updateSelection(items);
			} else if (e.key === "Enter" && selectedIndex >= 0 && items[selectedIndex]) {
				e.preventDefault();
				window.location.href = items[selectedIndex].getAttribute("href");
			}
		});

		document.addEventListener("keydown", (e) => {
			if (e.key === "/" && !e.metaKey && !e.ctrlKey && !e.altKey) {
				const tag = document.activeElement?.tagName;
				if (tag === "INPUT" || tag === "TEXTAREA" || document.activeElement?.isContentEditable) {
					return;
				}
				e.preventDefault();
				setOpen(true);
			} else if (e.key === "Escape" && !container.hidden) {
				setOpen(false);
			}
		});

		document.addEventListener("click", (e) => {
			if (!container.hidden && !container.contains(e.target) && !toggleBtn.contains(e.target)) {
				setOpen(false);
			}
		});
	}

	if (document.readyState === "loading") {
		document.addEventListener("DOMContentLoaded", init);
	} else {
		init();
	}
})();
