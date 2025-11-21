import { networkInterfaces } from 'os';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function getLocalIP() {
    const nets = networkInterfaces();
    for (const name of Object.keys(nets)) {
        for (const net of nets[name]) {
            // Skip internal (i.e. 127.0.0.1) and non-IPv4 addresses
            if (!net.internal && net.family === 'IPv4') {
                return net.address;
            }
        }
    }
    return '127.0.0.1'; // Fallback
}

async function updateEnvFiles() {
    const ip = getLocalIP();
    const frontendEnvPath = path.join(__dirname, '..', '.env');
    const backendEnvPath = path.join(__dirname, '..', 'backend', '.env');

    // Frontend: leave VITE_API_URL empty so we use a relative '/api' (Vite proxy)
    // If you prefer direct backend access (no proxy), set VITE_API_URL to http://<ip>:5000
    const frontendEnv = `VITE_API_URL=\n`;

    // Backend needs to know the frontend origin for CORS checks
    const backendEntry = `FRONTEND_URL=http://${ip}:5173\n`;

    try {
        await fs.writeFile(frontendEnvPath, frontendEnv);
        console.log(`Updated frontend .env with VITE_API_URL=http://${ip}:5000`);
    } catch (error) {
        console.error('Error updating frontend .env file:', error);
    }

    try {
        // If backend .env exists, append FRONTEND_URL only if it's not present
        let backendContents = '';
        try {
            backendContents = await fs.readFile(backendEnvPath, 'utf8');
        } catch {
            // file may not exist; we'll create it
            backendContents = '';
        }

        if (!backendContents.includes('FRONTEND_URL=')) {
            const newContents = backendContents + '\n' + backendEntry;
            await fs.writeFile(backendEnvPath, newContents);
            console.log(`Appended FRONTEND_URL to backend .env: http://${ip}:5173`);
        } else {
            console.log('backend .env already contains FRONTEND_URL, leaving unchanged');
        }
    } catch (error) {
        console.error('Error updating backend .env file:', error);
    }
}

updateEnvFiles();