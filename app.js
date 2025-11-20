import { DatabaseSync } from 'node:sqlite';
import { migrate } from './tables.js';
let totalQueries = 0;

function main() {
  const database = new DatabaseSync('./my.db');
  migrate(database, false);

  const users = getUsers(database);

  // const finalResult = users.map((user) => {
  //   return {
  //     ...user,
  //     posts: getPosts(database, user.id),
  //   };
  // });

  console.log('USERS', JSON.stringify(users, null, 2));
  console.log('Total queried made:', totalQueries);
}

function getPosts(database, userId) {
  totalQueries += 1;
  const select = database.prepare(`
      SELECT * FROM posts WHERE user_id = ?;
    `);

  return select.all(userId);
}

function getUsers(database) {
  totalQueries += 1;

  const select = database.prepare(`
      SELECT
        users.id AS user_id,
        users.email AS user_email,
        posts.id AS post_id,
        posts.title AS post_title,
        posts.body AS post_body
      FROM users
      LEFT JOIN posts
      ON posts.user_id = users.id;
    `);

  const rows = select.all();
  const users = {};

  for (const row of rows) {
    if (!users[row.user_id]) {
      users[row.user_id] = {
        id: row.user_id,
        email: row.user_email,
        posts: [],
      };
    }

    // If user has posts
    if (row.post_id !== null) {f
      users[row.user_id].posts.push({
        id: row.post_id,
        title: row.post_title,
        body: row.post_body,
      });
    }
  }

  return Object.values(users);
}

main();
