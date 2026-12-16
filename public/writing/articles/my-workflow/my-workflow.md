---
title: My Workflow
subtitle: How I built my development setup
tags:
  - "Articles"
  - "Development"
date: "May 2026"
timestamp: "05/01/2026"
---

## Why I Started

Almost two years ago, I found myself demotivated by my programming routine. I
was only focusing on my work and wasn't learning anything new. I was stuck in
the same day-to-day routine and doing the same type of tasks. What annoyed me
the most was running into the same frictions every day. I felt that I didn't
have control over my workflow; I was just on auto-pilot.

## Discovering Customization

I remember watching a [video](https://www.youtube.com/watch?v=bSMZgXzC9AA) from
the devaslife channel, where he was building a portfolio website using Three.js,
Next.js and some other frontend tools. He codes with **Neovim**, which I thought
was some VS Code customization at first. I was amazed by the blurry terminal
effect and his Neovim configuration. I found it so cool that I started trying to
replicate it in my config.

I was searching for ways to have more control over customization in VS Code and
came across a Rocketseat YouTube
[video](https://www.youtube.com/watch?v=TW3KoPkuWEA&t=28s) where Diego Fernandes
was showing a plugin called Customize UI APC, which allows you to have more
control over VS Code customization through a JSON file, like removing the
annoying UI buttons and clutter on the screen. I tried to use this plugin to set
up my own configuration, but it would break with every _single_ update. VS Code
was built to be a democratic and versatile tool that is easy to pick up for any
kind of developer at any level. That's why Microsoft doesn't support too much
customization.

## Moving to Linux

I was also tired of using Windows. I didn't have a license, and I wasn't
planning to buy one. Windows has a lot of issues with unexpected bugs, and it's
heavyweight, so it consumes a lot of RAM. 16GB of RAM doesn't feel sufficient
anymore.

So I started to search for Linux distributions with good performance for games
and programming. People were actually showing alternatives that were even better
than Windows, with better benchmarks. The first one I saw was **PopOS**. PopOS
has a very friendly interface for people who are moving from Windows to a Linux
distribution for the first time. It ran really well for games, so I decided to
stick with it for a few weeks.

I went back searching because I was curious to test other Linux distributions:
Ubuntu, Kubuntu, Fedora, Debian and more. During this process I learned more
about AUR packages and how they worked. It wasn't that strange for me since I'd
spent years handling things in the terminal.

While searching more, I found a really good
[series of videos from Typecraft](https://www.youtube.com/watch?v=cGxm4tvF5E8&list=PLsz00TDipIffGKMW4hmzmwXTvARXyJMn8)
showing how to set up a developer environment from scratch with Arch Linux, i3
and more. He shows a good option to install Arch Linux without the headache
using Archinstall. It requires some basic input and does the rest of the hard
work for you. He also shows other basic configurations like using the Alacritty
terminal and how to install apps and tools with `yay`, an alternative to the
`pacman` package manager.

### Tiling Window Manager

What I found most interesting was the use of **i3**, a tiling window manager. It
is great for beginners and doesn't come with a lot of complexity. It allows you
to separate apps into spaces, switching between them using keyboard shortcuts. I
found it to be a game changer after years of friction with alt+tab and clicking
on app icons every time.

A common setup, for example:

- Workspace 1: browser
- Workspace 2: terminal

Switch between them with `alt + 1` and `alt + 2`. No `alt+tab` or clicking
required.

Other tools complement i3, like [Rofi](https://github.com/davatorium/rofi), a
menu launcher to search for apps, and
[Polybar](https://github.com/polybar/polybar), a status bar tool that works just
like any other on Windows, macOS, Gnome, etc. The difference is that these tools
are highly customizable and open-source.

### Neovim

Back in the Typecraft series, after the basic setup, he introduces Neovim. I was
so deep in my VS Code workflow that I never thought of it as an option. In the
past I used Eclipse and PyCharm, but only to learn Java and Python.

I decided to try Neovim, but before getting into it, I needed to learn vim
motions to have basic control. Like many, I came across one of ThePrimeagen's
videos and watched
[his series](https://www.youtube.com/watch?v=X6AR2RMB5tE&list=PLm323Lc7iSW_wuxqmKx_xxNtJC_hJbQ7R)
teaching Vim and Neovim. After getting the basics, I stuck with the basic
[LazyVim](https://www.lazyvim.org/) config for some time, which provides a good
setup for beginners.

After settling into this new workflow, I decided to try setting up Neovim from
scratch. In fact, I cycled through several Neovim configs, but the one that
stuck the most was using the
[kickstart.nvim](https://github.com/nvim-lua/kickstart.nvim) repo. It has a
minimal configuration that provides a description of how each plugin works. It's
basically a single file, and you can customize it as you want.

He also showed [Tmux]() and [Lazygit](). Tmux is a multiplexer for managing
multiple terminal sessions, and Lazygit is a fantastic open-source tool for
visualizing version control with git. It covers basically any feature in git,
from commits to worktrees. I used tools like GitHub Desktop or GitKraken, but
after getting into Lazygit, I never touched those tools again. The combination
of Neovim, Tmux and Lazygit allows us to create an entire workflow session for
each project separately.

### Improvement & Hyprland

Really, I almost got addicted to this whole thing. Once you know about workflow
customizations, you just can't stop. As I kept searching for more and more
tools, I found [Hyprland](https://github.com/hyprwm/hyprland), another tiling
window manager. Hyprland is newer than i3 and has more built-in features, like
Waybar, and also has more frequent updates. I switched from i3.

But honestly, it was painful to make this transition from a basic dev setup to
Linux with a lot of new tools. It took a while to find my footing, and I almost
gave up _many_ times. What kept me going was getting excited about learning how
to control my environment more and more. I also learned a lot more about
programming by simply relying on the terminal, a natural benefit of using these
tools.

### Browser Selection

The next thing I wanted to change was my browser. I used to stick with Firefox
and Chrome for no specific reason, but I was tired of the default top bar. I
shopped around for browsers and found that Arc and
[Zen](https://github.com/zen-browser/desktop) are the best:

- **Arc**: Chromium-based (which I prefer) with a sidebar that can stay hidden.
- **Zen Browser**: like Arc, but Firefox-based and open source, so you get more
  flexible customization, like removing the padding around the app window.

## Mirroring on Windows

With my Linux setup finished, my job kept requiring me to use Windows. So my
plan was to make my Windows setup as close as possible to my Arch Linux
workflow.

The first thing was to find a tiling window manager. I found **GlazeWM** to be
the best option. Windows does not have a lot of options when it comes to TWMs. I
also tried komorebi, but I found it to be very unstable. GlazeWM comes with
Zebar as the default status bar, which I personally don't like. I found yasb to
be a good alternative, and it's more customizable.

Next was finding a launcher like Rofi/Wofi. I tried the open-source
[Flow Launcher](https://github.com/flow-launcher/flow.launcher), but in the end
I decided to stick with the PowerToys Launcher, since I was using its Keyboard
Manager to switch some keybinds.

To avoid using PowerShell, WSL is the best option. Fabio Akita has an amazing
[video](https://www.youtube.com/watch?v=sjrW74Hx5Po) showing his workflow on
Windows with Arch WSL and some other tools. I really recommend checking it out.
It will never come close to having a customizable Linux setup, but it is better
than having a completely different setup for Windows and Linux.

## Split Keyboards

Like many others, I got motivated to try a split keyboard for the first time by
watching ThePrimeagen. Split keyboards are very good for ergonomics, very
comfortable, and allow you to have more control over your keyboard. Each
firmware has different configurations to set up as your own. After getting used
to one, you simply _don't_ go back to traditional keyboards.

### Silakka54

I was searching for cheap options to get started and I got a wired **Silakka54**
keyboard that I found on AliExpress. It has 54 keys, so it was a good option to
move from a traditional keyboard. It runs Vial, a beginner-friendly firmware
with a companion app that lets you change keybinds without reflashing.

But it took me a few weeks to adjust. Honestly, I wasn't even using a
traditional keyboard in the correct way. The best approach is to use the same
fingers to type the same keys and have the minimum hand movement possible.

After some practice on Monkeytype, I found that 54 keys were actually a lot and
required frequent hand and finger movement, so I removed some of them to make it
like a 36-key keyboard. The benefit is that you can keep your fingers in the
same columns, only moving the index finger across the first two columns of the
keyboard. The issue is that using 36 keys requires you to use homerows or some
other feature, and homerows have an annoying delay to deal with. My first try
was to use [Peter Jan's 36 Layout](https://keymapdb.com/keymaps/peterxjang/),
which uses homerows.

![Improvised Silakka with 36 keys (only picture I have)](/writing/articles/my-workflow/silakka.jpeg)

### Corne and Tenting

After some time, I got a 42 **Corne** keyboard. I was planning to get a
low-profile one, but the MX switches allow more customization (which I didn't
do, anyway), and I was excited to try them. I was also annoyed with the homerow
delay on the 36-key setup that I improvised on the Silakka. 42 keys were enough
to skip homerows.

It's Bluetooth because I personally hate cables. It's all black with brown
switches (I don't like noisy ones), an OLED screen I almost never use to save
battery, and ZMK firmware. You can find its configuration on my
[GitHub repo](https://github.com/jdonghia/corne-42-zmk-config).

I also got a tenting kit, which makes a huge difference for the keyboard's
ergonomics.

![Corne keyboard with tenting (improvised 34 keys layout)](/writing/articles/my-workflow/corne.jpg)

### Urchin

Currently, I'm moving from my Corne to a 34-key **Urchin** keyboard. Once I'd
settled in with the Corne, 42 keys also started to feel like too many, and I've
been wanting to try a low-profile keyboard for a while (I had already used a
36-key setup on the Silakka).

The Urchin comes with the [Seniply](https://stevep99.github.io/seniply/) layout
by default, which uses sticky keys. I tried them and didn't like them. I'm
keeping some ideas from Seniply but I've switched from sticky keys to combos.
They are the best approach for me right now, and they have less delay than
homerows. Maybe I'll try sticky keys again in the future.

Also, Seniply assumes you'll use function keys and some other layers. I
personally prefer to have as few layers as possible and only use what I really
need. As I test new layouts, I keep making little modifications and adding some
new keys. [KeymapDB](https://keymapdb.com/) is a great place to find
alternatives and get ideas for your own.

With this layout, the Shift on the left thumb is pretty useful. I don't need to
create two layers for numbers and symbols because the numbers layer activation
stays on the right side, so I can simply press the symbols layer with Shift to
get the shifted version of those keys.

![My Urchin keyboard](/writing/articles/my-workflow/urchin.jpg)

## Going Minimal

In parallel with trying a split keyboard, I got rid of my desktop setup.
Sometimes I think I take minimalism to the extreme, but I was tired of handling
a huge setup with 2 monitors, too many cables and a tower humming under the
desk.

I decided to try a laptop because I wanted something more portable and less of a
headache. My plan was to find a laptop with the following requirements:

- Lightweight
- USB charging
- US layout

Here in Brazil, it's hard to find a keyboard that has a US layout. Almost every
option comes with an ABNT keyboard, which I personally hate. The MacBook Air M4
was the best option. If I had decided to buy a Windows laptop, I would have
wiped it to install Arch Linux.

### Compatibility Issues

But even so, some Windows laptops have compatibility issues with Linux
distributions, so I wasn't comfortable getting one of those. My alternative to
the MacBook was the Samsung Galaxy Book, but the
[Arch Linux Wiki](https://wiki.archlinux.org/title/Laptop/Samsung) page flagged
inconsistencies in those models, like issues with sound and power management.

I knew that macOS was Unix-based and the learning curve would be easy. It also
met the previous requirements as a laptop, so I decided to go with it. Also,
unlike Linux, macOS doesn't require much maintenance, and many useful tools are
included natively.

### Portability

As I mentioned, one of the reasons I decided to get rid of my desktop setup was
to try something more portable. A split keyboard fits the same goal: it travels
easily.

People usually use their laptops without any external accessories like a
keyboard or mouse, if the goal is portability. That's the whole point of a
laptop, but it isn't great ergonomically: you have to keep looking down at the
display. This is not a problem if you only do it occasionally, but it can cause
neck pain over time, so that's why I prefer to use a stand with an external
keyboard and mouse.

It was difficult to find a good laptop stand. Most of the options are too big or
don't offer the necessary height adjustment for me.

### Reducing Battery usage

Because I was after portability, I was also trying to find software options to
reduce battery drain so I wouldn't always need to plug into a wall socket.

Arc and Zen consume a lot of energy on the MacBook. Usually you'd want native
apps on macOS, but they each have problems for me:

- `Terminal.app`: no option to remove the title bar. That's a big deal since I
  need all the available space (the MacBook Air is only 13 inches, and I don't
  use an external monitor).
- Safari: compatibility issues with many web apps and limited extension support.
  That's a problem because I use React Developer Tools a lot, and the only
  option is to run them locally if you don't have the extension.

If I really have to save energy, the most viable browser I've found is Google
Chrome.

## Current workflow

After a lot of testing over almost two years, these are the current tools I'm
using on a daily basis:

### Tiling window manager

**Aerospace**. It's a really good option for macOS and almost plug-and-play with
basic configuration. I tested Yabai but found it too complex, and it requires
you to disable SIP.

### Terminal and tools

- Terminal: **Ghostty**. It's very straightforward and requires minimal custom
  configuration. Many essential tools are already built in, and it's constantly
  updated. I use JetBrainsMono or BlexMono as fonts.

- Shell: `zsh`. I'm using it over `bash` mostly because of the `oh-my-zsh`
  framework, which is fantastic.

- Version Control: Lazygit. As I mentioned before, it's open source and has
  everything you need for managing version control. If I don't need it, I just
  fall back to pure `git` commands.

### Tmux

I use `tmux` for every project I work on. I usually do the following:

1. Open a new `tmux` session
2. Create new windows for Neovim, shell commands, lazygit and AI tools (Claude
   and Opencode)
3. Switch between sessions with `tmux-sessionizer`

![Running tmux session example](/writing/articles/my-workflow/tmux.png)

### Misc

- Karabiner Elements for changing some keyboard configurations
- Input Source Pro for automatic switching between BR and US layouts

### AI Tools

Personally I found Claude Code the best option. For other LLMs I stick with
Opencode.

### Neovim

I used to change my plugins constantly in Neovim back when I was running a
config I built from scratch. The problem was that it required a lot of
maintenance, so I'm using a basic LazyVim setup with some extra plugins. Nothing
too special. You can check it out
[here](https://github.com/jdonghia/dotfiles/tree/master/nvim/.config/nvim).

### Dotfiles

As long as I test new tools, I save them in my
[dotfiles](https://github.com/jdonghia/dotfiles) repo. It is a common strategy
to save your workflow to switch between setups, like having a work and a
personal machine.

![Dotfiles preview](/writing/articles/my-workflow/dotfiles.png)

## Hardware

My hardware setup is very basic:

- MacBook Air M4 (13-inch)
- Urchin Split keyboard
- Logitech Pebble
- Generic Laptop stand

![Current setup](/writing/articles/my-workflow/setup.jpg)

That's it. There's nothing special about it. During all this process, I
discovered that less is more, and that it works better for me. I really don't
miss having a second monitor because I feel more focused seeing only one thing
at a time. If I need to remember something, I rely on notifications that pop up
on my screen while I'm focused, and I just press `alt + number` to go where I
want.

### Keeping Desktop

I still keep my desktop PC for gaming, but I keep it without cables or monitors.
I found a really good alternative: using Moonlight to stream my PC directly to
my MacBook, which works as both a display and an input device.

I keep it plugged into power, and when I want to use it, I just need to plug an
ethernet cable from the MacBook to the tower. This way I get the minimum delay
on Moonlight, and it almost feels native.

## Final thoughts

I'm glad I could finally write this post. I've really wanted to talk about this
for a long time, and I'm getting used to writing things in general. The idea
with this post was also to document my discoveries over the years.
Unfortunately, I don't have pictures of my previous workflows anymore, but now
that I'm writing a lot, I'll save them for next time.
