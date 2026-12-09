# Luma SQLite: a database browser for the terminal

The tables and views of an SQLite database on the left; on the right a
table's rows, its schema, or the result of any SQL you type; and a
picker to open another database, or make a new one. About 820 lines of
Luma with the [tui](../../mods/tui.luma) and
[sqlite](../../mods/sqlite.luma) mods: no SQLite library, no `sqlite3`
program, one file when built.

![Luma SQLite: the shop database, a query of its sales view by city and the answer](screenshot.svg)

**Shows:** [terminal apps](https://luma-lang.com/docs/programs/tui/) ·
[SQLite](https://luma-lang.com/docs/databases/database/#sqlite) ·
[tests](https://luma-lang.com/docs/programs/testing/)

## Run it

```sh
git clone https://github.com/lumalang/awesome-luma
cd awesome-luma/apps/sqlite-browser
luma run main.luma
```

It starts with a picker of the folders and SQLite databases where it
runs. The first entry makes `shop.db`, a small shop with customers,
products, orders, a view, an index and a trigger, to look around in:

```text
 Luma SQLite: open a database
┌ /home/ann/work ──────────────────────────────────────────────────────┐
│ Name              Size                                               │
│ + shop.db         a shop to look around in, made here                │
│ backups/                                                             │
│ data/                                                                │
│ inventory.sqlite  36 KB                                              │
│ robots.db         1.2 MB                                             │
└──────────────────────────────────────────────────────────────────────┘

 ↑↓ choose  enter open  ← the folder above  q quit
```

The picker knows a database by what it starts with, not by its name, so
`.db`, `.sqlite`, `.sqlite3` and files with no ending are all found, and a
text file called `notes.db` is not. `o` opens the picker again from the
browser. `luma run main.luma --db=other.db` opens a database straight
away. The files are SQLite's own, so ones made by other programs open too.
`luma build main.luma` makes a single program to keep on your path.

`n` makes a new, empty database in the picker's folder (from the browser,
in the folder of the one that is open). It asks for a name, and adds
`.db` to one without an ending:

```text
 Luma SQLite: open a database
┌ data ──────────────────────────────────────────────────────────────────────┐
│ Name      Size                                                             │
│ notes.db  8.0 K┌──────────────────────────────────────────┐                │
│ shop.db   8.0 K│ A new database in data:                  │                │
│                │                                          │                │
│                │ new.db                                   │                │
│                └──────────────────────────────────────────┘                │
│                                                                            │
└────────────────────────────────────────────────────────────────────────────┘

 enter make it  esc cancel  (.db is added to a name without an ending)
```

The new database opens on the SQL page, with a `CREATE TABLE` on the line
to change as you like; enter makes the table, and it shows on the left.
The file is SQLite's own from the start, one page with no tables, as
`sqlite3` makes it, so other programs can open it too.

| Key | Does |
|---|---|
| ↑ ↓, enter (picker) | choose a folder or database, and open it |
| ← (picker) | the folder above |
| escape (picker) | back to the database that was open |
| `o` | the picker: open another database |
| `n` (picker or browser) | make a new database, in the picker's folder (below) |
| ↑ ↓ | choose a table or view; on a page, scroll |
| → or enter | go to the page on the right |
| tab, shift+tab | the next page: Rows, Schema, SQL |
| `1`, `2`, `3` | go straight to a page |
| ← or escape | back to the tables |
| enter (SQL page) | run the SQL on the line |
| ctrl+p, ctrl+n (SQL page) | earlier SQL, and back |
| `q`, ctrl+c | end |

On the SQL page, a query shows its rows; any other statement shows how
many rows it changed, and the counts on the left are read again. Errors
are shown as SQLite says them: `sqlite: near "SELEC": syntax error`.

`luma test` runs the tests, of the browser too, keys and all, without a
terminal.

## What's here

| File | What it does |
|---|---|
| [`main.luma`](main.luma) | the browser: the app, what it draws and what each key does |
| [`data.luma`](data.luma) | what it shows, without the screen: tables, rows, columns, the schema, any SQL, values made into text |
| [`pick.luma`](pick.luma) | what the picker shows: folders and the SQLite files in them, paths |
| [`seed.luma`](seed.luma) | the shop, for a new `shop.db` |
| [`data_test.luma`](data_test.luma), [`pick_test.luma`](pick_test.luma), [`main_test.luma`](main_test.luma) | the tests |
| `tui.luma`, `sqlite.luma`, `sqlite/` | the [tui](../../mods/tui.luma) and [sqlite](../../mods/sqlite.luma) mods, copied here |

## How it's built

### The database knows nothing of the screen

`data.luma` asks SQLite and gives back plain values: the tables from
`sqlite_master` with a `count(*)` each, columns from
`PRAGMA table_info`, and any SQL as a `result`: a header and rows of
text, or how many rows changed. It is tested on its own, on the shop in
memory (`sqlite.connect(":memory:")`).

```luma
pub fn run(conn: db, sql: str): result {
    if gives_rows(sql) {
        return query(conn, sql)
    }
    return result { changed: conn.exec(sql) }
}
```

A row comes from `conn.query` as a JSON object whose keys are in the
query's order, so the first row names the columns. Each value becomes the
text of a cell: `NULL`, numbers as they are, line breaks as `↵`, bytes
that aren't text as `BLOB (3 bytes)`, and anything wider than 40 columns
cut with `…`. Widths are counted with
[`width()`](https://luma-lang.com/docs/text-and-collections/text/#how-wide-on-screen),
so Chinese text is cut where it should be.

### A database is known by its first 16 bytes

Every SQLite file starts with `SQLite format 3` and a 0 byte, so the
picker reads those 16 bytes of each file in the folder instead of trusting
names:

```luma
pub fn sqlite_file(path: str): bool {
    yes: bool = false
    err: error = nil
    try err { // one that can't be read isn't offered
        h: handle = file(path).open()
        yes = h.read(0, 16) == "SQLite format 3\0"
        h.close()
    }
    return yes
}
```

Opening one reads its tables first, and only then closes the database
that was open: a file that turns out broken leaves you where you were,
with SQLite's message.

### Names are quoted

A table can be called `order` or `my table`, so its name goes into SQL
through `quote`, as SQLite writes names: `"my table"`, with a `"` inside
doubled. What is typed on the SQL page is the user's own SQL, run as it is.

### The keys go where the app says

The browser keeps one flag, `paging`: whether the keys go to the page on
the right. On the SQL page they go to the line first, but ↑ and ↓ move in
the results, and ctrl+p brings back earlier SQL:

```luma
if self.paging && self.tabs.at == 2 { // SQL: the line gets the keys
    if k == "escape" {
        self.paging = false
    } else if k == "ctrl+p" || k == "ctrl+n" {
        self.recall(k == "ctrl+p")
    } else if !self.results.key(k, len(self.answer.rows)) && self.line.key(k) == "enter" {
        self.run(self.line.value.trim())
    }
    return true
}
```

### Testing with keys

`tui.play` plays keys to the browser and gives back the screen, so a test
types SQL as a user would:

```luma
keys: [str] = ["3"]                 // the SQL page
"SELECT name FROM products WHERE price > 5 ORDER BY name".chars().walk(c) {
    keys[] = c
}
keys[] = "enter"
s: tui.screen = tui.play(b, keys, 90, 12)
assert s.lines()[10] == " 4 rows"
```
