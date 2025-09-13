document.addEventListener('DOMContentLoaded', () => {
    // --- Theme Management ---
    const themeToggleBtn = document.getElementById('theme-toggle-btn');
    const themeIcon = document.querySelector('.theme-icon');

    // Get saved theme or default to system preference
    const getSavedTheme = () => {
        return chrome.storage.local.get(['theme']).then(result => {
            return result.theme || null; // Return null if no saved theme
        });
    };

    // Detect system theme
    const getSystemTheme = () => {
        return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    };

    // Apply theme to document
    const applyTheme = (theme) => {
        const root = document.documentElement;
        console.log('Applying theme:', theme);

        // Remove existing theme classes
        root.classList.remove('light', 'dark');

        // Apply theme class
        root.classList.add(theme);
        updateThemeIcon(theme);
    };

    // Update theme toggle icon
    const updateThemeIcon = (theme) => {
        const icons = {
            'light': '☀️',
            'dark': '🌙'
        };

        themeIcon.textContent = icons[theme];
    };

    // Save theme preference
    const saveTheme = (theme) => {
        chrome.storage.local.set({ theme: theme });
    };

    // Toggle between light and dark only
    const toggleTheme = () => {
        getSavedTheme().then(currentTheme => {
            const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
            saveTheme(newTheme);
            applyTheme(newTheme);
        });
    };

    // Initialize theme - only check system on first load
    getSavedTheme().then(savedTheme => {
        const themeToApply = savedTheme || getSystemTheme(); // Use system theme only if no saved theme
        if (!savedTheme) {
            // Save the system theme as the initial preference
            saveTheme(themeToApply);
        }
        applyTheme(themeToApply);
    });

    // Theme toggle button event listener
    themeToggleBtn.addEventListener('click', toggleTheme);

    // --- Storage Change Listener for Auto-Updates ---
    let isUpdatingFromStorage = false;
    let lastManualUpdate = {};

    chrome.storage.onChanged.addListener((changes, namespace) => {
        if (namespace === 'local' && !isUpdatingFromStorage) {
            const now = Date.now();

            // Handle theme changes
            if (changes.theme) {
                applyTheme(changes.theme.newValue);
            }

            if (changes.notes) {
                // Avoid double-rendering if we just manually updated
                if (!lastManualUpdate.notes || now - lastManualUpdate.notes > 100) {
                    const newNotes = changes.notes.newValue || [];
                    renderNotes(migrateNotes(newNotes));
                }
            }
            if (changes.links) {
                // Avoid double-rendering if we just manually updated
                if (!lastManualUpdate.links || now - lastManualUpdate.links > 100) {
                    const newLinks = changes.links.newValue || [];
                    renderLinks(newLinks);
                }
            }
            if (changes.creds) {
                // Avoid double-rendering if we just manually updated
                if (!lastManualUpdate.creds || now - lastManualUpdate.creds > 100) {
                    const newCreds = changes.creds.newValue || [];
                    renderCreds(newCreds);
                }
            }
        }
    });

    // --- Tab Switching Logic ---
    const tabButtons = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');

    tabButtons.forEach(button => {
        button.addEventListener('click', () => {
            // Remove active class from all buttons and content
            tabButtons.forEach(btn => btn.classList.remove('active'));
            tabContents.forEach(content => content.classList.remove('active'));

            // Add active class to the clicked button and corresponding content
            button.classList.add('active');
            document.getElementById(button.dataset.tab).classList.add('active');
        });
    });

    // --- New Tab Button Logic ---
    const openDefaultTabBtn = document.getElementById('open-default-tab-btn');

    if (openDefaultTabBtn) {
        openDefaultTabBtn.addEventListener('click', () => {
            try {
                // Check if we're in a Chrome-based browser
                if (typeof chrome !== 'undefined' && chrome.tabs) {
                    // For Chrome extensions, use the Chrome API
                    chrome.tabs.create({ url: 'chrome://newtab/' });
                } else {
                    // Fallback: open a new blank tab
                    window.open('about:blank', '_blank');
                }
            } catch (error) {
                console.warn('Failed to open new tab:', error);
                // Fallback to opening a blank page
                window.open('about:blank', '_blank');
            }
        });
    } else {
        console.warn('Element with ID "open-default-tab-btn" not found');
    }

    // --- URL Paste Helper Logic ---
    const pasteUrlInput = document.getElementById('paste-url-input');
    const linkTitleInput = document.getElementById('link-title-input');
    const linkUrlInput = document.getElementById('link-url-input');

    // Function to extract title from URL or fetch it
    const getTitleFromUrl = async (url) => {
        try {
            const urlObj = new URL(url);
            const hostname = urlObj.hostname.replace(/^www\./, '');

            // Try to extract from pathname first
            const pathname = urlObj.pathname;
            if (pathname !== '/' && pathname !== '') {
                const pathParts = pathname.split('/').filter(part => part.length > 0);
                if (pathParts.length > 0) {
                    const lastPart = pathParts[pathParts.length - 1];
                    const cleaned = decodeURIComponent(lastPart)
                        .replace(/\.[a-zA-Z0-9]+$/, '')
                        .replace(/[-_]/g, ' ')
                        .replace(/\b\w/g, l => l.toUpperCase());

                    if (cleaned.length > 0 && cleaned.length < 50) {
                        return cleaned;
                    }
                }
            }

            // Fallback to hostname
            return hostname.charAt(0).toUpperCase() + hostname.slice(1);
        } catch (error) {
            return 'Link';
        }
    };

    // Handle paste URL input
    pasteUrlInput.addEventListener('paste', async (e) => {
        // Small delay to let the paste complete
        setTimeout(async () => {
            const url = pasteUrlInput.value.trim();
            if (url) {
                try {
                    new URL(url); // Validate URL
                    linkUrlInput.value = url;

                    // Generate title
                    const title = await getTitleFromUrl(url);
                    linkTitleInput.value = title;

                    // Clear paste input
                    pasteUrlInput.value = '';

                    // Focus on title input for editing
                    linkTitleInput.focus();
                    linkTitleInput.select();
                } catch (error) {
                    // Invalid URL, show feedback
                    pasteUrlInput.classList.add('border-red-500');
                    setTimeout(() => {
                        pasteUrlInput.classList.remove('border-red-500');
                    }, 2000);
                }
            }
        }, 10);
    });

    // Handle manual input in paste field
    pasteUrlInput.addEventListener('input', async (e) => {
        const url = e.target.value.trim();
        if (url) {
            try {
                new URL(url); // Validate URL
                // Valid URL detected
                pasteUrlInput.classList.add('border-green-500');
                pasteUrlInput.classList.remove('border-red-500');
            } catch (error) {
                // Reset border if invalid
                pasteUrlInput.classList.remove('border-green-500', 'border-red-500');
            }
        }
    });

    // Handle Enter key in paste input
    pasteUrlInput.addEventListener('keypress', async (e) => {
        if (e.key === 'Enter') {
            const url = pasteUrlInput.value.trim();
            if (url) {
                try {
                    new URL(url); // Validate URL
                    linkUrlInput.value = url;

                    // Generate title
                    const title = await getTitleFromUrl(url);
                    linkTitleInput.value = title;

                    // Clear paste input
                    pasteUrlInput.value = '';
                    pasteUrlInput.classList.remove('border-green-500', 'border-red-500');

                    // Focus on title input
                    linkTitleInput.focus();
                    linkTitleInput.select();
                } catch (error) {
                    // Invalid URL
                    pasteUrlInput.classList.add('border-red-500');
                    setTimeout(() => {
                        pasteUrlInput.classList.remove('border-red-500');
                    }, 2000);
                }
            }
        }
    });

    // --- Utility Functions ---

    // Generate a title from note text (first 50 characters)
    const generateNoteTitle = (text) => {
        if (!text || text.trim().length === 0) return 'Untitled Note';

        const cleaned = text.trim().replace(/\s+/g, ' ');
        return cleaned.length <= 50 ? cleaned : cleaned.substring(0, 47) + '...';
    };

    // Migrate old notes to new format if needed
    const migrateNotes = (notes) => {
        return notes.map(note => {
            if (typeof note === 'string') {
                return {
                    id: Date.now() + Math.random(),
                    title: generateNoteTitle(note),
                    content: note,
                    expanded: false,
                    timestamp: new Date().toISOString()
                };
            }
            return note;
        });
    };

    // --- Existing Data Logic ---

    // Get references to all forms and lists
    const linkForm = document.getElementById('link-form');
    const credForm = document.getElementById('cred-form');
    const noteForm = document.getElementById('note-form');

    const linkList = document.getElementById('link-list');
    const credList = document.getElementById('cred-list');
    const noteList = document.getElementById('note-list');

    // Function to load data from chrome.storage
    const loadData = (key, renderFunc) => {
        chrome.storage.local.get([key], (result) => {
            let items = result[key] || [];

            // Migrate notes if needed
            if (key === 'notes') {
                items = migrateNotes(items);
                saveData(key, items); // Save migrated data
            }

            renderFunc(items);
        });
    };

    // Function to save data to chrome.storage
    const saveData = (key, data, isManualUpdate = false) => {
        isUpdatingFromStorage = true;
        if (isManualUpdate) {
            lastManualUpdate[key] = Date.now();
        }
        chrome.storage.local.set({ [key]: data }, () => {
            isUpdatingFromStorage = false;
        });
    };

    // --- Render Functions ---
    // --- Render Functions ---
    const renderLinks = (links) => {
        linkList.innerHTML = '';
        links.forEach((link, index) => {
            const li = document.createElement('li');
            li.className = 'item-card break-all';
            const context = link.context ? ` <span class="context text-xs italic">(${link.context})</span>` : '';
            li.innerHTML = `
                <div class="link-content flex-grow">
                    <a href="${link.url}" target="_blank">${link.title}</a>
                    ${context}
                </div>
                <div class="item-actions flex gap-1 items-center">
                    <button class="copy-btn" data-url="${link.url}" title="Copy URL">📋</button>
                    <button class="delete-btn" data-index="${index}" data-type="link">×</button>
                </div>
            `;
            linkList.appendChild(li);
        });
    };

    const renderCreds = (creds) => {
        credList.innerHTML = '';
        creds.forEach((cred, index) => {
            const li = document.createElement('li');
            li.className = 'item-card';
            const autoSavedBadge = cred.autoSaved ? ' <span class="auto-saved-badge text-xs">🤖</span>' : '';
            const updatedBadge = cred.updated ? ' <span class="updated-badge text-xs">🔄</span>' : '';

            li.innerHTML = `
                <div class="cred-content flex-grow">
                    <div><strong>${cred.site}</strong>${autoSavedBadge}${updatedBadge}</div>
                    <div class="cred-details flex items-center gap-2 mt-1 text-sm">
                        <span>User: ${cred.user}</span>
                        <button class="show-password-btn" data-index="${index}" data-shown="false">👁️</button>
                        <span class="password-field" data-index="${index}" style="display: none;">Pass: ${cred.pass}</span>
                    </div>
                </div>
                <button class="delete-btn" data-index="${index}" data-type="cred">×</button>
            `;
            credList.appendChild(li);
        });
    };

    const renderNotes = (notes) => {
        noteList.innerHTML = '';
        notes.forEach((note, index) => {
            const li = document.createElement('li');
            li.className = 'note-item item-card';
            li.innerHTML = `
                <div class="note-header" data-index="${index}">
                    <div class="note-title font-medium flex-grow">${note.title}</div>
                    <div class="note-actions flex gap-2 items-center">
                        <button class="expand-btn" data-index="${index}">
                            ${note.expanded ? '▼' : '▶'}
                        </button>
                        <button class="delete-btn" data-index="${index}" data-type="note">×</button>
                    </div>
                </div>
                <div class="note-content ${note.expanded ? 'expanded' : 'collapsed'}">
                    ${note.content.replace(/\n/g, '<br>')}
                </div>
            `;
            noteList.appendChild(li);
        });
    };
    // --- Event Listeners for Forms ---
    linkForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const title = document.getElementById('link-title-input').value;
        const url = document.getElementById('link-url-input').value;
        chrome.storage.local.get(['links'], (result) => {
            const links = result.links || [];
            const newLink = {
                title,
                url,
                context: 'manually added',
                timestamp: new Date().toISOString()
            };
            links.unshift(newLink);
            saveData('links', links, true); // Mark as manual update
            renderLinks(links); // Immediate UI update
            linkForm.reset();
        });
    });

    credForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const site = document.getElementById('cred-site-input').value;
        const user = document.getElementById('cred-user-input').value;
        const pass = document.getElementById('cred-pass-input').value;
        chrome.storage.local.get(['creds'], (result) => {
            const creds = result.creds || [];
            const newCred = {
                site,
                user,
                pass,
                timestamp: new Date().toISOString(),
                autoSaved: false
            };
            creds.unshift(newCred);
            saveData('creds', creds, true); // Mark as manual update
            renderCreds(creds); // Immediate UI update
            credForm.reset();
        });
    });

    noteForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const noteText = document.getElementById('note-input').value;
        chrome.storage.local.get(['notes'], (result) => {
            const notes = result.notes || [];
            const newNote = {
                id: Date.now() + Math.random(),
                title: generateNoteTitle(noteText),
                content: noteText,
                expanded: false,
                timestamp: new Date().toISOString()
            };
            notes.unshift(newNote);
            saveData('notes', notes, true); // Mark as manual update
            renderNotes(notes); // Immediate UI update
            noteForm.reset();
        });
    });

    // --- Event Listener for various actions ---
    document.body.addEventListener('click', (e) => {
        // Handle delete buttons
        if (e.target && e.target.classList.contains('delete-btn')) {
            const index = parseInt(e.target.dataset.index, 10);
            const type = e.target.dataset.type;
            const keyMap = { link: 'links', cred: 'creds', note: 'notes' };
            const renderMap = { link: renderLinks, cred: renderCreds, note: renderNotes };
            const key = keyMap[type];

            if (key) {
                chrome.storage.local.get([key], (result) => {
                    const items = result[key] || [];
                    items.splice(index, 1);
                    saveData(key, items, true); // Mark as manual update
                    renderMap[type](items); // Immediate UI update
                });
            }
        }

        // Handle copy buttons
        if (e.target && e.target.classList.contains('copy-btn')) {
            const url = e.target.dataset.url;
            navigator.clipboard.writeText(url).then(() => {
                // Visual feedback
                const originalText = e.target.textContent;
                e.target.textContent = '✓';
                setTimeout(() => {
                    e.target.textContent = originalText;
                }, 1000);
            });
        }

        // Handle password show/hide buttons
        if (e.target && e.target.classList.contains('show-password-btn')) {
            const index = e.target.dataset.index;
            const passwordField = document.querySelector(`.password-field[data-index="${index}"]`);
            const isShown = e.target.dataset.shown === 'true';

            if (isShown) {
                passwordField.style.display = 'none';
                e.target.textContent = '👁️';
                e.target.dataset.shown = 'false';
            } else {
                passwordField.style.display = 'inline';
                e.target.textContent = '🙈';
                e.target.dataset.shown = 'true';
            }
        }

        // Handle note expansion - expand button
        if (e.target && e.target.classList.contains('expand-btn')) {
            const index = parseInt(e.target.dataset.index, 10);
            chrome.storage.local.get(['notes'], (result) => {
                const notes = result.notes || [];
                if (notes[index]) {
                    notes[index].expanded = !notes[index].expanded;
                    saveData('notes', notes, true); // Mark as manual update
                    renderNotes(notes); // Immediate UI update
                }
            });
        }

        // Handle note expansion - clicking on note header (but not on buttons)
        if (e.target && e.target.classList.contains('note-header')) {
            // Only expand if we didn't click on a button inside the header
            if (!e.target.querySelector('.expand-btn').contains(e.target) &&
                !e.target.querySelector('.delete-btn').contains(e.target)) {
                const index = parseInt(e.target.dataset.index, 10);
                chrome.storage.local.get(['notes'], (result) => {
                    const notes = result.notes || [];
                    if (notes[index]) {
                        notes[index].expanded = !notes[index].expanded;
                        saveData('notes', notes, true); // Mark as manual update
                        renderNotes(notes); // Immediate UI update
                    }
                });
            }
        }

        // Handle note expansion - clicking on note title
        if (e.target && e.target.classList.contains('note-title')) {
            // Find the parent note-header to get the index
            const noteHeader = e.target.closest('.note-header');
            if (noteHeader) {
                const index = parseInt(noteHeader.dataset.index, 10);
                chrome.storage.local.get(['notes'], (result) => {
                    const notes = result.notes || [];
                    if (notes[index]) {
                        notes[index].expanded = !notes[index].expanded;
                        saveData('notes', notes, true); // Mark as manual update
                        renderNotes(notes); // Immediate UI update
                    }
                });
            }
        }
    });

    // Listen for messages from background script (for context menu link saving)
    chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
        if (message.action === 'saveLink') {
            chrome.storage.local.get(['links'], (result) => {
                const links = result.links || [];
                links.unshift({
                    title: message.title,
                    url: message.url,
                    context: message.context,
                    timestamp: new Date().toISOString()
                });
                saveData('links', links);

                // Auto-fill the form if we're on the links tab
                document.getElementById('link-title-input').value = message.title;
                document.getElementById('link-url-input').value = message.url;
            });
            sendResponse({ success: true });
        }
    });

    // --- Initial Load ---
    loadData('links', renderLinks);
    loadData('creds', renderCreds);
    loadData('notes', renderNotes);
});
