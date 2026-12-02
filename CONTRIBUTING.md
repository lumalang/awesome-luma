# Adding to Awesome Luma

Thank you for making something with Luma! This list is curated: we'd rather
list fewer apps and mods that work well than many that don't.

## What we list

**Apps and mods** in your own public repository, linked from the README.
Anything made with Luma that others can run, read or use in their programs
fits: a web app, a command-line tool, a game, a mod.

Each one listed:

1. **Is in a public repository**, with a README that says what it is and
   shows how to run or use it.
2. **Works with the current Luma** (0.2), with `luma run` and `luma build`.
3. **Has tests** that `luma test` runs, at least for its main logic (see
   [Testing](https://luma-lang.com/docs/programs/testing/)).
4. **Does what it says, and nothing else.** No hidden network calls, no files
   written where the user doesn't expect them. The README says if it uses the
   network, files or other programs.
5. **Has a license** that lets people use it.
6. **Is useful or fun for others**, and isn't the same as something already
   listed.

**A mod** also:

- **Can be fetched with `luma get`.** The address of its `.luma` file works
  with `luma get`, and the files it imports are beside it, in the same folders
  as in your project. Try it in an empty folder.

**An app's** README also:

- has a **screenshot** or a sample of its output,
- says **what Luma features it shows**, and
- ideally, walks through **how it's built**, so others can learn from it.

## How to add it

- **Suggest it:** [open an issue](https://github.com/lumalang/awesome-luma/issues/new?template=2-add-to-the-list.yml)
  with the form, or
- **Open a pull request** that adds one line under *From the community*, in
  [Apps](README.md#apps) or [Mods](README.md#mods), in alphabetical order:

  ```markdown
  - [Name](https://github.com/you/your-app) - What it is, in one sentence. **Shows:** server · sqlite
  - [name](https://github.com/you/your-mod) - What it does, in one sentence. `luma get https://raw.githubusercontent.com/you/your-mod/main/name.luma`
  ```

  Start the sentence with a capital letter and end it with a full stop.

We may ask for changes, and we may remove an entry that stops working or is no
longer kept up.

## Our own apps and mods

The apps in [`apps/`](apps/) and the mods in [`mods/`](mods/) are kept by the
Luma team. Bug reports and ideas for them are welcome as issues here.

An app in `apps/` is self-contained. Its folder has everything it needs to
run, including copies of the mods it uses, so `luma run main.luma` works in the
folder. Its README follows the same shape:

1. **One sentence and a screenshot.**
2. **Shows:** the Luma features it uses, linked to the docs.
3. **Run it:** the commands, and its flags.
4. **What's here:** each file and what it does.
5. **How it's built:** a walk through the code, part by part.
6. **Ideas to make it yours:** small changes to try.

## Be kind

Be friendly and patient, assume good intent, and remember that everyone here
was a beginner once.
