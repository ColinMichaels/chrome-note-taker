document.addEventListener('DOMContentLoaded', () => {
    const pageTitle = document.getElementById('pageTitle');
    const pageUrl = document.getElementById('pageUrl');
    const favicon = document.getElementById('favicon');
    const savePageBtn = document.getElementById('savePageBtn');
    const copyUrlBtn = document.getElementById('copyUrlBtn');
    const openDashboardBtn = document.getElementById('openDashboardBtn');
    const feedback = document.getElementById('feedback');

    let currentTab = null;

    // Get current tab information
    chrome.runtime.sendMessage({ action: 'getCurrentTab' }, (response) => {
        if (response) {
            currentTab = response;
            pageTitle.textContent = response.title;
            pageUrl.textContent = response.url;
            
            if (response.favicon) {
                favicon.src = response.favicon;
            } else {
                favicon.style.display = 'none';
            }
        }
    });

    // Show feedback message
    function showFeedback(message, type = 'success') {
        feedback.textContent = message;
        feedback.className = `feedback ${type}`;
        setTimeout(() => {
            feedback.className = 'feedback hidden';
        }, 3000);
    }

    // Save current page
    savePageBtn.addEventListener('click', () => {
        chrome.runtime.sendMessage({ action: 'saveCurrentPage' }, (response) => {
            if (response && response.success) {
                showFeedback(`Saved: ${response.title}`);
            }
        });
    });

    // Copy URL and save to dashboard
    copyUrlBtn.addEventListener('click', () => {
        chrome.runtime.sendMessage({ action: 'copyCurrentPageUrl' }, (response) => {
            if (response && response.success) {
                showFeedback(`Copied and saved!`);
            }
        });
    });

    // Open dashboard in new tab
    openDashboardBtn.addEventListener('click', () => {
        chrome.tabs.create({ url: chrome.runtime.getURL('new_tab.html') });
        window.close();
    });
});
