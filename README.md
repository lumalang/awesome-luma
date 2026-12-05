<p align="center">
  <img src=".github/luma.png" alt="Luma" width="96" height="96">
</p>

<h1 align="center">Awesome Luma</h1>

<p align="center">
  <b>Apps and mods made with <a href="https://luma-lang.com/">Luma</a>: ours and the community's.</b><br>
  Friendly to machines, beautiful for people.
</p>

<p align="center">
  <a href="#apps">Apps</a> ·
  <a href="#mods">Mods</a> ·
  <a href="#editors">Editors</a> ·
  <a href="#learn-luma">Learn Luma</a> ·
  <a href="#add-yours">Add yours</a>
</p>

---

- **Apps** are whole programs: run them, read how they're built, and make them
  your own. Each one has a README that walks through its code.
- **Mods** are Luma code for your own programs: a database driver, an AI model,
  a file format. `luma get` downloads one, and `import` uses it.
- **Editors**: Luma in your editor, with highlighting and errors as you type.

Ours are in this repository, in [`apps/`](apps/), [`mods/`](mods/) and
[`editors/`](editors/). The community's are in their authors' own
repositories, linked from here.

## Apps

### Web

<table>
<tr>
<td width="300"><a href="apps/hacker-news/"><img src="apps/hacker-news/screenshot.png" alt="Luma News"></a></td>
<td>

**[Luma News](apps/hacker-news/)**: a Hacker News clone. Stories ranked by
points and age, threaded comments, votes, karma and accounts, in one program
with SQLite and HTML templates.

**Shows:** web server · sessions · SQLite · HTML templates · password hashing · tests

</td>
</tr>
</table>

### From the community

*None yet. Yours could be the first: see [Add yours](#add-yours).*

<!--
Community apps go here, in alphabetical order within a group:

- [Name](https://github.com/you/your-app) - What it is, in one sentence. **Shows:** server · sqlite
-->

To run one of ours:

```sh
git clone https://github.com/lumalang/awesome-luma
cd awesome-luma/apps/hacker-news
luma run main.luma
```

Each app has everything it needs in its folder, including the mods it uses.

## Mods

`luma get` fetches a mod and every file it imports into your project:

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

`luma get` checks that each file is Luma text that parses, and asks before it
overwrites a file you've changed. The mod becomes part of your program's
source, so `luma build` puts it in the program, and your program builds without
the internet.

### Official mods

Written and kept up to date with Luma itself. To get one, give `luma get` its
address: `https://raw.githubusercontent.com/lumalang/awesome-luma/main/mods/<name>.luma`.

#### Databases

| Mod | What it does | Docs |
|---|---|---|
| [**sqlite**](mods/sqlite.luma) | SQLite databases, read and written by Luma itself. No library, no `sqlite3` program. | [Docs](https://luma-lang.com/docs/databases/database/#sqlite) |
| [**postgres**](mods/postgres.luma) | A PostgreSQL driver for Luma's `db` layer. | [Docs](https://luma-lang.com/docs/databases/database/#postgresql) |
| [**mysql**](mods/mysql.luma) | A MySQL and MariaDB driver for Luma's `db` layer. | [Docs](https://luma-lang.com/docs/databases/database/#mysql-and-mariadb) |

#### AI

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

#### Data

| Mod | What it does | Docs |
|---|---|---|
| [**table**](mods/table.luma) | Tables of data, like pandas. Read CSV, sort, group, join and sum. | [Docs](https://luma-lang.com/docs/data/table/) |
| [**zip**](mods/zip.luma) | Reading and writing `.zip` archives. | [Docs](https://luma-lang.com/docs/data/zip/) |

### From the community

*None yet. Yours could be the first: see [Add yours](#add-yours).*

<!--
Community mods go here, in alphabetical order within a group:

- [name](https://github.com/you/your-mod) - What it does, in one sentence. `luma get https://raw.githubusercontent.com/you/your-mod/main/name.luma`
-->

## Editors

- **[VS Code](editors/vscode/)**: highlighting, and errors as you type, hover,
  go to definition, completion, references and rename from `luma lsp`.
- **[Zed](editors/zed/)**: highlighting, the outline, and errors as you type,
  hover, go to definition, completion, references and rename from `luma lsp`.
- **[tree-sitter-luma](editors/tree-sitter-luma/)**: the Tree-sitter grammar
  the Zed extension uses, for other editors too.

Every editor that speaks the Language Server Protocol can use `luma lsp`: see
[Editors](https://luma-lang.com/docs/getting-started/editors/) in the manual.

## Learn Luma

- [Getting started](https://luma-lang.com/docs/getting-started/): install Luma
  and write your first program.
- [Writing mods](https://luma-lang.com/docs/contributing/writing-mods/): make a
  mod of your own.
- [Writing a database driver](https://luma-lang.com/docs/databases/drivers/):
  connect Luma's `db` layer to another database.
- `luma doc`: the whole manual, in the `luma` command itself.

## Add yours

Made an app or a mod with Luma? We'd love to list it. See
[CONTRIBUTING.md](CONTRIBUTING.md), then
[suggest it](https://github.com/lumalang/awesome-luma/issues/new?template=2-add-to-the-list.yml)
or open a pull request.

## Problems

- **With one of our apps or mods:** [open an issue here](https://github.com/lumalang/awesome-luma/issues/new/choose).
- **With a community app or mod:** report it in its own repository.
- **With Luma itself:** [lumalang/luma](https://github.com/lumalang/luma/issues).
- **A security problem:** please report it privately, as
  [SECURITY.md](https://github.com/lumalang/luma/blob/main/SECURITY.md) explains.

## License

Our apps and mods are free to use in your programs, like Luma itself; the
license will be announced. The editor extensions in [`editors/`](editors/) are
under the MIT License. Each community app and mod has its own author and
license.

---

<p align="center">Made in Estonia 🇪🇪</p>
