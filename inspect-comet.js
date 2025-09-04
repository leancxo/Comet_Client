const PerplexityCometClient = require('./comet-client');

async function inspectCometInterface() {
    const client = new PerplexityCometClient();
    
    try {
        console.log('🔍 Inspecting Comet interface...');
        
        // Connect to Comet app
        const connected = await client.connectToCometApp();
        
        if (!connected) {
            console.error('❌ Failed to connect to Comet app');
            return;
        }
        
        console.log('✅ Connected to Comet app!');
        
        // Wait for page to load
        await new Promise(resolve => setTimeout(resolve, 3000));
        
        // Take a screenshot first
        console.log('📸 Taking screenshot...');
        await client.takeScreenshot('comet-interface.png');
        
        // Get page title and URL
        const title = await client.page.title();
        const url = client.page.url();
        console.log(`📄 Page title: ${title}`);
        console.log(`🌐 Page URL: ${url}`);
        
        // Find all input elements
        console.log('🔍 Finding all input elements...');
        const inputs = await client.page.$$('input, textarea, [contenteditable="true"], [role="textbox"]');
        console.log(`Found ${inputs.length} input-like elements`);
        
        for (let i = 0; i < inputs.length; i++) {
            try {
                const input = inputs[i];
                const tagName = await input.evaluate(el => el.tagName);
                const type = await input.evaluate(el => el.type || 'N/A');
                const placeholder = await input.evaluate(el => el.placeholder || '');
                const value = await input.evaluate(el => el.value || '');
                const isVisible = await input.isVisible();
                const isEnabled = await input.isEnabled();
                const className = await input.evaluate(el => el.className || '');
                const id = await input.evaluate(el => el.id || '');
                const role = await input.evaluate(el => el.getAttribute('role') || '');
                const contentEditable = await input.evaluate(el => el.getAttribute('contenteditable') || '');
                
                console.log(`\n--- Input ${i + 1} ---`);
                console.log(`Tag: ${tagName}`);
                console.log(`Type: ${type}`);
                console.log(`Placeholder: "${placeholder}"`);
                console.log(`Value: "${value}"`);
                console.log(`Visible: ${isVisible}`);
                console.log(`Enabled: ${isEnabled}`);
                console.log(`Class: "${className}"`);
                console.log(`ID: "${id}"`);
                console.log(`Role: "${role}"`);
                console.log(`ContentEditable: "${contentEditable}"`);
                
                // Try to get the element's position and size
                const boundingBox = await input.boundingBox();
                if (boundingBox) {
                    console.log(`Position: x=${Math.round(boundingBox.x)}, y=${Math.round(boundingBox.y)}`);
                    console.log(`Size: w=${Math.round(boundingBox.width)}, h=${Math.round(boundingBox.height)}`);
                }
                
            } catch (error) {
                console.log(`Error inspecting input ${i + 1}: ${error.message}`);
            }
        }
        
        // Look for specific Comet-related selectors
        console.log('\n🎯 Looking for Comet-specific elements...');
        const cometSelectors = [
            '[data-testid*="composer"]',
            '[data-testid*="input"]',
            '[data-testid*="prompt"]',
            '[data-testid*="search"]',
            '[data-testid*="ask"]',
            '.composer',
            '.input',
            '.prompt',
            '.search',
            '.ask',
            '[aria-label*="composer"]',
            '[aria-label*="input"]',
            '[aria-label*="prompt"]',
            '[aria-label*="search"]',
            '[aria-label*="ask"]',
            '[placeholder*="composer"]',
            '[placeholder*="input"]',
            '[placeholder*="prompt"]',
            '[placeholder*="search"]',
            '[placeholder*="ask"]',
            '[placeholder*="message"]',
            '[placeholder*="question"]'
        ];
        
        for (const selector of cometSelectors) {
            try {
                const elements = await client.page.$$(selector);
                if (elements.length > 0) {
                    console.log(`✅ Found ${elements.length} element(s) with selector: ${selector}`);
                    for (let i = 0; i < elements.length; i++) {
                        const element = elements[i];
                        const isVisible = await element.isVisible();
                        const text = await element.evaluate(el => el.textContent || '');
                        const placeholder = await element.evaluate(el => el.placeholder || '');
                        console.log(`  Element ${i + 1}: visible=${isVisible}, text="${text}", placeholder="${placeholder}"`);
                    }
                }
            } catch (e) {
                // Continue to next selector
            }
        }
        
        // Look for any clickable elements that might be the input
        console.log('\n🖱️ Looking for clickable elements...');
        const clickableElements = await client.page.$$('button, [onclick], [role="button"], .clickable, [tabindex]');
        console.log(`Found ${clickableElements.length} clickable elements`);
        
        // Keep browser open for inspection
        console.log('\n⏳ Keeping browser open for 10 seconds for manual inspection...');
        await new Promise(resolve => setTimeout(resolve, 10000));
        
    } catch (error) {
        console.error('❌ Inspection failed:', error.message);
    } finally {
        await client.close();
        console.log('🏁 Inspection completed');
    }
}

// Run the inspection
inspectCometInterface().catch(console.error);
