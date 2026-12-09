# Luma Chat: a chat in the terminal, over TCP

A room for people on one computer or a network: messages with times and a
color for each name, who comes and goes, who is there, and the last 50
messages for someone who comes in late. About 520 lines of Luma with the
[tui](../../mods/tui.luma) mod: the server and the client are the same
program.

![Luma Chat: a room of four, Ann typing a message](screenshot.svg)

**Shows:** [terminal apps](https://luma-lang.com/docs/programs/tui/) ·
[TCP servers](https://luma-lang.com/docs/web-and-network/tcp/#waiting-for-connections-a-server) ·
[background work](https://luma-lang.com/docs/programs/wait/#background-work-spawn) ·
[tests](https://luma-lang.com/docs/programs/testing/)

## Run it

```sh
git clone https://github.com/lumalang/awesome-luma
cd awesome-luma/apps/chat
luma run main.luma --name=Ann
```

and, in another terminal, `luma run main.luma --name=Bo`. The first one
opens the room on port 7777; the others come in. When the one who opened
it ends, the room closes, so for a room that stays, run one without a
screen:

```sh
luma run main.luma --serve                     # prints who comes, goes, and what is said
luma run main.luma --name=Bo --server=192.168.1.20
```

| Flag | Does |
|---|---|
| `--name=Ann` | your name (else your user name); a name taken already becomes `Ann 2` |
| `--server=HOST` | the computer the room is on (else this one, and a room is opened if there is none) |
| `--port=7777` | the room's port |
| `--serve` | only the room, without a screen |

| Key | Does |
|---|---|
| typing, enter | send a message |
| ↑ ↓, pageup, pagedown | scroll the messages; `end` goes back to the newest |
| `/quit` or ctrl+c | end |

The room listens on every network of the computer, and anyone who can
reach the port can come in: it is for a room among people you know, such
as a home or office network, not for the internet. Messages aren't
encrypted.

`luma test` runs the tests: a real room on a free port, people coming in
and talking, and the app played with keys.

## What's here

| File | What it does |
|---|---|
| [`main.luma`](main.luma) | the app: what it draws, the keys, and the start |
| [`chat.luma`](chat.luma) | the room (the server) and a link to it (a client), without the screen |
| [`chat_test.luma`](chat_test.luma), [`main_test.luma`](main_test.luma) | the tests |
| `tui.luma` | the [tui](../../mods/tui.luma) mod, copied here |

## How it's built

### A protocol of lines

Everything between the room and a link is a line of UTF-8 text, so the
room can be tried with any TCP tool (`nc localhost 7777`):

```text
→ HELLO Ann                         a client comes in
← NAME Ann                          the name it got
← WHO Ann<tab>Bo                    who is there
→ MSG tere!                         a message
← MSG 14:05<tab>Ann<tab>tere!       to everyone, with the room's time
← JOIN Cy, LEAVE Bo                 who comes and goes
```

Fields are split by tabs, and `clean` takes tabs and control characters
out of names and messages: a name can have spaces (`Mari Liis`), and no
one can send escape codes to the others' terminals.

### The room: a coroutine for each person

`chat.host` listens with [`tcp.listen`](https://luma-lang.com/docs/web-and-network/tcp/#waiting-for-connections-a-server)
and takes the people who come in, in a [`spawn`](https://luma-lang.com/docs/programs/wait/#background-work-spawn);
each gets a coroutine of its own that reads their lines and sends each
message to all:

```luma
pub fn host(port: int): room {
    l: tcp.listener = tcp.listen(port)
    r: room = room { port: l.port(), listener: l }
    spawn(welcome, r)
    return r
}
```

So the app that opens the room has it inside: the room runs beside the
screen, in the same program. `--serve` is the same room, without a
screen.

### The link: messages come while you type

A link reads the room's lines in a coroutine of its own, and puts what
they say in its `events` and `people`. The app never waits for the
network: it has a tick every tenth of a second, and each draws what came:

```luma
fn tick(): bool {
    if self.back > 0 && len(self.link.events) > self.seen {
        self.back = self.back + len(self.link.events) - self.seen // stay where you read
    }
    self.seen = len(self.link.events)
    return true
}
fn tick_seconds(): float => 0.1
```

While the app waits for a key, the other coroutines run, interpreted and
built, so a message shows within a tenth of a second.

### Drawing in pieces

Each row of the messages is a list of pieces: the time dim, the name in
its color, the text as it is. A long message is wrapped with `tui.wrap`
to the width that is left after the name, and the rows under it start
where the text did.

### Testing with a real room

The tests open a room on port 0, so the system gives a free one, and come
in with links, as people would:

```luma
r: chat.room = chat.host(0)
ann: chat.link = chat.join("127.0.0.1", r.port, "Ann")
wait(0.2)
t: talk = talk { link: ann, place: "here" }
tui.play(t, typing("tere, 中文 😀"), 60, 10)
wait(0.2)                                  // to the room and back
s: tui.screen = tui.play(t, [""], 60, 10) // a tick shows it
assert s.lines()[3].contains("Ann: tere, 中文 😀")
```
