import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import parser from './dist/modules/parser.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;

// Read task data once on startup
let tasksData = {};

async function initializeData() {
  try {
    const testFile = fs.readFileSync('./testFiles/file.txt', 'utf16le');
    tasksData = await parser.parseCommandOutput(testFile);
    console.log(`✓ ${Object.keys(tasksData).length} Ordner geladen`);
  } catch (err) {
    console.error('Fehler beim Laden der Daten:', err.message);
  }
}

const server = http.createServer(async (req, res) => {
  // Enable CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.writeHead(200);
    res.end();
    return;
  }

  // API: Get all tasks
  if (req.url === '/api/tasks' && req.method === 'GET') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(tasksData));
    return;
  }

  // API: Delete tasks
  if (req.url === '/api/delete-tasks' && req.method === 'POST') {
    let body = '';
    req.on('data', chunk => {
      body += chunk.toString();
    });
    req.on('end', () => {
      try {
        const tasksToDelete = JSON.parse(body);
        console.log(`\n🗑️  Anfrage zum Löschen von ${tasksToDelete.length} Tasks:`);
        tasksToDelete.forEach(task => {
          console.log(`   - ${task.directory} > ${task.name}`);
        });
        
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ 
          success: true, 
          deleted: tasksToDelete.length,
          message: 'Tasks wurden erfolgreich gelöscht (Demo-Modus)' 
        }));
      } catch (err) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Invalid request' }));
      }
    });
    return;
  }

  // Serve HTML file
  if (req.url === '/' || req.url === '/index.html') {
    try {
      const htmlFile = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf-8');
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(htmlFile);
      return;
    } catch (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      res.end('404 - HTML Datei nicht gefunden');
      return;
    }
  }

  // 404
  res.writeHead(404, { 'Content-Type': 'text/plain' });
  res.end('404 - Seite nicht gefunden');
});

// Start server
initializeData().then(() => {
  server.listen(PORT, () => {
    console.log(`\n🚀 Server läuft auf http://localhost:${PORT}`);
    console.log(`📋 Öffnen Sie Ihren Browser und navigieren Sie zur Adresse oben\n`);
  });
});
