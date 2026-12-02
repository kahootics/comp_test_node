

import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';

mkdirSync('src/data/db-test', { recursive: true });  
const db = new DatabaseSync('src/data/db-test/test.sqlite');
db.exec('PRAGMA foreign_keys = ON');

function transaction<A extends unknown[]>(fn: (...args: A) => void) {
    return (...args: A) => {
        db.exec('BEGIN');
        try { fn(...args); db.exec('COMMIT'); }
        catch (e) { db.exec('ROLLBACK'); throw e; }
    };
}

/* db.exec(`
CREATE TABLE TEST (
    ID TEXT NOT NULL,
    NAME TEXT NOT NULL
)`); */

const insert = db.prepare('INSERT INTO TEST VALUES (?, ?)')

/* const c = transaction(
    () => ([['a', 'Mario'],['b','Maria']] as const).forEach(([id,name])=> 
        {insert.run(id,name); console.log(id,name)}
    )
);
c(); */

for (const row of db.prepare('SELECT * FROM TEST').iterate())
console.log(row);

db.close();