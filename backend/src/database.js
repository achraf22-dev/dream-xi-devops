import { readFile } from 'node:fs/promises';
import { setTimeout as wait } from 'node:timers/promises';
import mysql from 'mysql2/promise';
import { clubs, players } from './data/players.js';

export function createPool(env = process.env) {
  return mysql.createPool({
    host: env.DB_HOST ?? 'localhost',
    port: Number(env.DB_PORT ?? 3306),
    user: env.DB_USER,
    password: env.DB_PASSWORD,
    database: env.DB_NAME,
    connectionLimit: 5,
    charset: 'utf8mb4',
    decimalNumbers: true,
    // Nécessaire à l'authentification MySQL 8 sans TLS. Acceptable ici : l'API et la base
    // communiquent uniquement par un réseau Docker privé.
    allowPublicKeyRetrieval: true,
  });
}

// Erreurs normales tant que MySQL démarre ; les autres (mot de passe faux...) sont définitives
const TEMPORARY_ERRORS = new Set([
  'ECONNREFUSED',
  'ECONNRESET',
  'EAI_AGAIN',
  'ENOTFOUND',
  'ETIMEDOUT',
  'PROTOCOL_CONNECTION_LOST',
]);

export async function waitForDatabase(pool, { attempts = 30, delay = 2000, logger = console } = {}) {
  for (let attempt = 1; ; attempt += 1) {
    try {
      await pool.query('SELECT 1');
      return;
    } catch (error) {
      if (!TEMPORARY_ERRORS.has(error.code) || attempt >= attempts) throw error;
      logger.log(`Base de données indisponible (${error.code}), essai ${attempt}/${attempts}`);
      await wait(delay);
    }
  }
}

export async function createSchema(pool) {
  const sql = await readFile(new URL('../db/schema.sql', import.meta.url), 'utf8');
  for (const statement of sql.split(/;\s*$/m)) {
    if (statement.trim()) await pool.query(statement);
  }
}

// Ajoute ou met à jour les joueurs sans toucher aux équipes enregistrées
export async function seedPlayers(pool) {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    await connection.query(
      'INSERT INTO clubs (name, league) VALUES ? AS new ON DUPLICATE KEY UPDATE league = new.league',
      [clubs.map(({ name, league }) => [name, league])],
    );
    const [clubRows] = await connection.query('SELECT id, name FROM clubs');
    const clubIds = new Map(clubRows.map(({ id, name }) => [name, id]));

    await connection.query(
      `INSERT INTO players (slug, name, club_id, rating, price) VALUES ? AS new
       ON DUPLICATE KEY UPDATE name = new.name, club_id = new.club_id,
         rating = new.rating, price = new.price`,
      [players.map((p) => [p.slug, p.name, clubIds.get(p.club), p.rating, p.price])],
    );
    const [playerRows] = await connection.query('SELECT id, slug FROM players');
    const playerIds = new Map(playerRows.map(({ id, slug }) => [slug, id]));

    await connection.query('DELETE FROM player_positions');
    await connection.query('INSERT INTO player_positions (player_id, position, rank_order) VALUES ?', [
      players.flatMap((p) => p.positions.map((position, i) => [playerIds.get(p.slug), position, i])),
    ]);
    await connection.commit();
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}
