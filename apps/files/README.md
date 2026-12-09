# Luma Files: a file manager for the terminal

Two panels, each a folder; tab goes from one to the other. Mark files,
sort them, copy or move them to the other panel, make folders, delete,
look into files in a viewer (bytes as hex), edit them in its own editor
or yours, and
run commands in a panel's folder from the command line under the panels.
A panel can show a server's files too, over SFTP or FTP, and copy to and
from it as between two folders.
About 2,900 lines of Luma with the [tui](../../mods/tui.luma),
[sftp](../../mods/sftp.luma) and [ftp](../../mods/ftp.luma) mods,
interpreted or built, on Linux, macOS and Windows.

![Luma Files: two panels, ~/work with two files marked and ~/backup](screenshot.svg)

**Shows:** [terminal apps](https://luma-lang.com/docs/programs/tui/) ·
[files and folders](https://luma-lang.com/docs/programs/files/) ·
[running programs](https://luma-lang.com/docs/programs/shell/#a-program-on-the-terminal-shellrun) ·
[tests](https://luma-lang.com/docs/programs/testing/)

## Run it

```sh
git clone https://github.com/lumalang/awesome-luma
cd awesome-luma/apps/files
luma run main.luma
```

The left panel shows the folder it runs in, and so does the right one;
`--dir=PATH` and `--other=PATH` choose others, and `--theme=blue` gives
it white and cyan on blue, the look of the file managers of old.
`luma build main.luma` makes a single program to keep on your path.

| Key | Does |
|---|---|
| ↑ ↓, pageup, pagedown, home, end | move |
| enter | open a folder; run a program; view any other file |
| backspace, ctrl+pageup | the folder above |
| tab | the other panel |
| insert, space | mark, and move down |
| ctrl+a | mark all files, or none |
| alt+letter | the next name that starts with it |
| ctrl+d | go to a drive (Windows), your home, a disk (a USB stick), or a server; a letter picks one |
| F1 | the keys |
| F2, ctrl+s | sort by name, size, or time |
| F3 | view the file: text, or bytes as hex |
| F4 | edit the file here, in the built-in editor (below) |
| shift+F4 | edit it in your own editor: `$VISUAL` or `$EDITOR`; else nano, micro, `editor` or vi, the first there (Notepad on Windows) |
| F5 | copy the marked files (or the chosen one) to the other panel, or where you say |
| F6 | move them; with one file, and both panels in the same folder, rename it |
| shift+F6 | rename the chosen file, or move it to a path you write |
| F7 | a new folder (`a/b/c` makes all three) |
| F8, delete | delete, folders with all in them (asks first; Cancel is chosen) |
| F9 | rights: who may read, write and run the marked files and folders (below) |
| ctrl+q | quick view: the other panel shows the chosen file |
| ctrl+t | hidden files, the ones whose names start with `.` |
| ctrl+r | read both folders again |
| ctrl+u | swap the panels |
| typing, enter | the command line: the command runs in the panel's folder |
| ctrl+f | the chosen name onto the command line |
| ctrl+p, ctrl+n | earlier commands, and back |
| F10, ctrl+c | quit |
| alt+1 … alt+0, or escape then 1 … 0 | F1 … F10, for a terminal that keeps some of them (below) |

Some terminals keep function keys for themselves: GNOME Terminal (Ubuntu's)
opens its menu with F10 and its help with F1, so Files never gets them.
alt+1 to alt+0 work instead, and so does escape then a digit, when the
command line is empty; a tip under the panels says so when Files starts. Or let the terminal give them to programs: GNOME
Terminal's Preferences have a setting for the menu key (F10) and
shortcuts that can be switched off (F1).

## Servers

ctrl+d, then "Connect to a server…" (the last line), asks for one:

| Typed | Is |
|---|---|
| `mari@example.com`, `sftp://mari@example.com:2222` | SFTP, over SSH (port 22 if none is given) |
| `ftp://mari@robot.local` | FTP: encrypted (FTPS) if the server can; if it can't, Files asks before it sends the password unencrypted |
| `ftps://mari@example.com` | FTPS from the start (port 990) |
| `example.com`, `ftp://ftp.example.com` | without a user: Files asks for it, with your user name here filled in (FTP: `anonymous`, for public servers); enter takes it |

For SFTP, a server you haven't been to shows its key's fingerprint and
asks whether to trust it; then it is remembered in `~/.ssh/known_hosts`,
as `ssh` does. A key that changed since is refused. Your keys in `~/.ssh`
(`id_ed25519`, `id_ecdsa`, `id_rsa`) log you in without a password; if
they have a password, or the server wants yours, Files asks for it
(shown as `•••`) and never keeps it.

An FTPS server's certificate is checked as a web browser does: its name,
its authority, its dates. On shared hosting it is often made for the
hosting company's machine (`*.tll07.zoneas.eu`), not for your domain, and
devices have self-signed ones. Then Files says what is wrong with it,
shows its key (`sha256//…`), and asks whether to trust that key for the
server; trusted, the key is kept in `~/.config/luma-files/pins` and
checked from then on, without a question. If the key changes later (a
renewed certificate can have a new one), Files says so and asks again,
Cancel chosen.

The panel then shows the server's files, with the server's name in its
title, and the keys work there too: F3 and the quick view (ctrl+q) read
the start of a file, F4 edits it and saves it back, F5 and F6 copy and
move between the server and a folder here, with the progress box, F7
and F8 make and delete. A command typed on the line runs on the server
over SSH, and its output is shown in the viewer (SFTP only). Copying
from one server to another goes through a folder here.

The servers you connected to are on the ctrl+d list next time (without
passwords: they are in `~/.config/luma-files/servers`). Going to a place
here from ctrl+d ends the connection.

## Rights (F9)

F9 shows who may read, write and run the marked files and folders (or
the chosen one), here or on a server, and changes it. A folder a web
site uploads into, or a script that must run, are the usual reasons.

```text
┌ Rights ──────────────────────────────────────────────┐
│ "uploads", a folder                                  │
│                                                      │
│           read  write  run                           │
│ owner     [x]   [x]    [x]                           │
│ group     [x]   [x]    [x]      775                  │
│ others    [x]   [ ]    [x]                           │
│                                                      │
│ [x] and all inside: folders too, files without run   │
│                                                      │
│ 644 files   755 folders, programs   600 private      │
│ 775 a folder the group adds to   777 anyone          │
│                                                      │
│ arrows, space: tick   digits: 755   enter: set   esc │
└──────────────────────────────────────────────────────┘
```

Tick the boxes with the arrows and space, or type the three digits as
`chmod` takes them: 4 read, 2 write, 1 run, added up, for the owner, the
group and everyone else. On a folder, "run" is going into it, so folders
want it where they have read. "And all inside" sets everything in the
folders too, as a job with the progress box: folders get the rights
given, files the same without run, so `755` doesn't make every file a
program (`755` → files `644`, `775` → `664`).

On a server over SFTP, and over FTP where the server has `SITE CHMOD`
(most Unix ones: vsftpd, ProFTPD, Pure-FTPd). Windows has no such rights:
there F9 works on servers only.

shift+F4 uses the editor in `$VISUAL` or `$EDITOR` (`export
EDITOR=micro`); without one, nano, which shows at the bottom how to leave
it (`^X Exit`). In vi, it's escape, then `:q` (`:wq` saves).

`luma test` runs the tests, of the panels too, keys and all, without a
terminal.

## What's here

| File | What it does |
|---|---|
| [`main.luma`](main.luma) | the app: the two panels, the viewer, the command line, the keys |
| [`panel.luma`](panel.luma) | one panel: its folder, the cursor, the marks, the sort, and drawing it |
| [`jobs.luma`](jobs.luma) | without the screen: copying, moving and deleting, a little at a time |
| [`files.luma`](files.luma) | without the screen: listing, sorting, paths, sizes, the start of a file, hex |
| [`rights.luma`](rights.luma) | the rights box (F9): the grid of read, write and run, and the digits |
| [`site.luma`](site.luma) | where a panel's files are: this computer, or a server over SFTP or FTP; connecting, and copying between them |
| [`files_test.luma`](files_test.luma), [`jobs_test.luma`](jobs_test.luma), [`site_test.luma`](site_test.luma), [`rights_test.luma`](rights_test.luma), [`main_test.luma`](main_test.luma) | the tests |
| `tui.luma`, `ssh.luma`, `sftp.luma`, `ftp.luma` | the [mods](../../mods/), copied here |

## How it's built

### A panel is an object

Each panel keeps its own folder, cursor, marks and sort, and draws
itself; the app has two, and `here()` gives the one you are in. Swapping
the panels (ctrl+u) is swapping two fields:

```luma
swap: panel.panel = self.left
self.left = self.right
self.right = swap
```

A panel draws its rows itself rather than with a `tui.table`: the name
column takes the room that is left, a name too long is cut with `…` by
[`width()`](https://luma-lang.com/docs/text-and-collections/text/#how-wide-on-screen),
and the date column goes away in a narrow window.

### Your editor, and commands, on the terminal

F4 and the command line give the terminal to another program with
`tui.program` and `tui.command`, which use
[`shell.run`](https://luma-lang.com/docs/programs/shell/#a-program-on-the-terminal-shellrun):
the app's screen goes away, `vi` or the shell gets the keys and the
screen, and when it ends `tui.run` draws the app again.

```luma
tui.program(args)   // ["vi", "/home/ann/notes.txt"]
```

A command runs in the panel's folder: the shell first goes there (`cd`),
and waits for Enter after it, so you can read what it wrote. Names put on
the line with ctrl+f are quoted for the shell when they need it.

### Copying a little at a time

F5 asks where to, then makes a job: a list of steps, every folder to make
and every file to copy, all the way down. The app does the job in its
ticks, about 40 ms of it each, so the screen stays live: a box shows how
far it got, and Esc cancels.

```text
┌──────────────────────────────────────────────────────────┐
│ Copying: 6 of 7                                          │
│ ~/work/big.iso                                           │
│ ███████████▋░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░ │
│                                                          │
│ 1.0 MB of 4.8 MB                             Esc cancels │
└──────────────────────────────────────────────────────────┘
```

A file is copied a MB at a time through two
[handles](https://luma-lang.com/docs/programs/files/#reading-and-writing-in-place-open),
so even one big file shows its progress; when it is whole, it gets the
original's time and permission bits. Cancelled half way, the half file is
deleted.

```luma
data: str = s.read(self.part, PIECE)    // the next MB, or "" at the end
if len(data) > 0 {
    d.write(self.part, data)
    self.part = self.part + len(data)
    return
}
```

The app ticks only while a job works: `tick_seconds()` gives 0.01 then,
and 0 when it's done, and `tui.run` asks it again after each tick.

When a file is there already, the job stops and asks, with a
`tui.choice`: Overwrite, Skip, All (overwrite the rest too), None (skip
the rest) or Cancel. Moving is a rename, which is instant; deleting goes
the other way from copying, the files first, then each folder when it is
empty. A panel whose folder was deleted goes up to the nearest one that
is still there.

### The editor

F4 opens the chosen file in an editor of its own, the same on every
system, with nothing to install: `tui.editor` from the tui mod, with a
line on top that says where you are, and the keys at the bottom.

```text
 ~/work/notes.txt *                                         line 3/3, column 11
Notes for the week.
Tere,  õun!
Milk, 中文 and tea

 F2 save  Esc close  shift+arrows select  ctrl+c/x/v copy/cut/paste  ctrl+z undo
```

| Key | Does |
|---|---|
| arrows, home, end, pageup, pagedown | move; home goes to the text first, then to the start |
| ctrl+home, ctrl+end, ctrl+left, ctrl+right | the top, the end, a word back, a word on |
| shift and any of those | select; typing, enter, backspace and delete replace what is selected |
| ctrl+a | select all |
| ctrl+c, ctrl+x, ctrl+v | copy, cut, paste; with nothing selected, the whole line |
| tab, shift+tab | indent, unindent the selected lines |
| F2, ctrl+s | save |
| escape, F10, F4 | close (with changes, it asks: Save, Discard, Cancel); escape drops a selection first |
| ctrl+f, F7 | find (case doesn't matter) and select it; again: the next one |
| ctrl+k, ctrl+u | cut the line (again: the next one too); paste above the cursor |
| ctrl+z | undo: what was typed in a row goes at once, other changes one at a time |

A file keeps its form: line endings with `\r\n` stay so, a missing last
line break stays missing, and a file with tabs gets tabs. Files that
aren't text go to the viewer instead, and those over 16 MB to your own
editor (shift+F4).

In the editor ctrl+c copies, so it doesn't quit: Files says so to the tui
mod with `keeps_ctrl_c()`, while the editor is open. The clip is the
editor's own; to copy to and from other programs, use the terminal's
(ctrl+shift+c and ctrl+shift+v in most).

### Drives and disks

ctrl+d shows where the panel can go. On Windows those are the drives
that are there, found by asking for each of `A:/` to `Z:/`; elsewhere
`/`, your home, and the disks mounted under `/media`, `/run/media` and
`/mnt`. A mount point with nothing mounted is empty, and is left out.

```text
┌ Go to ─────────────────────────┐
│ /                              │
│ ~                              │
│ /media/ann/USB-STICK           │
└────────────────────────────────┘
```

Luma writes paths with `/` on every system, `C:/Users/Ann` on Windows
too; a path you type with `\` is turned into one with `/`, and `D:` is
`D:/`.

### A site: here, or a server

A panel doesn't use files and folders itself: it asks its site, a
`site.site`, which is this computer or a server. The site has the same
methods for both (`list`, `head`, `read`, `write`, `make`, `delete`,
`move`) and turns the sftp and ftp mods' entries into the panel's, so the
panel, the viewer, the editor and the jobs are the same code for both.

A job has two sites, where the files are and where they go. A file is
copied with `site.copying`, a piece at a time either way: two handles
here, or the mods' `downloading` and `uploading`, whose `more(n)` moves
about `n` bytes and comes back, so the progress box and Esc work for a
server as for a disk.

```luma
c: site.copier = site.copying(self.a, step.from, self.b, step.to)
going: bool = c.more(PIECE)             // false: the file is there
```

Connecting asks a question at a time, as dialogs: the address, then the
server's key if it is new (or plain FTP, if the server has no TLS), then
the password if no key was taken. Each answer goes on with the next step
of `site`: `start`, `remember`, `try_keys`, `login`.

### Bytes as hex

The viewer shows a file that isn't text as a hex dump, made in Luma: the
place, 16 bytes in hex, and the ones that are letters as they are.

```text
00000000  48 65 6c 6c 6f 2c 20 c3  b5 75 6e 00 1b 20 61 6e  Hello, ..un.. an
```

### Testing

The tests make a folder, open the app on it, and play keys with
`tui.play`:

```luma
c: commander = fixture()
s: tui.screen = tui.play(c, ["down", "down", "insert", "insert"], 80, 10)
assert s.lines()[7] == " 2 marked, 35 B in files"
```

In `tui.play`, `""` is a tick, so a copy is tested on its way too: one
piece is copied, the box is on the screen, and Esc leaves no half file.

The servers are tested in the mods' own tests, against OpenSSH and FTP
servers; `site_test.luma` tests what needs none.
