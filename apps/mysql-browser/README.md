# Luma MySQL: a MySQL and MariaDB browser for the terminal

The databases of a MySQL or MariaDB server and their tables on the left;
on the right a table's rows, a page at a time, sorted and searched; its
structure; or the result of any SQL you type. Rows are changed, added
and deleted in a form, and each change shows its SQL before it runs.
Databases are exported into `.sql` files and imported from them, without
`mysqldump`. The server has pages of its own: how it is doing, what runs
on it, and its users and their rights. It runs on the server
itself, over SSH, so no web page and no open port is needed to look into
the databases. It is about 3,500 lines of Luma, with the
[tui](../../mods/tui.luma) and [mysql](../../mods/mysql.luma) mods. It
needs no MySQL client library or `mysql` program, and it builds into one
file.

![Luma MySQL: the products table of a shop database, a row chosen](screenshot.svg)

It works with MySQL 5.7 and 8 and MariaDB 10 and 11. It is tested on
MySQL 8.4 and MariaDB 11.4.

## Run it

```text
luma run main.luma
luma run main.luma --connect root@127.0.0.1:3306
```

It starts with the servers you used before. Enter asks for the password
and connects. `n` adds a server: its name, host, port, user, and TLS.

```text
 Luma MySQL: connect to a server
┌ Servers ─────────────────────────────────────────────────────────────────────────┐
│ Shop database                shop@db.example.com:3306             TLS on         │
│ This server                  root@127.0.0.1:3306                  TLS on         │
│ + a new server…                                                                  │
└──────────────────────────────────────────────────────────────────────────────────┘
```

The servers are kept in `~/.config/luma-mysql/servers`, without their
passwords: the password is asked each time and never written anywhere.

TLS has three settings:

| TLS | Means |
|---|---|
| on | encrypted, and the server's certificate is checked. A self-signed certificate is fine on private addresses (`127.0.0.1`, `10.*`, `192.168.*`, `*.local`), and MySQL and MariaDB make their own |
| insecure | encrypted, any certificate taken |
| off | not encrypted: only for a server on the same computer, or an old one without TLS |

MySQL 8 sends a password only encrypted, the first time a user logs in
after the server started. With TLS off, the app says so and what to do.

`luma build main.luma` makes a single program to copy to a server and
keep on your path.

## Keys

| Key | Does |
|---|---|
| ↑ ↓, enter | choose a database and open it; choose a table |
| escape, ← | back to the databases |
| → or enter | go to the page on the right |
| tab, shift+tab | the next page: Rows, Structure, SQL; with no database open, Status, Processes, Users, SQL |
| `1` to `4` | go straight to a page |
| `n` (databases) | a new database |
| `d` (databases) | drop the chosen database: its name is typed to be sure |
| `x` | export the chosen database, or, among its tables, the chosen table, into an `.sql` file |
| `i` | import an `.sql` file into the chosen database |
| F5, ctrl+r | read the databases and tables again |
| `c` | connect to another server |
| `q` | end |

On the Rows page:

| Key | Does |
|---|---|
| ↑ ↓, pageup, pagedown | the rows; past the first or last row, the page before or after |
| `[` `]` | the page before, the next page (100 rows a page) |
| ← → | choose a column (marked ▸); the columns scroll to keep it in sight |
| `s` | sort by that column: up ▲, down ▼, then as the table has it |
| `/` | search: the rows that have the text in any column |
| enter | the whole row, a column a line, long texts in full |
| `e` | change the row, in a form |
| `a`, insert | add a row, in a form |
| space | mark the row (●), or unmark it |
| `d`, delete | delete the marked rows, or the chosen one |

## Changing rows

`e` opens the chosen row in a form, a column a line:

```text
┌ customers, row 4 ────────────────────────────────────────────────────────────────────────────┐
│ id      int          4                                                                       │
│ name    varchar(60)  Jüri                                                                    │
│•city    varchar(40)  Tartu                                                                   │
│ email   varchar(80)  jüri@example.com                                                        │
│ joined  date         2024-04-13                                                              │
│ notes   text         line one↵line two                                                       │
│                                                                                              │
│ ↑↓ column  ctrl+s save  ctrl+n NULL  ctrl+e text in lines  esc leave                         │
└──────────────────────────────────────────────────────────────────────────────────────────────┘
```

ctrl+s doesn't change anything yet. It shows the SQL that will run,
and only enter runs it. escape goes back to the form:

```text
┌ This SQL will run ───────────────┐
│                                  │
│  UPDATE `luma_shop`.`customers`  │
│  SET `city` = 'Tartu'            │
│  WHERE `id` = 4                  │
│  LIMIT 1                         │
│                                  │
│  enter: run it   esc: don't      │
└──────────────────────────────────┘
```

| Key (form) | Does |
|---|---|
| ↑ ↓, tab | the column |
| typing | its value. A changed column is marked • |
| ctrl+n | NULL, and back |
| ctrl+d | adding: the column's default, and the next number for an id |
| ctrl+e | the text in lines, as in an editor; escape comes back |
| ctrl+s | save: the SQL is shown first |
| escape | leave. With changes it asks for escape again |

- **Only what changed is written.** A row is found by its primary key,
  and `LIMIT` keeps a change to the rows it is meant for. A change runs
  in a transaction, so one that would change more rows is undone.
- **Values go apart from the SQL,** as the driver sends them, so no
  value can change what the SQL does. The SQL shown has them written
  in, to read. It goes into the SQL page's history (ctrl+p).
- **A new row** (`a`) starts with each column's default. Columns
  without one need a value.
- **Space marks rows,** across pages, and `d` deletes them all in one
  `DELETE ... WHERE id IN (...)`.
- **Some things aren't changed here:** bytes (`BLOB`) and columns
  generated from others. Neither are views, nor rows of a table without
  a primary key, because one row can't be told from another. The SQL
  page can change those.
- **The server's refusals are said plainly.** For a row that other rows
  point to, the message is: "Other rows point to this one (a foreign
  key), so it stays: change or delete those first."

On the SQL page, enter runs the SQL on the line. A query, `SHOW`,
`DESCRIBE` or `EXPLAIN` shows its rows; any other statement shows how
many rows it changed, and the databases and tables are read again.
ctrl+p and ctrl+n go to earlier SQL and back. Errors are shown as the
server says them, with its number: `mysql: 1146 Table 'shop.nope' doesn't
exist`.

The server's own databases (`mysql`, `sys`, `information_schema`,
`performance_schema`) are marked `·` and listed last. A table's row count
is the server's guess, which InnoDB keeps only roughly; the Rows page
counts exactly.

## Export and import

`x` exports a database into an `.sql` file, named after it and the time
(`shop-2026-12-09-1430.sql`, in the folder the app runs in). Among a
database's tables, `x` exports the chosen table. The file is plain SQL,
as `mysqldump` writes it:
- a `DROP TABLE` and `CREATE TABLE` for each table;
- its rows as `INSERT`s of up to 1,000 rows;
- the views last, without their `DEFINER`.

It names no database, so it can be imported into any one, also with
`mysql NAME < file.sql`.

`i` imports a file into the chosen database. It offers the `.sql` files
in the folder, or a path to type, and says before it starts that tables
of the same name are replaced. Files from `mysqldump`, `mariadb-dump`
and phpMyAdmin work: comments, `/*!...*/` lines, `LOCK TABLES` and
`DELIMITER` for triggers and procedures. A statement the server refuses
stops the import, and the message says its line:
`line 4: mysql: 1146 Table 'shop.nope' doesn't exist`.

Both go a piece at a time, showing how far they are, and escape stops
them. On this computer, 200,000 rows (11 MB) export in about a second
and import in about 7 (mostly the server's time), built.

Not yet: triggers, procedures and events are not exported (they are
imported).

## The server's pages

With no database open, the pages on the right are the server's:

```text
 Luma MySQL · root@127.0.0.1:3306
┌ Databases (5) ─────────────────┐ Status   Processes   Users   SQL
│   shop                  128 KB │┌ root@127.0.0.1:3306 ───────────────────────────────────────────┐
│   tickets               2.1 MB ││ Server            8.4.3 (MySQL Community Server - GPL)         │
│ · information_schema       0 B ││ Running for       12 days 4 h                                  │
│ · mysql                 7.9 MB ││ Connections       14 of 151 (the most at once: 37)             │
│ · performance_schema       0 B ││ Queries running   2                                            │
│ · sys                    16 KB ││ Queries           48M since it started, 45.6 a second          │
│                                ││ Slow queries      3 (longer than 10 s)                         │
│                                ││                   the slow query log says which, if it is on   │
│                                ││ Failed logins     2                                            │
│                                ││ Data              2.2 MB in the databases (/var/lib/mysql/)    │
│                                ││ Memory for data   128.0 MB, 99.9% of reads found there         │
│                                ││ Network           1.2 GB in, 6.8 GB out                        │
└────────────────────────────────┘└────────────────────────────────────────────────────────────────┘
 enter open  n new  d drop  x export  i import  → pages  c connect  q quit
```

- **Status** is read again every 2 seconds. A line that needs a look
  has a word in red: connections near the limit, many failed logins,
  data read from the disk more than from memory.
- **Processes** are the connections that do something, the longest
  running first (`a` shows the sleeping ones too). `k` stops a query,
  and `x` ends a connection.
- **Users**: the accounts and, below, what the chosen one may do.

| Key (Users) | Does |
|---|---|
| `n` | a new user: its name, from where it may log in (`localhost`, `%` for anywhere, `10.0.0.%`), its password twice |
| `p` | a new password, twice |
| `g` | give rights on a database, or all of them: read (`SELECT`), change (rows too), or all |
| `r` | take its rights on a database away |
| `d` | delete the user |

As with rows, each change shows its SQL first, and enter runs it. A
password is shown as `'•••'`, and it is never kept.

## Tests

The tests need a server, as a user that may make databases and users (root, on a server for testing): they make `luma_shop`, `luma_copy` and a user `luma_test`, and drop them again.

```text
MYSQL_TEST="root:secret@127.0.0.1:3306/?tls=insecure" luma test data_test.luma
MYSQL_TEST="root:secret@127.0.0.1:3306/?tls=insecure" luma test main_test.luma
MYSQL_TEST="root:secret@127.0.0.1:3306/?tls=insecure" luma test dump_test.luma
MYSQL_TEST="root:secret@127.0.0.1:3306/?tls=insecure" luma test admin_test.luma
luma test form_test.luma
```

A server in Docker, to try it out with:

```text
docker run -d --name try-mysql -e MYSQL_ROOT_PASSWORD=secret -p 127.0.0.1:3306:3306 mysql:8.4
```

`seed.luma` makes `luma_shop`, the shop in the pictures. The tests make
it again each time.

## What's here

| File | What it does |
|---|---|
| [`main.luma`](main.luma) | the app: the connect screen, the browser, what each key does |
| [`data.luma`](data.luma) | what it shows, without the screen: databases, tables, pages of rows, the structure, any SQL, values made into text |
| [`form.luma`](form.luma) | the row form: its columns and values, keys, and what changed |
| [`dump.luma`](dump.luma) | export into `.sql` files and import from them, a piece at a time |
| [`admin.luma`](admin.luma) | the server: status, processes, users and rights, and their changes |
| [`saved.luma`](saved.luma) | the servers kept between runs |
| [`seed.luma`](seed.luma) | the shop, for the tests and to try it out |
| [`data_test.luma`](data_test.luma), [`form_test.luma`](form_test.luma), [`dump_test.luma`](dump_test.luma), [`admin_test.luma`](admin_test.luma), [`main_test.luma`](main_test.luma) | the tests (`form_test` needs no server) |
| `tui.luma`, `mysql.luma` | the [tui](../../mods/tui.luma) and [mysql](../../mods/mysql.luma) mods, copied here |

## How it's built

`data.luma` asks the server and gives back plain values. The databases
come from `SHOW DATABASES`, and their tables, sizes and columns from
`information_schema`. The structure is `SHOW CREATE TABLE`. It is tested
on its own, against the server.

A page of rows is one `SELECT ... LIMIT 100 OFFSET n`, with the sort and
search in it. Names are quoted as MySQL does (`` `order` ``), and the
search goes as a value, never written into the SQL:

```luma
if p.search != "" {
    parts: [str] = cols.map(fn(c) => "CAST(${quote(c)} AS CHAR) LIKE :q")
    where = " WHERE ${parts.join(" OR ")}"
    values["q"] = "%${p.search}%"
}
```

Connecting takes a moment, so the app says "Connecting…" first and
connects at the next tick. The screen never stands still without saying
why.
