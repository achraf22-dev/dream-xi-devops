import assert from 'node:assert/strict';
import { test } from 'node:test';
import { waitForDatabase } from '../src/database.js';

const options = { attempts: 3, delay: 1, logger: { log() {} } };

// Base simulée : échoue avec chaque code donné, puis répond
function fakePool(...codes) {
  const pool = { calls: 0 };
  pool.query = async () => {
    const code = codes[pool.calls];
    pool.calls += 1;
    if (code) throw Object.assign(new Error(code), { code });
  };
  return pool;
}

test('attend que MySQL ait fini de démarrer', async () => {
  const pool = fakePool('ENOTFOUND', 'ECONNREFUSED');
  await waitForDatabase(pool, options);
  assert.equal(pool.calls, 3);
});

test('abandonne après le nombre d\'essais prévu', async () => {
  const pool = fakePool('ECONNREFUSED', 'ECONNREFUSED', 'ECONNREFUSED', 'ECONNREFUSED');
  await assert.rejects(waitForDatabase(pool, options), { code: 'ECONNREFUSED' });
  assert.equal(pool.calls, 3);
});

test('échoue tout de suite si le mot de passe est refusé', async () => {
  const pool = fakePool('ER_ACCESS_DENIED_ERROR');
  await assert.rejects(waitForDatabase(pool, options), { code: 'ER_ACCESS_DENIED_ERROR' });
  assert.equal(pool.calls, 1);
});
