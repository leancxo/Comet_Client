const { chromium } = require('playwright');

class PerplexityCometClient {
    constructor() {
        this.browser = null;
        this.context = null;
        this.page = null;
    }

    /**
     * Connect to an existing Chrome browser instance
     * This method attempts to connect to a running Chrome browser with debugging enabled
     */
    async connectToExistingBrowser() {
        try {
            console.log('Attempting to connect to existing Chrome browser...');
            
            // Try to connect to existing browser with debugging port
            this.browser = await chromium.connectOverCDP('http://localhost:9222');
            
            // Get the default context
            this.context = this.browser.contexts()[0];
            
            // Find the Perplexity Comet tab
            const pages = this.context.pages();
            let cometPage = null;
            
            for (const page of pages) {
                const url = page.url();
                if (url.includes('perplexity.ai') || url.includes('comet')) {
                    cometPage = page;
                    break;
                }
            }
            
            if (!cometPage) {
                throw new Error('Perplexity Comet tab not found. Please open Perplexity Comet in your browser first.');
            }
            
            this.page = cometPage;
            console.log('Successfully connected to Perplexity Comet browser!');
            return true;
            
        } catch (error) {
            console.error('Failed to connect to existing browser:', error.message);
            console.log('\nTo enable browser connection, start Chrome with debugging enabled:');
            console.log('chrome --remote-debugging-port=9222 --user-data-dir=/tmp/chrome-debug');
            return false;
        }
    }

    /**
     * Alternative method to launch a new browser instance
     */
    async launchNewBrowser() {
        try {
            console.log('Launching new Chrome browser...');
            this.browser = await chromium.launch({ 
                channel: 'chrome',
                headless: false,
                args: ['--start-maximized']
            });
            
            this.context = await this.browser.newContext();
            this.page = await this.context.newPage();
            
            // Navigate to Perplexity Comet
            await this.page.goto('https://www.perplexity.ai/');
            console.log('New browser launched and navigated to Perplexity Comet');
            return true;
            
        } catch (error) {
            console.error('Failed to launch new browser:', error.message);
            return false;
        }
    }

    /**
     * Connect to the existing Comet app
     */
    async connectToCometApp() {
        try {
            console.log('Attempting to connect to existing Comet app...');
            
            // Try to connect to Comet app via CDP (if it has debugging enabled)
            const cometPorts = [9222, 9223, 9224, 9225, 9226];
            
            for (const port of cometPorts) {
                try {
                    console.log(`Trying to connect to Comet on port ${port}...`);
                    this.browser = await chromium.connectOverCDP(`http://localhost:${port}`);
                    
                    // Get the default context
                    this.context = this.browser.contexts()[0];
                    
                    // Find the Comet tab
                    const pages = this.context.pages();
                    let cometPage = null;
                    
                    for (const page of pages) {
                        const url = page.url();
                        if (url.includes('perplexity.ai') || url.includes('comet') || url.includes('localhost')) {
                            cometPage = page;
                            break;
                        }
                    }
                    
                    if (cometPage) {
                        this.page = cometPage;
                        console.log('✅ Successfully connected to Comet app!');
                        return true;
                    }
                } catch (e) {
                    // Continue to next port
                    continue;
                }
            }
            
            // If CDP doesn't work, try to launch Comet app directly
            console.log('CDP connection failed, trying to launch Comet app directly...');
            return await this.launchCometApp();
            
        } catch (error) {
            console.error('Failed to connect to Comet app:', error.message);
            return false;
        }
    }

    /**
     * Launch Comet app directly
     */
    async launchCometApp() {
        try {
            console.log('Launching Comet app...');
            
            // Try to find Comet app
            const cometPaths = [
                '/Applications/Comet.app/Contents/MacOS/Comet',
                '/Applications/Comet.app/Contents/MacOS/Comet.app',
                '/Applications/Comet.app'
            ];
            
            const { exec } = require('child_process');
            const os = require('os');
            
            for (const path of cometPaths) {
                try {
                    // Check if Comet app exists
                    await new Promise((resolve, reject) => {
                        exec(`test -f "${path}"`, (error) => {
                            if (error) reject(error);
                            else resolve();
                        });
                    });
                    
                    console.log(`Found Comet app at: ${path}`);
                    
                    // Launch Comet with debugging enabled
                    const launchCommand = `"${path}" --remote-debugging-port=9222 --user-data-dir="${os.tmpdir()}/comet-debug"`;
                    console.log(`Launching: ${launchCommand}`);
                    
                    // Launch in background
                    exec(launchCommand, (error, stdout, stderr) => {
                        if (error) {
                            console.error('Error launching Comet:', error);
                        }
                    });
                    
                    // Wait a moment for Comet to start
                    await new Promise(resolve => setTimeout(resolve, 3000));
                    
                    // Try to connect via CDP
                    this.browser = await chromium.connectOverCDP('http://localhost:9222');
                    this.context = this.browser.contexts()[0];
                    this.page = this.context.pages()[0];
                    
                    console.log('✅ Successfully launched and connected to Comet app!');
                    return true;
                    
                } catch (e) {
                    continue;
                }
            }
            
            throw new Error('Comet app not found');
            
        } catch (error) {
            console.error('Failed to launch Comet app:', error.message);
            return false;
        }
    }

    /**
     * Find and interact with the agent prompt input field
     */
    async findAgentPrompt() {
        try {
            // Wait for the page to load
            await this.page.waitForLoadState('networkidle');
            
            // Common selectors for Perplexity's input field
            const possibleSelectors = [
                '#ask-input',  // Comet specific input
                'div[contenteditable="true"][role="textbox"]',  // ContentEditable div
                'textarea[placeholder*="Ask"]',
                'textarea[placeholder*="ask"]',
                'textarea[placeholder*="question"]',
                'textarea[placeholder*="Question"]',
                'input[placeholder*="Ask"]',
                'input[placeholder*="ask"]',
                '[data-testid="composer-input"]',
                '[data-testid="search-input"]',
                '.composer textarea',
                '.search-input textarea',
                'textarea[role="textbox"]',
                'input[role="textbox"]'
            ];
            
            let inputElement = null;
            
            for (const selector of possibleSelectors) {
                try {
                    inputElement = await this.page.waitForSelector(selector, { timeout: 2000 });
                    if (inputElement) {
                        console.log(`Found input field with selector: ${selector}`);
                        break;
                    }
                } catch (e) {
                    // Continue to next selector
                }
            }
            
            if (!inputElement) {
                // Try to find any textarea or input that might be the prompt
                const allInputs = await this.page.$$('textarea, input[type="text"]');
                for (const input of allInputs) {
                    const isVisible = await input.isVisible();
                    if (isVisible) {
                        inputElement = input;
                        console.log('Found visible input field');
                        break;
                    }
                }
            }
            
            if (!inputElement) {
                throw new Error('Could not find agent prompt input field');
            }
            
            return inputElement;
            
        } catch (error) {
            console.error('Error finding agent prompt:', error.message);
            throw error;
        }
    }

    /**
     * Paste text into the agent prompt
     */
    async pasteToAgentPrompt(text) {
        try {
            console.log('Looking for agent prompt...');
            const inputElement = await this.findAgentPrompt();
            
            // Clear any existing text and focus
            await inputElement.click();
            
            // For contentEditable divs, we need to clear the content differently
            const isContentEditable = await inputElement.evaluate(el => el.contentEditable === 'true');
            
            if (isContentEditable) {
                // Clear contentEditable div
                await inputElement.evaluate(el => {
                    el.innerHTML = '';
                    el.textContent = '';
                });
                
                // Type the text
                await inputElement.type(text);
            } else {
                // Clear regular input/textarea
                await inputElement.fill('');
                // Type the text
                await inputElement.type(text);
            }
            
            console.log('Text pasted successfully to agent prompt');
            return true;
            
        } catch (error) {
            console.error('Error pasting to agent prompt:', error.message);
            throw error;
        }
    }

    /**
     * Submit the prompt (if there's a submit button)
     */
    async submitPrompt() {
        try {
            // Look for submit button
            const submitSelectors = [
                'button[type="submit"]',
                'button[data-testid="submit"]',
                'button[aria-label*="submit"]',
                'button[aria-label*="Send"]',
                'button[aria-label*="send"]',
                '.submit-button',
                '.send-button',
                'button:has-text("Submit")',
                'button:has-text("Send")',
                'button:has-text("Ask")'
            ];
            
            for (const selector of submitSelectors) {
                try {
                    const button = await this.page.waitForSelector(selector, { timeout: 1000 });
                    if (button && await button.isVisible()) {
                        await button.click();
                        console.log('Prompt submitted successfully');
                        return true;
                    }
                } catch (e) {
                    // Continue to next selector
                }
            }
            
            // Try pressing Enter as fallback
            await this.page.keyboard.press('Enter');
            console.log('Prompt submitted using Enter key');
            return true;
            
        } catch (error) {
            console.error('Error submitting prompt:', error.message);
            return false;
        }
    }

    /**
     * Main method to paste text and submit
     */
    async pasteAndSubmit(text) {
        try {
            await this.pasteToAgentPrompt(text);
            await this.submitPrompt();
            return true;
        } catch (error) {
            console.error('Error in pasteAndSubmit:', error.message);
            return false;
        }
    }

    /**
     * Take a screenshot for debugging
     */
    async takeScreenshot(filename = 'comet-screenshot.png') {
        try {
            await this.page.screenshot({ path: filename, fullPage: true });
            console.log(`Screenshot saved as ${filename}`);
        } catch (error) {
            console.error('Error taking screenshot:', error.message);
        }
    }

    /**
     * Close the browser connection
     */
    async close() {
        try {
            if (this.browser) {
                await this.browser.close();
                console.log('Browser connection closed');
            }
        } catch (error) {
            console.error('Error closing browser:', error.message);
        }
    }
}

module.exports = PerplexityCometClient;
