import { slugify } from './data/players.js';

const SELECT_PLAYERS = `
  SELECT p.id, p.name, p.rating, p.price, c.name AS club, c.league,
    (SELECT GROUP_CONCAT(pp.position ORDER BY pp.rank_order)
     FROM player_positions pp WHERE pp.player_id = p.id) AS positions
  FROM players p
  JOIN clubs c ON c.id = p.club_id`;

const toPlayer = (row) => ({ ...row, positions: row.positions.split(',') });

const toTeam = (row) => ({
  id: row.id,
  name: row.name,
  formation: row.formation,
  rating: row.rating,
  totalPrice: row.total_price,
  createdAt: row.created_at,
});

// Toutes les valeurs passent par des paramètres (?), jamais par concaténation
export function createRepository(pool) {
  return {
    async ping() {
      await pool.query('SELECT 1');
    },

    async listPlayers({ position, club, league, search, maxPrice } = {}) {
      const conditions = [];
      const values = [];
      const filter = (sql, value) => {
        if (value === undefined) return;
        conditions.push(sql);
        values.push(value);
      };
      filter(
        'EXISTS (SELECT 1 FROM player_positions f WHERE f.player_id = p.id AND f.position = ?)',
        position,
      );
      filter('c.name = ?', club);
      filter('c.league = ?', league);
      if (search !== undefined) {
        // La recherche porte sur le slug : « modric » trouve ainsi « Modrić »
        const term = slugify(search);
        if (term === '') return [];
        filter('LOCATE(?, p.slug) > 0', term);
      }
      filter('p.price <= ?', maxPrice);

      const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
      const [rows] = await pool.query(
        `${SELECT_PLAYERS} ${where} ORDER BY p.rating DESC, p.price DESC, p.name`,
        values,
      );
      return rows.map(toPlayer);
    },

    async findPlayersByIds(ids) {
      if (ids.length === 0) return [];
      const [rows] = await pool.query(`${SELECT_PLAYERS} WHERE p.id IN (?)`, [ids]);
      return rows.map(toPlayer);
    },

    async saveTeam({ name, formation, selection, rating, totalPrice }) {
      const connection = await pool.getConnection();
      try {
        await connection.beginTransaction();
        const [{ insertId }] = await connection.query(
          'INSERT INTO teams (name, formation, rating, total_price) VALUES (?, ?, ?, ?)',
          [name, formation, rating, totalPrice],
        );
        await connection.query('INSERT INTO team_players (team_id, slot, player_id) VALUES ?', [
          Object.entries(selection).map(([slot, playerId]) => [insertId, slot, playerId]),
        ]);
        await connection.commit();
        return insertId;
      } catch (error) {
        await connection.rollback();
        throw error;
      } finally {
        connection.release();
      }
    },

    async listTeams() {
      const [rows] = await pool.query(
        'SELECT * FROM teams ORDER BY rating DESC, total_price, id LIMIT 50',
      );
      return rows.map(toTeam);
    },

    async findTeam(id) {
      const [[team]] = await pool.query('SELECT * FROM teams WHERE id = ?', [id]);
      if (!team) return null;
      const [slots] = await pool.query(
        'SELECT slot, player_id FROM team_players WHERE team_id = ?',
        [id],
      );
      const found = await this.findPlayersByIds(slots.map((row) => row.player_id));
      const byId = new Map(found.map((player) => [player.id, player]));
      return {
        ...toTeam(team),
        players: Object.fromEntries(slots.map((row) => [row.slot, byId.get(row.player_id)])),
      };
    },

    async deleteTeam(id) {
      const [{ affectedRows }] = await pool.query('DELETE FROM teams WHERE id = ?', [id]);
      return affectedRows > 0;
    },
  };
}
