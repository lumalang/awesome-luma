# Luma for Zed

[Luma](https://luma-lang.com/) in the [Zed](https://zed.dev/) editor:
highlighting, the outline, brackets and indentation from the Tree-sitter
grammar in [`../tree-sitter-luma`](../tree-sitter-luma/), and errors as you
type, hover, go to definition, completion, references and rename from
`luma lsp`.

The extension starts `luma lsp`, which is in the `luma` command itself:
[install Luma](https://luma-lang.com/downloads/) first, so that `luma help`
works in a terminal.

## Installing it from this folder

1. Install Rust with rustup (Zed compiles the extension with it):
   `curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh`
2. Get this repository:
   `git clone https://github.com/lumalang/awesome-luma`
3. In Zed: Extensions (Ctrl+Shift+X), **Install Dev Extension**, and choose
   the folder `awesome-luma/editors/zed`.

Open a `.luma` file: the bottom bar says Luma. If Zed can't find `luma`, name
it in Zed's settings:

```json
"lsp": { "luma-lsp": { "binary": { "path": "/usr/local/bin/luma" } } }
```

## Changing the grammar

Edit `../tree-sitter-luma/grammar.js`, then in that folder run
`npx tree-sitter-cli@0.25.3 generate`, and parse files to check it:
`npx tree-sitter-cli@0.25.3 parse file.luma`. Zed takes the grammar from a git
commit: commit and push the grammar, then put that commit in `rev` in
`extension.toml`. Copy `queries/highlights.scm` to `languages/luma/` when it
changes.

## License

MIT: see [LICENSE](LICENSE).
