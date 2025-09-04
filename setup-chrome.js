const { exec } = require('child_process');
const os = require('os');

/**
 * Script to help set up Chrome with debugging enabled for browser automation
 */

function getChromePath() {
    const platform = os.platform();
    
    switch (platform) {
        case 'darwin': // macOS
            return [
                '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
                '/Applications/Chromium.app/Contents/MacOS/Chromium'
            ];
        case 'win32': // Windows
            return [
                'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
                'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
                'C:\\Users\\' + os.userInfo().username + '\\AppData\\Local\\Google\\Chrome\\Application\\chrome.exe'
            ];
        case 'linux': // Linux
            return [
                '/usr/bin/google-chrome',
                '/usr/bin/google-chrome-stable',
                '/usr/bin/chromium-browser',
                '/usr/bin/chromium'
            ];
        default:
            return [];
    }
}

async function findChromeExecutable() {
    const possiblePaths = getChromePath();
    
    for (const path of possiblePaths) {
        try {
            await new Promise((resolve, reject) => {
                exec(`"${path}" --version`, (error, stdout) => {
                    if (error) {
                        reject(error);
                    } else {
                        resolve(stdout);
                    }
                });
            });
            return path;
        } catch (e) {
            // Continue to next path
        }
    }
    
    return null;
}

async function launchChromeWithDebugging() {
    const chromePath = await findChromeExecutable();
    
    if (!chromePath) {
        console.error('❌ Chrome not found. Please install Google Chrome first.');
        return false;
    }
    
    console.log(`✅ Found Chrome at: ${chromePath}`);
    
    const debugPort = 9222;
    const userDataDir = os.tmpdir() + '/chrome-debug-comet';
    
    const command = `"${chromePath}" --remote-debugging-port=${debugPort} --user-data-dir="${userDataDir}" --no-first-run --no-default-browser-check`;
    
    console.log('\n🚀 Starting Chrome with debugging enabled...');
    console.log(`Command: ${command}`);
    console.log(`\nDebug port: ${debugPort}`);
    console.log(`User data directory: ${userDataDir}`);
    console.log('\n📝 Instructions:');
    console.log('1. Chrome will open with debugging enabled');
    console.log('2. Navigate to https://www.perplexity.ai/');
    console.log('3. Open Comet if available');
    console.log('4. Run the main script: node index.js "Your message here"');
    console.log('\n⏹️  Press Ctrl+C to stop Chrome when done');
    
    // Launch Chrome
    const chromeProcess = exec(command, (error, stdout, stderr) => {
        if (error) {
            console.error('Error launching Chrome:', error);
        }
    });
    
    // Handle process termination
    process.on('SIGINT', () => {
        console.log('\n🛑 Stopping Chrome...');
        chromeProcess.kill();
        process.exit(0);
    });
    
    return true;
}

// Run the setup
if (require.main === module) {
    launchChromeWithDebugging().catch(console.error);
}

module.exports = { launchChromeWithDebugging, findChromeExecutable };
