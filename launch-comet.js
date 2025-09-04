const { exec } = require('child_process');
const os = require('os');

async function launchComet() {
    try {
        console.log('🚀 Launching Comet app...');
        
        // Try to find Comet app
        const cometPaths = [
            '/Applications/Comet.app/Contents/MacOS/Comet',
            '/Applications/Comet.app/Contents/MacOS/Comet.app',
            '/Applications/Comet.app'
        ];
        
        let cometPath = null;
        
        for (const path of cometPaths) {
            try {
                await new Promise((resolve, reject) => {
                    exec(`test -f "${path}"`, (error) => {
                        if (error) reject(error);
                        else resolve();
                    });
                });
                cometPath = path;
                break;
            } catch (e) {
                continue;
            }
        }
        
        if (!cometPath) {
            console.error('❌ Comet app not found in expected locations');
            return false;
        }
        
        console.log(`✅ Found Comet app at: ${cometPath}`);
        
        // Launch Comet with debugging enabled
        const userDataDir = `${os.tmpdir()}/comet-debug`;
        const launchCommand = `"${cometPath}" --remote-debugging-port=9222 --user-data-dir="${userDataDir}"`;
        
        console.log(`🚀 Launching Comet with command: ${launchCommand}`);
        
        // Launch Comet
        const cometProcess = exec(launchCommand, (error, stdout, stderr) => {
            if (error) {
                console.error('Error launching Comet:', error);
            }
        });
        
        console.log('⏳ Waiting for Comet to start...');
        await new Promise(resolve => setTimeout(resolve, 5000));
        
        console.log('✅ Comet should now be running with debugging enabled on port 9222');
        console.log('📝 You can now run: node index.js "Your message here"');
        
        // Keep the process running
        process.on('SIGINT', () => {
            console.log('\n🛑 Stopping Comet...');
            cometProcess.kill();
            process.exit(0);
        });
        
        return true;
        
    } catch (error) {
        console.error('❌ Failed to launch Comet:', error.message);
        return false;
    }
}

// Run the launcher
launchComet().catch(console.error);
