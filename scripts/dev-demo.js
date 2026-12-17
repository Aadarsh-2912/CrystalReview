// Run the app with no accounts or keys: in-memory data and stand-in AI replies.
import { createServer } from 'vite';

process.env.DEMO_MEMORY_DB = '1';
process.env.AI_MOCK = '1';
const server = await createServer();
await server.listen();
server.printUrls();
