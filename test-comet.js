const PerplexityCometClient = require('./comet-client');

async function testCometConnection() {
    const client = new PerplexityCometClient();
    
    try {
        console.log('🚀 Testing Comet connection...');
        
        // Try to launch a new browser and navigate to Perplexity
        console.log('Launching new browser and navigating to Perplexity...');
        const connected = await client.launchNewBrowser();
        
        if (!connected) {
            console.error('❌ Failed to launch browser');
            return;
        }
        
        // Wait a moment for the page to load
        console.log('⏳ Waiting for page to load...');
        await new Promise(resolve => setTimeout(resolve, 3000));
        
        // Take a screenshot to see what we're working with
        console.log('📸 Taking screenshot...');
        await client.takeScreenshot('perplexity-homepage.png');
        
        // Try to find any input fields on the page
        console.log('🔍 Looking for input fields...');
        try {
            const inputs = await client.page.$$('input, textarea');
            console.log(`Found ${inputs.length} input elements`);
            
            for (let i = 0; i < inputs.length; i++) {
                const input = inputs[i];
                const tagName = await input.evaluate(el => el.tagName);
                const placeholder = await input.evaluate(el => el.placeholder || '');
                const isVisible = await input.isVisible();
                console.log(`Input ${i + 1}: ${tagName}, placeholder: "${placeholder}", visible: ${isVisible}`);
            }
        } catch (error) {
            console.error('Error finding inputs:', error.message);
        }
        
        // Try to find the search/ask input specifically
        console.log('🎯 Looking for search/ask input...');
        try {
            const searchInput = await client.page.$('input[placeholder*="Ask"], textarea[placeholder*="Ask"], input[placeholder*="ask"], textarea[placeholder*="ask"]');
            if (searchInput) {
                console.log('✅ Found search input!');
                const placeholder = await searchInput.evaluate(el => el.placeholder);
                console.log(`Placeholder text: "${placeholder}"`);
                
                // Try to click and type in it
                await searchInput.click();
                await searchInput.type('Hello Comet! This is a test message.');
                console.log('✅ Successfully typed in search input!');
                
                // Take another screenshot
                await client.takeScreenshot('after-typing.png');
                
                // Wait a bit to see the result
                await new Promise(resolve => setTimeout(resolve, 2000));
                
            } else {
                console.log('❌ No search input found with common selectors');
            }
        } catch (error) {
            console.error('Error with search input:', error.message);
        }
        
        // Keep browser open for a few seconds
        console.log('⏳ Keeping browser open for 5 seconds...');
        await new Promise(resolve => setTimeout(resolve, 5000));
        
    } catch (error) {
        console.error('❌ Test failed:', error.message);
    } finally {
        await client.close();
        console.log('🏁 Test completed');
    }
}

// Run the test
testCometConnection().catch(console.error);
