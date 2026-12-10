# Luma Containers: Docker in the terminal

See a server's containers, running and stopped, grouped by Compose project. Start, stop, restart and remove them, and read their logs and follow them as new lines come. **Build a container again** from its Compose files, with the output shown as it comes. **Look at a container's files** and copy them out, stopped and distroless ones too, and see what it changed since it was made from its image. On a second tab, see the images: which containers use them, and remove the ones no container needs.

It works on the server, or **from your own computer over SSH**, with nothing installed on the server but Docker.

For each container made by Compose, it shows the Compose files and the folder it came from. Docker keeps these itself, as labels on the container, so nothing needs to be set up first.

About 2,700 lines of Luma with the [tui](../../mods/tui.luma), [ssh](../../mods/ssh.luma) and [tar](../../mods/tar.luma) mods. Interpreted or built, on Linux and macOS, and on Windows, there or over SSH.

![Luma Containers: a shop's containers and others; the worker that ended with an error is chosen](screenshot.svg)

A started container has a dot (●) and its whole row is green: running, healthy or not, and also restarting or paused, which Docker keeps up (the dot is yellow then). A stopped one has a play mark (▶), and `s` starts it. The color is green for running, yellow for paused or restarting, gray for stopped, and red for a container that ended with an error. Under the list, a line says how a stopped container ended:

| Exit | Color | Means |
|---|---|---|
| 0 | gray | it ended by itself |
| 143 | gray | it was stopped and ended when asked to (`s`, `docker stop`) |
| 137 | red | it was killed: it didn't stop in time when asked, or it used too much memory (Docker knows which, and the line says "Out of memory") |
| any other | red | it ended with an error: its log says why |

A yellow dot that says "Restarting" is a container that keeps failing, and that Docker keeps starting again by its restart policy (`restart: always` or `unless-stopped`): its log shows each try, and `s` stops it until what it needs is there.

**Shows:** [terminal apps](https://luma-lang.com/docs/programs/tui/) ·
[running commands](https://luma-lang.com/docs/programs/shell/) ·
[JSON into objects](https://luma-lang.com/docs/data/json/) ·
[tests](https://luma-lang.com/docs/programs/testing/)

## Run it

On the server, as a user who may use Docker (in the `docker` group, or with `sudo`):

```sh
git clone https://github.com/lumalang/awesome-luma
cd awesome-luma/apps/containers
luma run main.luma
```

Or build it once, and copy the program to your servers: `luma build main.luma`.

### From your own computer

```sh
luma run main.luma --server mari@example.com
luma run main.luma --server mari@example.com:2222
```

It connects as `ssh` does, before the screen opens:

- The server's key is checked against `~/.ssh/known_hosts`. A new server's key is shown and asked about once, then remembered. A key that changed is refused.
- It logs in with your keys in `~/.ssh` (`id_ed25519`, `id_ecdsa`, `id_rsa`). If none is taken, it asks for a password: that of a key that has one, or the user's.
- The user on the server needs Docker: in the `docker` group.

Then everything works as on the server: the list, logs that follow, build again with its output as it comes, and stopping it. The commands run with `sh` on the server, whatever the user's shell is, and find Docker in `/snap/bin` and `/usr/local/bin` too. A moved Compose file is remembered per server.

## Keys

| Key | In the list |
|---|---|
| ↑ ↓ PgUp PgDn Home End | choose a container |
| Enter, `l` | its log |
| `f` | its files (see below) |
| `s` | start it, or stop it if it runs |
| `r` | restart it |
| `b` | build it again (see below) |
| `d`, Delete | remove it (asks first; a running one is stopped) |
| `a` | all containers, or only the running ones |
| `/` | filter by name, project or image; Esc clears it |
| Tab, `i` | the images |
| F5, Ctrl+R | read the list again (it's read every 3 seconds anyway) |
| `q`, Esc | quit |

| Key | In the images |
|---|---|
| `d`, Delete | remove the image (asks first) |
| `u` | remove every image no container uses, stopped ones included (asks first, and says how much space that frees) |
| Tab, `c`, Esc | back to the containers |

| Key | In a log |
|---|---|
| ↑ ↓ PgUp PgDn Home | scroll; this pauses following |
| End | to the end, and follow again |
| `f` | following on or off |
| `t` | show the times (UTC, as Docker keeps them) |
| `/`, `n` | find text, and the next place with it |
| Esc | back to the list |

A log opens with its last 500 lines. While it follows, the lines that came since are added every second, up to 5,000 lines. It shows what the container wrote to both its output and its errors, without color codes.

## Files

`f` opens a container's files: its folders, what it changed, and its mounts, on three tabs (Tab goes from one to the next).

**Files** shows a folder at a time, with the size, the time of the last change, the permissions and the owner. Enter opens a folder or shows a file. A link is followed, to a folder too, and Backspace goes up. `g` goes to any path. A text file shows up to its first MB, and a binary one its first 4 kB in hex. Under the list, a line says where the chosen file really is: in the container itself, so gone when it is built again, or in a volume or a folder of the host, so kept.

A running container's folders are listed by `ls` in the container, which is quick. A stopped container, or one without `ls` (distroless images, `FROM scratch`), is read with `docker cp`, which needs nothing in the container: its folders are copied out as a tar archive, and only the names are kept. A folder with a lot under it takes a while that way. The line under the list counts what came, and Esc gives up. Files are always shown with `docker cp`.

**Changes** lists the files the container added, changed and deleted since it was made from its image (`docker container diff`): where the extra space went, what a program wrote where it shouldn't, or what was changed by hand. Enter shows one in its folder. What is in mounts isn't counted.

**Mounts** lists the volumes and the host's folders the container uses, and where they are. Enter opens one.

**Copy out:** `c` copies the chosen file or folder, or the file shown, to this computer. It asks where, starting from the folder the app was started in, and won't write over what is there. Here, `docker cp` copies it, with its links and permissions. With `--server`, it comes over SSH to *your* computer, not the server's disk: its archive is unpacked as it comes, files and folders with their permissions and times. Links aren't made then, and the message says how many were left out. The line under the list counts what came, and Esc gives up (what came so far stays).

| Key | In the files |
|---|---|
| ↑ ↓ PgUp PgDn Home End | choose |
| Enter, → | open a folder, show a file (in Changes: show it in its folder; in Mounts: open it) |
| Backspace, ← | the folder above |
| `c` | copy the chosen file or folder (or the file shown) out, to this computer |
| `g` | go to a path |
| F5, Ctrl+R | read it again |
| Tab | Files, Changes, Mounts |
| Esc, `q` | back (while reading: give up) |

Nothing in the container is changed: the files are only read, and copied out.

## Build again

`b` on a container that Compose made runs Compose for its service, with the same project name, folder and files the container was made with:

| Button | Runs |
|---|---|
| **Build** | `docker compose … up -d --build <service>`: what changed is built (after a `git pull`, say), and the container is made anew if its image changed |
| **Fresh** | `build --no-cache --pull`, then `up -d --force-recreate`: all of it again, with newer base images, and always a new container |
| **Pull** | `pull`, then `up -d`: for a service that runs an image from a registry |

The output shows line by line as it comes. Esc stops the command and everything it started, here or on a server: the command runs in a small script that stops it, and all it started, when its input is closed.

If the Compose file isn't where it was anymore, the app asks where it is now, and remembers that for the project in `~/.config/luma-containers/compose`.

A container that Compose didn't make has no Compose files to build from, and the app says so.

## How it's built

| File | What's in it |
|---|---|
| `docker.luma` | the `docker` command, without the screen. A `host` runs the commands, and a fake one gives set answers for the tests. `containers` reads `docker ps` in a JSON form of its own, with Compose's labels. Also `start_it`, `stop_it`, `restart_it`, `remove_it`, and `logs`, `logs_since` and `newer` for following. `streaming` runs a command whose output is read in the background as it comes (a `spawn`). `build_command`, `fresh_command` and `pull_command` make the Compose commands. `images` lists the images with the containers made from each. `listing` and `viewing` read a container's folders and files in the background (with `ls`, or `docker cp` and the tar mod), `changes` and `mounts` the rest of the Files view, and `copying` copies out (`docker cp`, or over SSH with the tar mod's unpacker). |
| `main.luma` | the app: the containers, the images, the log, the files, a command's output, and the questions. An action waits for the next tick, so the screen can show "Stopping web…" while Docker works. At the end, `--server` and the SSH login. |
| `main_test.luma` | the tests: keys played to the app with a fake Docker (`luma test`) |
| `tui.luma`, `ssh.luma`, `tar.luma` | the [tui](../../mods/tui.luma), [ssh](../../mods/ssh.luma) and [tar](../../mods/tar.luma) mods |

