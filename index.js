const PerplexityCometClient = require('./comet-client');

async function main() {
    const client = new PerplexityCometClient();
    
    try {
        // Try to connect to Comet app first
        let connected = await client.connectToCometApp();
        
        if (!connected) {
            console.log('Could not connect to Comet app. Trying existing browser...');
            connected = await client.connectToExistingBrowser();
        }
        
        if (!connected) {
            console.log('Could not connect to existing browser. Launching new browser...');
            connected = await client.launchNewBrowser();
        }
        
        if (!connected) {
            console.error('Failed to connect to any browser. Exiting.');
            return;
        }
        
        // Example: Paste text to the agent prompt
        const textToPaste = process.argv[2] || "Hello, this is a test message from the Comet Client!";
        
        console.log(`Pasting text: "${textToPaste}"`);
        const success = await client.pasteAndSubmit(textToPaste);
        
        if (success) {
            console.log('✅ Text successfully pasted and submitted to Perplexity Comet!');
        } else {
            console.log('❌ Failed to paste text to agent prompt');
        }
        
        // Take a screenshot for verification
        await client.takeScreenshot('comet-result.png');
        
        // Keep the browser open for a few seconds to see the result
        console.log('Keeping browser open for 5 seconds...');
        await new Promise(resolve => setTimeout(resolve, 5000));
        
    } catch (error) {
        console.error('Error:', error.message);
    } finally {
        await client.close();
    }
}

// Run the main function
if (require.main === module) {
    main().catch(console.error);
}

module.exports = { main };
