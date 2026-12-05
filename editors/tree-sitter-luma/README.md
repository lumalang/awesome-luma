# tree-sitter-luma

A [Tree-sitter](https://tree-sitter.github.io/) grammar for
[Luma](https://luma-lang.com/). The [Zed extension](../zed/) uses it, and
editors that read Tree-sitter grammars, such as Neovim and Helix, can too.

- `grammar.js`: the grammar.
- `src/`: the parser made from it, with tree-sitter-cli 0.25.3
  (`npx tree-sitter-cli@0.25.3 generate`).
- `queries/highlights.scm`: what to highlight.

## License

MIT: see [LICENSE](LICENSE).
