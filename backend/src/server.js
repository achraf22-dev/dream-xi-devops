import { createApp } from './app.js';
import { createPool, createSchema, seedPlayers, waitForDatabase } from './database.js';
import { createRepository } from './repository.js';

const port = Number(process.env.PORT ?? 3000);
const pool = createPool();

await waitForDatabase(pool);
await createSchema(pool);
await seedPlayers(pool);

const app = createApp({
  repository: createRepository(pool),
  version: process.env.APP_VERSION ?? 'dev',
});
const server = app.listen(port, () => console.log(`API Dream XI à l'écoute sur le port ${port}`));

// Arrêt propre quand Docker arrête le conteneur
for (const signal of ['SIGTERM', 'SIGINT']) {
  process.on(signal, () => {
    server.close(async () => {
      await pool.end();
      process.exit(0);
    });
  });
}
