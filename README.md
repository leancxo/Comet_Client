# Perplexity Comet Client

A Playwright-based automation tool to connect to an open Perplexity Comet browser and paste information into the agent prompt.

## Features

- 🔗 Connect to existing Chrome browser instances
- 🚀 Launch new browser instances if needed
- 📝 Automatically find and interact with Perplexity's agent prompt
- ✍️ Paste text into the prompt and submit
- 📸 Take screenshots for verification
- 🛠️ Cross-platform support (macOS, Windows, Linux)

## Prerequisites

1. **Node.js** (version 14 or higher)
2. **Google Chrome** installed on your system
3. **Perplexity Comet** access (if available)

## Installation

1. Install dependencies:
```bash
npm install
```

## Usage

### Method 1: Connect to Existing Browser (Recommended)

1. **Start Chrome with debugging enabled:**
```bash
node setup-chrome.js
```

2. **Navigate to Perplexity Comet** in the opened Chrome browser

3. **Run the client** with your message:
```bash
node index.js "Your message to paste into Comet"
```

### Method 2: Launch New Browser

If you can't connect to an existing browser, the client will automatically launch a new one:

```bash
node index.js "Your message here"
```

## Examples

```bash
# Basic usage
node index.js "Hello, analyze this data for me"

# With a longer message
node index.js "Please help me understand the following code: function example() { return 'hello'; }"

# The client will automatically find the prompt field and submit
```

## How It Works

1. **Browser Detection**: The client first tries to connect to an existing Chrome browser with debugging enabled
2. **Tab Discovery**: It searches through open tabs to find Perplexity Comet
3. **Element Detection**: Uses multiple selectors to find the agent prompt input field
4. **Text Input**: Clears existing text and types your message
5. **Submission**: Attempts to submit the prompt using various methods (submit button or Enter key)

## Troubleshooting

### Chrome Not Found
- Make sure Google Chrome is installed
- On macOS, Chrome should be in `/Applications/Google Chrome.app/`
- On Windows, check common installation paths
- On Linux, install `google-chrome-stable` package

### Can't Connect to Existing Browser
- Make sure Chrome was started with debugging enabled using `setup-chrome.js`
- Check that port 9222 is not blocked by firewall
- Try launching a new browser instead

### Can't Find Agent Prompt
- Make sure you're on the correct Perplexity page
- The page should be fully loaded before running the script
- Check if Perplexity has changed their UI (selectors may need updating)

### Permission Issues
- On macOS, you may need to grant accessibility permissions
- On Windows, run as administrator if needed
- On Linux, check file permissions

## File Structure

```
comet-client/
├── package.json          # Dependencies and scripts
├── comet-client.js       # Main client class
├── index.js             # Entry point and example usage
├── setup-chrome.js      # Chrome setup helper
└── README.md            # This file
```

## API Reference

### PerplexityCometClient Class

#### Methods

- `connectToExistingBrowser()` - Connect to running Chrome instance
- `launchNewBrowser()` - Launch new Chrome instance
- `pasteToAgentPrompt(text)` - Paste text to agent prompt
- `submitPrompt()` - Submit the prompt
- `pasteAndSubmit(text)` - Paste and submit in one action
- `takeScreenshot(filename)` - Take screenshot for debugging
- `close()` - Close browser connection

## Contributing

If Perplexity changes their UI and the selectors no longer work, update the `possibleSelectors` array in the `findAgentPrompt()` method.

## License

MIT License - feel free to modify and distribute as needed.
