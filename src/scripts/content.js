// Content script to detect and auto-save login form submissions

(function() {
    'use strict';
    
    let formData = {};
    let isLoginForm = false;

    // Function to detect if a form is likely a login form
    function isLikelyLoginForm(form) {
        const inputs = form.querySelectorAll('input');
        let hasPassword = false;
        let hasUsername = false;
        
        inputs.forEach(input => {
            const type = input.type.toLowerCase();
            const name = input.name.toLowerCase();
            const id = input.id.toLowerCase();
            const placeholder = (input.placeholder || '').toLowerCase();
            
            if (type === 'password') {
                hasPassword = true;
            }
            
            if (type === 'email' || 
                name.includes('email') || name.includes('user') || name.includes('login') ||
                id.includes('email') || id.includes('user') || id.includes('login') ||
                placeholder.includes('email') || placeholder.includes('user') || placeholder.includes('login')) {
                hasUsername = true;
            }
        });
        
        return hasPassword && hasUsername;
    }

    // Function to extract site name from URL
    function getSiteName() {
        try {
            const hostname = window.location.hostname;
            // Remove www. and extract domain name
            return hostname.replace(/^www\./, '').split('.')[0];
        } catch (error) {
            return window.location.hostname;
        }
    }

    // Function to show save prompt
    function showSavePrompt(username, password, siteName) {
        // Create a simple modal-like prompt
        const promptDiv = document.createElement('div');
        promptDiv.id = 'notes-dashboard-save-prompt';
        promptDiv.innerHTML = `
            <div style="
                position: fixed;
                top: 20px;
                right: 20px;
                background: #1e1e1e;
                color: #e1e1e1;
                border: 1px solid #bb86fc;
                border-radius: 8px;
                padding: 16px;
                box-shadow: 0 4px 12px rgba(0,0,0,0.3);
                z-index: 10000;
                font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
                max-width: 300px;
            ">
                <div style="margin-bottom: 12px; font-weight: bold;">
                    💾 Save Login Credentials?
                </div>
                <div style="margin-bottom: 8px; font-size: 14px;">
                    Site: ${siteName}<br>
                    Username: ${username.substring(0, 20)}${username.length > 20 ? '...' : ''}
                </div>
                <div style="display: flex; gap: 8px; margin-top: 12px;">
                    <button id="notes-dashboard-save-yes" style="
                        background: #bb86fc;
                        color: #000;
                        border: none;
                        padding: 8px 16px;
                        border-radius: 4px;
                        cursor: pointer;
                        font-size: 12px;
                        font-weight: bold;
                    ">Save</button>
                    <button id="notes-dashboard-save-no" style="
                        background: #2c2c2c;
                        color: #e1e1e1;
                        border: none;
                        padding: 8px 16px;
                        border-radius: 4px;
                        cursor: pointer;
                        font-size: 12px;
                    ">Skip</button>
                </div>
            </div>
        `;

        document.body.appendChild(promptDiv);

        // Handle save button click
        document.getElementById('notes-dashboard-save-yes').addEventListener('click', () => {
            chrome.runtime.sendMessage({
                action: 'saveCredential',
                site: siteName,
                username: username,
                password: password
            });
            promptDiv.remove();
        });

        // Handle skip button click
        document.getElementById('notes-dashboard-save-no').addEventListener('click', () => {
            promptDiv.remove();
        });

        // Auto-hide after 10 seconds
        setTimeout(() => {
            if (document.getElementById('notes-dashboard-save-prompt')) {
                promptDiv.remove();
            }
        }, 10000);
    }

    // Enhanced link detection and title extraction
    function getLinkTitle(linkElement) {
        // Try different methods to get a meaningful title
        const linkText = linkElement.textContent?.trim();
        if (linkText && linkText.length > 0 && linkText.length < 100) {
            return linkText;
        }

        // Try alt text from images inside the link
        const img = linkElement.querySelector('img');
        if (img && img.alt) {
            return img.alt;
        }

        // Try title attribute
        if (linkElement.title) {
            return linkElement.title;
        }

        // Try aria-label
        if (linkElement.getAttribute('aria-label')) {
            return linkElement.getAttribute('aria-label');
        }

        return null;
    }

    // Listen for form submissions
    document.addEventListener('submit', function(event) {
        const form = event.target;
        
        if (!isLikelyLoginForm(form)) {
            return;
        }

        const inputs = form.querySelectorAll('input');
        let username = '';
        let password = '';

        inputs.forEach(input => {
            const type = input.type.toLowerCase();
            const name = input.name.toLowerCase();
            const id = input.id.toLowerCase();
            
            if (type === 'password' && input.value) {
                password = input.value;
            } else if ((type === 'email' || type === 'text') && input.value && 
                      (name.includes('email') || name.includes('user') || name.includes('login') ||
                       id.includes('email') || id.includes('user') || id.includes('login'))) {
                username = input.value;
            }
        });

        if (username && password) {
            // Small delay to ensure the form submission is processed
            setTimeout(() => {
                showSavePrompt(username, password, getSiteName());
            }, 1000);
        }
    });

    // Listen for input changes to detect form filling
    document.addEventListener('input', function(event) {
        const input = event.target;
        if (input.tagName.toLowerCase() === 'input') {
            const form = input.closest('form');
            if (form && isLikelyLoginForm(form)) {
                isLoginForm = true;
            }
        }
    });

    // Listen for messages from background script to extract link titles
    chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
        if (message.action === 'getLinkTitle' && message.url) {
            // Find link elements with this URL
            const links = document.querySelectorAll(`a[href="${message.url}"]`);
            if (links.length > 0) {
                const title = getLinkTitle(links[0]);
                sendResponse({ title: title });
            } else {
                sendResponse({ title: null });
            }
        }
    });

})();
