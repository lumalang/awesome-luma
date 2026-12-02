# Luma News: a Hacker News clone

A news site where people post links and questions, vote, and discuss in
threads: the front page ranks stories by points and age, as Hacker News does.
It's one Luma program of about 1,100 lines, with no framework: Luma's web
server, the [sqlite](../../mods/sqlite.luma) mod and HTML templates.

![The front page of Luma News](screenshot.png)

**Shows:** [web server](https://luma-lang.com/docs/web-and-network/server/) ·
[sessions and logins](https://luma-lang.com/docs/web-and-network/server/#sessions) ·
[SQLite](https://luma-lang.com/docs/databases/database/#sqlite) ·
[HTML templates](https://luma-lang.com/docs/data/html/#pages-from-templates) ·
[password hashing](https://luma-lang.com/docs/data/crypto/#passwords) ·
[tests](https://luma-lang.com/docs/programs/testing/)

## Run it

```sh
git clone https://github.com/lumalang/awesome-luma
cd awesome-luma/apps/hacker-news
luma run main.luma
```

Open <http://localhost:8080>. The first start makes `news.db` and puts a few
stories and comments in it. Create an account on the login page to post, vote
and comment.

| Flag | Default | |
|---|---|---|
| `--port` | `8080` | the port to listen on |
| `--db` | `news.db` | the database file |

`luma test` runs the tests. `luma build main.luma` makes a single program of
about 4 MB. It reads the `templates/` and `public/` folders when it runs, so
start it in this folder.

## What's here

| File | What it does |
|---|---|
| [`main.luma`](main.luma) | the server: the routes and a handler for each page |
| [`news.luma`](news.luma) | the data and the rules: users, stories, comments, votes, ranking |
| [`pages.luma`](pages.luma) | fills the templates with the data |
| [`seed.luma`](seed.luma) | the first stories, for a new database |
| [`news_test.luma`](news_test.luma) | the tests of `news.luma` |
| [`templates/`](templates/) | the pages, in plain HTML |
| [`public/`](public/) | the stylesheet and the logo |
| `sqlite.luma`, `sqlite/` | the [sqlite](../../mods/sqlite.luma) mod, copied here |

## How it's built

### Three layers, three files

`news.luma` knows the data and nothing about the web. `pages.luma` knows HTML
and nothing about the database. `main.luma` connects the two: it reads the
request, asks `news` for the data, and gives it to `pages`. Each file can be
read on its own, and `news.luma` can be tested without a server.

### The routes

Each page is a route to a handler. The handlers need the database, so each
route is a small [lambda](https://luma-lang.com/docs/functions-and-types/functions/#lambdas)
that passes it along:

```luma
conn: db = news.open(path)

server: http.server = http.server {
    port: port,
    routes: [
        http.get("/", fn(req) => front(conn, req)),
        http.get("/item", fn(req) => item(conn, req)),
        http.post("/vote", fn(req) => vote(conn, req)),
        ...
    ],
    middleware: [guard],
    files: {"/static": "public"},
    on_error: oops,
}
server.start()
```

`guard` runs around every request. It logs the request and adds the headers
that tell browsers to load nothing from other sites. `files` serves the
stylesheet, and `oops` answers 500 when a handler fails.

### The database

`news.open` makes the four tables if they aren't there: `users`, `stories`,
`comments` and `votes`. Rows come back as JSON, and `convert` turns them
straight into objects:

```luma
pub fn story(conn: db, id: int): ?Story {
    rows: [Story] = convert(conn.query("${STORY_SQL} WHERE s.id = :id", {"id": id}))
    if len(rows) == 0 {
        return nil
    }
    return rows[0]
}
```

Values always go in as `:name`, never pasted into the SQL. A vote changes three
tables, so it happens in a transaction: the vote, the item's points and the
author's karma all change, or none of them does.

### The ranking

The front page sorts stories by points, pulled down by their age:

```luma
pub fn rank(points: int, created: int, now: int): float {
    hours: float = convert(now - created)
    hours = hours / 3600.0
    ...
    p: float = convert(points - 1)
    return p / (hours + 2.0).pow(1.8)
}
```

So a story with 5 points from an hour ago is above one with 50 from three days
ago. `front` takes the newest 500 stories and sorts them with
`sort(fn(a, b) => rank(...) > rank(...))`.

### Threads

Comments are stored flat, each with its `parent`. `thread` groups them by
parent in a map, then walks the tree from the top, best answers first, and
gives a flat list where each comment knows its `depth`. The page indents each
comment by its depth, with a CSS class from `depth-1` to `depth-10`.

### Templates without a template language

A template is a plain HTML page with sample content, which you can open in a
browser. `templates/parts.html` has one sample story and one sample comment.
`pages.luma` copies the sample and fills it in, finding each part with a CSS
selector:

```luma
row: html = sample(parts, ".story")
put(row, ".title", s.title)
set(row, ".title", "href", s.url)
put(row, ".points", count(s.points, "point"))
```

`put` uses `text()`, and `set` uses `set()`. Both escape what they put in, so a
title like `<script>` shows as text and never runs. What isn't needed is
removed: `drop(layout, ".login")` once someone has logged in.

### Logins

Passwords are stored as `crypto.password(...)`: PBKDF2 with a random salt.
Logging in checks the password with `crypto.verify`, and the session keeps
only the user's id:

```luma
s: http.session = req.session()
s.renew()
s.set("user", "${id}")
```

`renew` gives the visitor a new session id when they log in, so an id someone
learned before is no use. Session cookies can't be read by scripts, and
browsers don't send them with forms from other sites. That's why voting and
posting can be plain HTML forms.

### Problems the visitor should see

`news.luma` throws error 400 with a sentence for people: "That username is
taken.", "A link starts with https:// or http://." The handler catches it and
shows the form again, filled in as it was, with the sentence above it. Any
other error goes on to `oops`.

### Tests

`news_test.luma` tests the rules on a database in memory (`:memory:`): signing
up and logging in, what may be posted, the ranking, voting twice, and the order
of a thread.

```sh
luma test           # with luma run
luma test -build    # compiled
```

## Good to know

- Sessions are kept in the server's memory, so a restart logs everyone out.
- It runs as one process. For a busy site, put a proxy in front of it for
  `https`.

## Ideas to make it yours

- Let a user edit or delete their comment for an hour after posting.
- Add a "past" page: the best stories of a chosen day.
- Show a user's "about" text on their page, and let them change it.
- Keep sessions in the database, so a restart doesn't log anyone out.
- Hide stories that get flagged by several users.
