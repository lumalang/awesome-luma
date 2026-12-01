# Adding a mod to Awesome Luma

Thank you for writing a mod! This list is curated: we'd rather list fewer mods
that work well than many that don't. A mod can be listed when:

1. **It's in a public repository**, with a README that says what the mod does
   and shows how to use it.
2. **`luma get` can fetch it.** The address of its `.luma` file works with
   `luma get`, and the files it imports are beside it, in the same folders as
   in your project. Try it in an empty folder.
3. **It works with the current Luma** (0.2), with `luma run` and `luma build`.
4. **It has tests.** `name_test.luma` files that `luma test` runs (see
   [Testing](https://luma-lang.com/docs/programs/testing/)).
5. **It does what it says, and nothing else.** No hidden network calls, no
   files written where the user doesn't expect them. Say in the README if the
   mod uses the network, files or other programs.
6. **It has a license** that lets people use it in their programs.
7. **It's useful to others**, and isn't the same as an official mod or
   something Luma already does.

## How to add it

- **Suggest it:** [open an issue](https://github.com/lumalang/awesome-luma/issues/new?template=2-add-a-mod.yml)
  with the form, or
- **Open a pull request** that adds one line to *Community mods* in
  [README.md](README.md), in alphabetical order within its group:

  ```markdown
  - [name](https://github.com/you/your-mod) - What it does, in one sentence. `luma get https://raw.githubusercontent.com/you/your-mod/main/name.luma`
  ```

  Start the sentence with a capital letter and end it with a full stop. If no
  group fits, propose a new one.

We may ask for changes, and we may remove a mod that stops working or that's
no longer kept up.

## Official mods

The mods in [`mods/`](mods/) are kept with Luma itself. Bug reports and ideas
for them are welcome as issues here.

## Be kind

Be friendly and patient, assume good intent, and remember that everyone here
was a beginner once.
