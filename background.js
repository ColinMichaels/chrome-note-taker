// This function creates the context menu item.
const createContextMenu = () => {
    chrome.contextMenus.create({
        id: "saveToNotesDashboard",
        title: "Save to Notes Dashboard",
        contexts: ["selection"] // This makes it appear only when text is selected.
    });
};

// When the extension is installed or updated, create the context menu.
chrome.runtime.onInstalled.addListener(() => {
    createContextMenu();
});

// This listener fires when a context menu item is clicked.
chrome.contextMenus.onClicked.addListener((info, tab) => {
    // Check if our specific menu item was clicked.
    if (info.menuItemId === "saveToNotesDashboard" && info.selectionText) {

        // 1. Get the currently saved notes from storage.
        chrome.storage.local.get(['notes'], (result) => {
            const notes = result.notes || [];

            // 2. Add the selected text to the beginning of the notes array.
            const newNote = `"${info.selectionText}" (from ${tab.title})`;
            notes.unshift(newNote); // unshift() adds to the beginning.

            // 3. Save the updated notes array back to storage.
            chrome.storage.local.set({ notes: notes }, () => {
                console.log("Note saved successfully!");
            });
        });
    }
});
