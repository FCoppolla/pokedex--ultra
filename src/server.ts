// src/server.ts (Versão simplificada)
import 'zone.js/node';
import { APP_BASE_HREF } from '@angular/common';
import { CommonEngine } from '@angular/ssr/node';
import express from 'express';
import { join } from 'node:path';
import bootstrap from './main.server';

const server = express();
const distFolder = join(process.cwd(), 'dist/pokedex--ultra/browser');
const indexHtml = join(distFolder, 'index.html');

const commonEngine = new CommonEngine();

// Serve static files
server.get('*.*', express.static(distFolder, { maxAge: '1y' }));

// Handle all routes
server.get('*', (req, res) => {
  commonEngine
    .render({
      bootstrap,
      documentFilePath: indexHtml,
      url: req.url,
      publicPath: distFolder,
      providers: [{ provide: APP_BASE_HREF, useValue: req.baseUrl }],
    })
    .then((html: string) => res.send(html))
    .catch((err: Error) => res.status(500).send(err));
});

const port = process.env['PORT'] || 4000;
server.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});
