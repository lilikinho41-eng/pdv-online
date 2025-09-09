const { app, BrowserWindow } = require('electron');
const path = require('path');

function createWindow() {
    const win = new BrowserWindow({
        width: 1400,
        height: 900,
        webPreferences: {
            nodeIntegration: true,
            contextIsolation: false,
            webSecurity: false
        },
        // ESTAS LINHAS RESOLVEM O ERRO:
        icon: path.join(__dirname, 'icon.ico'),
        show: false,
        // Desativa aceleração de hardware
        webPreferences: {
            nodeIntegration: true,
            contextIsolation: false,
            // ESTA LINHA RESOLVE O ERRO:
            disableHardwareAcceleration: true
        }
    });

    win.loadFile('index.html');
    
    win.once('ready-to-show', () => {
        win.show();
    });
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
        app.quit();
    }
});

app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
        createWindow();
    }
});

// ESTA LINHA TAMBÉM AJUDA:
app.disableHardwareAcceleration();