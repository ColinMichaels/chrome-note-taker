# Chrome Notes Dashboard Extension

A beautiful, feature-rich Chrome extension that replaces your new tab page with a personal dashboard for managing notes, links, and credentials. Built with Tailwind CSS and vanilla JavaScript for optimal performance.

## 🌟 Features

### 📝 Notes Management
- **Quick Note Taking**: Write down thoughts, ideas, and reminders instantly
- **Expandable Notes**: Click on any note to expand/collapse for better organization
- **Auto-generated Titles**: Smart title generation from note content (first 50 characters)
- **Persistent Storage**: All notes are saved locally in Chrome storage

### 🔗 Link Management
- **Smart URL Paste**: Paste any URL and the extension will auto-generate a title
- **Manual Link Adding**: Add custom titles and URLs manually
- **One-Click Copy**: Copy URLs to clipboard with visual feedback
- **Context Tracking**: See how links were added (manually, from popup, etc.)

### 🔐 Credential Storage
- **Login Credentials**: Store website login information securely
- **Auto-Save Detection**: Automatically detects and offers to save login forms
- **Password Visibility Toggle**: Show/hide passwords with eye icon
- **Auto-Save Indicators**: Visual badges show which credentials were auto-saved
- **Security Warning**: Clear indication that this is for non-sensitive data only

### 🎨 Theme Support
- **Light/Dark Mode**: Toggle between light and dark themes
- **System Preference**: Automatically detects and uses system theme on first load
- **Persistent Preference**: Remembers your theme choice across sessions
- **Smooth Transitions**: Beautiful animations when switching themes

### 🚀 Browser Integration
- **Extension Popup**: Quick actions from any webpage
- **Context Menu**: Right-click to save links directly to dashboard
- **Content Script**: Automatically detects and saves login credentials
- **Default Tab Access**: Easy access to Chrome's default new tab when needed

## 📥 Installation

### Manual Installation (Developer Mode)
1. Download or clone this repository
2. Open Chrome and navigate to `chrome://extensions/`
3. Enable "Developer mode" in the top right corner
4. Click "Load unpacked" and select the extension folder
5. The extension will now replace your new tab page

### Building the CSS
If you make changes to the styles, rebuild the CSS:
```bash
npm install
npm run build-css-prod
```

## 🔧 Technical Details
### Permissions Used
- **`storage`**: For saving notes, links, and credentials locally
- **`contextMenus`**: For right-click menu to save links
- **`activeTab`**: For accessing current tab information in popup
- **`clipboardWrite`**: For copy-to-clipboard functionality
- **`notifications`**: For user feedback (future feature)

### Browser APIs Used
- **Chrome Storage API**: For persistent data storage
- **Chrome Tabs API**: For opening new tabs and accessing tab information
- **Chrome Context Menus API**: For right-click link saving
- **Chrome Runtime API**: For message passing between scripts

### Data Storage
- All data is stored locally using Chrome's API `chrome.storage.local`
- Data persists across browser sessions and updates
- No external servers or data collection
- Data syncs across browser instances when logged into Chrome

### Security Notes
- Credentials are stored locally in browser storage (not encrypted)
- **Warning**: Only use for non-sensitive, low-security accounts
- Consider using a proper password manager for important credentials
- No data is transmitted to external servers

## 🎯 Features in Detail
### Smart URL Processing
The extension intelligently processes pasted URLs:
- Extracts meaningful titles from URL paths
- Cleans up URL parameters and file extensions
- Handles special characters and encoding
- Provides fallback to domain name if no path available

### Auto-Save Login Detection
The content script automatically detects:
- Forms with password fields
- Username/email input fields
- Form submissions
- Provides non-intrusive save prompts

### Real-time Sync
- Changes sync instantly across all open dashboard tabs
- Prevents duplicate updates with smart conflict resolution
- Maintains UI responsiveness during data operations

### Accessibility Features
- Keyboard navigation support
- Proper ARIA labels and roles
- High contrast color schemes
- Screen reader compatible

## 🔄 Version History
### v1.3.0 (Current)
- Complete UI redesign with Tailwind CSS
- Added dark/light theme support
- Improved note management with expand/collapse
- Enhanced auto-save credential detection
- Smart URL paste helper for links
- Real-time sync across tabs

## 🤝 Contributing
1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Make your changes
4. Build the CSS: `npm run build-css-prod`
5. Test the extension thoroughly
6. Commit your changes (`git commit -m 'Add amazing feature'`)
7. Push to the branch (`git push origin feature/amazing-feature`)
8. Open a Pull Request

## 📝 License
This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
## 🐛 Issues & Support
If you encounter any issues or have feature requests:
1. Check the existing issues on GitHub
2. Create a new issue with detailed description
3. Include steps to reproduce for bugs
4. Specify your Chrome version and operating system

## 🚀 Future Enhancements
Planned features for future releases:
- Export/import data functionality
- Search and filtering capabilities
- Categories and tags for better organization
- Keyboard shortcuts
- Data encryption options
- Cloud sync capabilities
- More customization options

**Enjoy your personalized Chrome dashboard! 🎉**

## 📁 File Structure
``` 
chrome-notes-dashboard/
├── 📄 manifest.json                 # Extension configuration and permissions
├── 📄 new_tab.html                 # Main dashboard interface
├── 📄 popup.html                   # Extension popup interface
├── 📄 new_tab.css                  # Compiled Tailwind CSS styles
├── 📄 new_tab.js                   # Main dashboard functionality and logic
├── 📄 popup.js                     # Popup functionality
├── 📄 background.js                # Service worker for extension events
├── 📄 content.js                   # Content script for auto-detecting login forms
├── 📄 icon128.svg                  # Extension icon (128x128)
├── 📁 src/                         # Source files
│   └── 📄 styles.css              # Source Tailwind CSS styles
├── 📄 tailwind.config.js           # Tailwind CSS configuration
├── 📄 package.json                 # Node.js dependencies and build scripts
├── 📄 README.md                    # This documentation file
└── 📁 node_modules/                # Node.js dependencies (auto-generated)
```
### 📋 Key Files Explained
#### Core Extension Files
- **`manifest.json`** - Chrome extension configuration file that defines permissions, content scripts, and extension behavior
- **`new_tab.html`** - The main dashboard interface that replaces Chrome's new tab page
- **`new_tab.js`** - Core functionality including theme management, data storage, and UI interactions
- **`popup.html/js`** - The popup interface accessible from the extension icon in the toolbar
- **`background.js`** - Service worker that handles extension lifecycle, context menus, and cross-tab communication
- **`content.js`** - Injected into all web pages to detect and auto-save login forms

#### Style Files
- **`src/styles.css`** - Source Tailwind CSS with custom components and utilities
- **`new_tab.css`** - Compiled CSS output from Tailwind (auto-generated)
- **`tailwind.config.js`** - Tailwind configuration with custom colors and theme settings

#### Configuration Files
- **`package.json`** - Node.js project configuration with build scripts and dependencies
- **`README.md`** - Project documentation and usage instructions

#### Assets
- **`icon128.svg`** - Extension icon displayed in Chrome's extensions page and toolbar

### 📊 Data Storage Structure
The extension uses Chrome's API to store data in the following structure: `chrome.storage.local`
``` javascript
// Notes structure
{
  notes: [
    {
      id: "unique-timestamp-id",
      title: "Auto-generated title from content",
      content: "Full note content with line breaks",
      expanded: false,
      timestamp: "2024-01-01T12:00:00.000Z"
    }
  ]
```


