<p align="center">
  <img src=".github/luma.png" alt="Luma" width="96" height="96">
</p>

<h1 align="center">Awesome Luma</h1>

<p align="center">
  <b>Mods for <a href="https://luma-lang.com/">Luma</a>, the official ones and the community's.</b><br>
  Friendly to machines, beautiful for people.
</p>

<p align="center">
  <a href="#official-mods">Official mods</a> ·
  <a href="#community-mods">Community mods</a> ·
  <a href="#add-your-mod">Add your mod</a> ·
  <a href="https://luma-lang.com/docs/">Documentation</a>
</p>

---

A **mod** is Luma code that others can use in their programs: a `.luma` file,
and the files it imports. There's no package manager and nothing to install.
`luma get` downloads a mod into your project, and `import` uses it:

```sh
luma get https://raw.githubusercontent.com/lumalang/awesome-luma/main/mods/sqlite.luma
```

```luma
import "sqlite"

conn: db = db.open(sqlite.connect("notes.db"))
conn.exec("CREATE TABLE IF NOT EXISTS notes (id INTEGER PRIMARY KEY, text TEXT)")
conn.exec("INSERT INTO notes (text) VALUES (:text)", {"text": "Luma can do SQLite"})

conn.query("SELECT id, text FROM notes").walk(row) {
    print("${row["id"]}: ${row["text"]}")
}
conn.close()
```

`luma get` fetches the file and every file it imports, checks that each one is
Luma text that parses, and asks before it overwrites a file you've changed.
The mod becomes part of your program's source, so `luma build` puts it in the
program, and your program can be built without the internet.

## Official mods

Written and kept up to date with Luma itself. They're in [`mods/`](mods/).

### Databases

| Mod | What it does | Docs |
|---|---|---|
| [**sqlite**](mods/sqlite.luma) | SQLite databases, read and written by Luma itself. No library, no `sqlite3` program. | [Docs](https://luma-lang.com/docs/databases/database/#sqlite) |
| [**postgres**](mods/postgres.luma) | A PostgreSQL driver for Luma's `db` layer. | [Docs](https://luma-lang.com/docs/databases/database/#postgresql) |
| [**mysql**](mods/mysql.luma) | A MySQL and MariaDB driver for Luma's `db` layer. | [Docs](https://luma-lang.com/docs/databases/database/#mysql-and-mariadb) |

### AI

| Mod | What it does | Docs |
|---|---|---|
| [**claude**](mods/claude.luma) | Claude models: ask, stream, extract typed data, tools, batches and files. | [Docs](https://luma-lang.com/docs/ai/claude/) |
| [**openai**](mods/openai.luma) | OpenAI and every API like it, such as Ollama, llama-server, OpenRouter and Groq. | [Docs](https://luma-lang.com/docs/ai/openai/) |
| [**llama**](mods/llama.luma) | Runs GGUF model files in Luma itself, offline, with nothing installed. | [Docs](https://luma-lang.com/docs/ai/llama/) |
| [**mcp**](mods/mcp.luma) | MCP servers and clients, so AI assistants can call your Luma functions. | [Docs](https://luma-lang.com/docs/ai/mcp/) |
| [**embed**](mods/embed.luma) | Turns texts into vectors, for search by meaning and RAG. | [Docs](https://luma-lang.com/docs/ai/vectors/#making-vectors-the-embed-mod) |
| [**vectors**](mods/vectors.luma) | A vector index that finds the nearest texts, and cuts documents into chunks. | [Docs](https://luma-lang.com/docs/ai/vectors/#an-index-the-vectors-mod) |

`claude`, `openai` and `llama` share [`llm`](mods/llm.luma), and `llama` reads
models with [`gguf`](mods/gguf.luma). `luma get` fetches these for you.

### Data

| Mod | What it does | Docs |
|---|---|---|
| [**table**](mods/table.luma) | Tables of data, like pandas. Read CSV, sort, group, join and sum. | [Docs](https://luma-lang.com/docs/data/table/) |
| [**zip**](mods/zip.luma) | Reading and writing `.zip` archives. | [Docs](https://luma-lang.com/docs/data/zip/) |

To get any of them, give `luma get` the mod's address:

```text
https://raw.githubusercontent.com/lumalang/awesome-luma/main/mods/<name>.luma
```

## Community mods

Mods written by Luma's users, in their own repositories.

*None yet. Yours could be the first: see [Add your mod](#add-your-mod).*

<!--
Add mods here, in alphabetical order within their group:

### Group
- [name](https://github.com/you/your-mod) - What it does, in one sentence. `luma get https://raw.githubusercontent.com/you/your-mod/main/name.luma`
-->

## Learn Luma

- [Getting started](https://luma-lang.com/docs/getting-started/): install Luma
  and write your first program.
- [Writing mods](https://luma-lang.com/docs/contributing/writing-mods/): make a
  mod of your own.
- [Writing a database driver](https://luma-lang.com/docs/databases/drivers/):
  connect Luma's `db` layer to another database.
- `luma doc`: the whole manual, in the `luma` command itself.

## Add your mod

Written a mod? We'd love to list it. See [CONTRIBUTING.md](CONTRIBUTING.md),
then [suggest it](https://github.com/lumalang/awesome-luma/issues/new?template=2-add-a-mod.yml)
or open a pull request.

## Problems

- **A problem with an official mod:** [open an issue here](https://github.com/lumalang/awesome-luma/issues/new/choose).
- **A problem with a community mod:** report it in that mod's own repository.
- **A problem with Luma itself:** [lumalang/luma](https://github.com/lumalang/luma/issues).
- **A security problem:** please report it privately, as
  [SECURITY.md](https://github.com/lumalang/luma/blob/main/SECURITY.md) explains.

## License

The official mods are free to use in your programs, like Luma itself; the
license will be announced. Each community mod has its own author and license.

---

<p align="center">Made in Estonia 🇪🇪</p>
