document.addEventListener('DOMContentLoaded', () => {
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

    // --- Existing Data Logic (lightly modified for clarity) ---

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
            const items = result[key] || [];
            renderFunc(items);
        });
    };

    // Function to save data to chrome.storage
    const saveData = (key, data) => {
        chrome.storage.local.set({ [key]: data });
    };

    // --- Render Functions ---
    const renderLinks = (links) => {
        linkList.innerHTML = '';
        links.forEach((link, index) => {
            const li = document.createElement('li');
            li.innerHTML = `<a href="${link.url}" target="_blank">${link.title}</a> <button class="delete-btn" data-index="${index}" data-type="link">X</button>`;
            linkList.appendChild(li);
        });
    };

    const renderCreds = (creds) => {
        credList.innerHTML = '';
        creds.forEach((cred, index) => {
            const li = document.createElement('li');
            li.innerHTML = `<span><strong>${cred.site}</strong> - User: ${cred.user} ${cred.pass} </span> <button class="delete-btn" data-index="${index}" data-type="cred">X</button>`;
            credList.appendChild(li);
        });
    };

    const renderNotes = (notes) => {
        noteList.innerHTML = '';
        notes.forEach((note, index) => {
            const li = document.createElement('li');
            li.innerHTML = `<span>${note}</span> <button class="delete-btn" data-index="${index}" data-type="note">X</button>`;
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
            links.push({ title, url });
            saveData('links', links);
            renderLinks(links);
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
            creds.push({ site, user, pass });
            saveData('creds', creds);
            renderCreds(creds);
            credForm.reset();
        });
    });

    noteForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const noteText = document.getElementById('note-input').value;
        chrome.storage.local.get(['notes'], (result) => {
            const notes = result.notes || [];
            notes.push(noteText);
            saveData('notes', notes);
            renderNotes(notes);
            noteForm.reset();
        });
    });

    // --- Event Listener for Deleting Items ---
    document.body.addEventListener('click', (e) => {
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
                    saveData(key, items);
                    renderMap[type](items);
                });
            }
        }
    });

    // --- Initial Load ---
    loadData('links', renderLinks);
    loadData('creds', renderCreds);
    loadData('notes', renderNotes);
});
