        const FALLBACK_GLOSSARY = [
            { id: 1, uk: "Мова", en: "Language", de: "Sprache", notes: "General term for communication system." },
            { id: 2, uk: "Стек", en: "Stack", de: "Stack", notes: "A pile of something; in computing, a set of software tools." },
            { id: 3, uk: "Словник", en: "Glossary", de: "Glossar", notes: "Alphabetical list of terms in a particular domain." },
            { id: 4, uk: "Розробка", en: "Development", de: "Entwicklung", notes: "Process of creating, testing and maintaining software." },
            { id: 5, uk: "Інновація", en: "Innovation", de: "Innovation", notes: "Implementation of a new or significantly improved product." },
            { id: 6, uk: "Співпраця", en: "Collaboration", de: "Zusammenarbeit", notes: "Working together to create or produce something." },
            { id: 7, uk: "Дослідження", en: "Research", de: "Forschung", notes: "Systematic investigation into a subject." },
            { id: 8, uk: "Ефективність", en: "Efficiency", de: "Effizienz", notes: "Achieving maximum productivity with minimum wasted effort." }
        ];

        let glossary = [];
        let searchQuery = '';
        let debouncedSearch = '';
        let isLoading = true;
        let isDarkMode = false;
        let debounceTimer;

        const searchInput = document.getElementById('search-input');
        const clearBtn = document.getElementById('clear-btn');
        const resultsGrid = document.getElementById('results-grid');
        const statsContainer = document.getElementById('stats-container');
        const errorContainer = document.getElementById('error-container');
        const errorMessage = document.getElementById('error-message');
        const themeIcon = document.getElementById('theme-icon');

        const sanitizeString = (str) => {
            if (str === null || str === undefined) return '';
            return String(str)
                .replace(/[\u200B-\u200D\uFEFF]/g, '')
                .replace(/\s+/g, ' ')
                .trim();
        };

        const validateData = (data) => {
            if (!Array.isArray(data)) return FALLBACK_GLOSSARY;

            return data.map((item, index) => ({
                id: item.ID ?? (index + 1),
                uk: sanitizeString(item.Ukrainian),
                en: sanitizeString(item.English),
                de: sanitizeString(item.German),
                notes: sanitizeString(item.Notes)
            }));
        };

        const normalize = (val) =>
            sanitizeString(val)
                .normalize("NFD")
                .replace(/\p{Diacritic}/gu, "")
                .toLowerCase();

        const handleSearchInput = (e) => {
            searchQuery = e.target.value;
            clearBtn.classList.toggle('hidden', searchQuery.length === 0);

            clearTimeout(debounceTimer);
            debounceTimer = setTimeout(() => {
                debouncedSearch = searchQuery;
                render();
            }, 300);
        };

        const clearSearch = () => {
            searchQuery = '';
            debouncedSearch = '';
            searchInput.value = '';
            clearBtn.classList.add('hidden');
            render();
            searchInput.focus();
        };

        const toggleDarkMode = () => {
            isDarkMode = !isDarkMode;
            document.documentElement.classList.toggle('dark', isDarkMode);
            themeIcon.setAttribute('data-lucide', isDarkMode ? 'sun' : 'moon');
            lucide.createIcons();
        };

        const fetchData = async () => {
            try {
                const res = await fetch('./glossary.json');
                console.log(res);
                if (!res.ok) throw new Error('Fetch failed');
                const data = await res.json();
                glossary = validateData(data);
            } catch (err) {
                console.warn('Using fallback data', err);
                glossary = validateData(FALLBACK_GLOSSARY);
                errorContainer.classList.remove('hidden');
                errorMessage.textContent = 'Using Fallback Data (CORS/Offline Mode)';
            } finally {
                setTimeout(() => {
                    isLoading = false;
                    render();
                }, 500);
            }
        };

        window.addEventListener('keydown', (e) => {
            if (e.key === '/' && document.activeElement.tagName !== 'INPUT') {
                e.preventDefault();
                searchInput.focus();
            }
        });

        const render = () => {
            if (isLoading) {
                resultsGrid.innerHTML = `
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                        ${[1, 2, 3, 4].map(() => `
                            <div class="h-80 bento-card animate-pulse relative overflow-hidden bg-[var(--card-bg)] border border-[var(--card-border)]">
                                <div class="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-full shimmer"></div>
                            </div>
                        `).join('')}
                    </div>
                `;
                return;
            }

            const query = normalize(debouncedSearch.trim());
            const filtered = query
                ? glossary.filter(item =>
                    normalize(item.uk).includes(query) ||
                    normalize(item.en).includes(query) ||
                    normalize(item.de).includes(query) ||
                    normalize(item.notes).includes(query)
                )
                : glossary;

            statsContainer.innerHTML = `
                <span class="w-2 h-2 rounded-full bg-teal-accent animate-pulse"></span>
                <p class="text-[10px] font-black uppercase tracking-widest text-[var(--text-muted)]">
                    Showing ${filtered.length} of ${glossary.length} entries
                </p>
            `;

            if (filtered.length > 0) {
                resultsGrid.innerHTML = `
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
                        ${filtered.map((item, idx) => `
                            <article class="bento-card p-6 md:p-8 flex flex-col h-full result-animation-item shadow-sm" style="animation-delay: ${idx * 0.05}s">
                                <div class="flex-grow flex flex-col">
                                    <div class="flex justify-between items-start gap-4 mb-8">
                                        <div class="bg-teal-accent/10 p-3 rounded-2xl border border-teal-accent/20 shrink-0">
                                            <i data-lucide="layout-grid" size="20" class="text-teal-accent"></i>
                                        </div>
                                        <span class="text-[10px] font-black text-[var(--text-muted)] tracking-widest border border-[var(--card-border)] px-3 py-1 rounded-full shrink-0">
                                            INDEX ${String(item.id).padStart(2, '0')}
                                        </span>
                                    </div>

                                    <div class="flex-grow flex flex-col">
                                        <div class="space-y-3">
                                            <label class="text-[9px] font-black uppercase tracking-[0.3em] text-[var(--text-muted)] opacity-50">
                                                Ukrainian
                                            </label>

                                            <div class="term-block">
                                                <p class="term-primary font-black text-[var(--text-main)]">
                                                    ${item.uk || '—'}
                                                </p>
                                            </div>
                                        </div>

                                        <div class="mt-8 pt-8 border-t border-[var(--card-border)] grid grid-cols-1 md:grid-cols-2 gap-8">
                                            <div class="space-y-2 min-w-0">
                                                <label class="text-[9px] font-black uppercase tracking-[0.3em] text-[var(--text-muted)] opacity-50">
                                                    English
                                                </label>
                                                <p class="term-secondary font-bold text-teal-accent">
                                                    ${item.en || '—'}
                                                </p>
                                            </div>

                                            <div class="space-y-2 min-w-0">
                                                <label class="text-[9px] font-black uppercase tracking-[0.3em] text-[var(--text-muted)] opacity-50">
                                                    German
                                                </label>
                                                <p class="term-secondary font-bold text-[var(--text-main)]">
                                                    ${item.de || '—'}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div class="mt-8 pt-6 border-t border-[var(--card-border)] flex gap-4 items-start">
                                    <i data-lucide="book-open" size="18" class="text-teal-accent shrink-0 mt-0.5"></i>
                                    <p class="term-notes text-sm font-semibold text-[var(--text-muted)] leading-relaxed italic">
                                        ${item.notes || 'Professional contextual notes required.'}
                                    </p>
                                </div>
                            </article>
                        `).join('')}
                    </div>
                `;
            } else {
                resultsGrid.innerHTML = `
                    <div class="text-center py-40 border-2 border-dashed border-[var(--card-border)] rounded-[64px]">
                        <div class="inline-flex items-center justify-center w-24 h-24 bg-[var(--card-bg)] border border-[var(--card-border)] rounded-[40px] mb-8 text-[var(--text-muted)]/20 shadow-inner">
                            <i data-lucide="globe-2" size="48"></i>
                        </div>
                        <h3 class="text-3xl font-black text-[var(--text-main)] mb-3">No Results</h3>
                        <p class="text-[var(--text-muted)] font-bold text-lg mb-10">Try searching for keywords instead of full phrases.</p>
                        <button onclick="clearSearch()" class="px-10 h-16 bg-teal-accent text-white font-black text-xs uppercase tracking-[0.3em] rounded-full hover:scale-105 active:scale-95 transition-all">
                            Reset Engine
                        </button>
                    </div>
                `;
            }

            lucide.createIcons();
        };

        fetchData();
        lucide.createIcons();