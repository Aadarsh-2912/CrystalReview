import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';

// Serves the Vercel functions in api/ during `npm run dev`, so no Vercel login is needed locally.
function localApi() {
  return {
    name: 'local-api',
    configureServer(server) {
      Object.assign(process.env, { ...loadEnv(server.config.mode, process.cwd(), ''), ...process.env });
      server.middlewares.use(async (req, res, next) => {
        const url = new URL(req.url, 'http://localhost');
        const match = url.pathname.match(/^\/api\/([a-z]+)$/);
        if (!match) return next();
        try {
          const mod = await server.ssrLoadModule(`/api/${match[1]}.js`);
          let raw = '';
          for await (const chunk of req) raw += chunk;
          req.query = Object.fromEntries(url.searchParams);
          req.body = raw ? JSON.parse(raw) : {};
          res.status = (code) => ((res.statusCode = code), res);
          res.json = (data) => {
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify(data));
          };
          await mod.default(req, res);
        } catch (e) {
          console.error(e);
          res.statusCode = 500;
          res.end(JSON.stringify({ error: 'Server error' }));
        }
      });
    },
  };
}

export default defineConfig({ plugins: [react(), localApi()], server: { port: 5190 } });
