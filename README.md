# Google Meet ISO

Isolated feeds from Google Meet, like ZoomISO does for Zoom, on Windows and Linux. A bot signed in to its own Google account joins the meeting, and Google Meet ISO sends each person, the active speaker and the screen share as their own NDI source, ready for vMix, OBS, a TriCaster or anything else that takes NDI. You only ever see the Google Meet ISO window; the meeting itself runs out of sight.

![Six outputs from a mission briefing: the Jupiter probe, the Saturn orbiter, the Mars rover, the lunar base, the flight plan on screen share, and the active speaker](docs/images/app.png)

**Download: [the latest release](https://github.com/internal-events-support/google-meet-iso/releases/latest) (Windows installer or zip, Linux AppImage or .deb)**

## Installing

You need:

- 64-bit Windows 10 or 11, or 64-bit Linux
- on Windows, the NDI 6 Runtime (it comes with NDI Tools). The Linux packages carry NDI themselves
- a Google account for the bot. Use one made for the purpose, not your own

On Windows, run the installer, or unzip the zip anywhere. On Linux, use the AppImage or install the .deb. The AppImage needs FUSE: on Ubuntu 24.04 and later that's `sudo apt install libfuse2t64`.

To remove the app use Settings → Apps in Windows, or your package manager on Linux. The app's settings and the bot's sign-in are left in `%APPDATA%\Google Meet ISO` (`~/.config/Google Meet ISO` on Linux).

### Updates

The app looks for updates when it starts and every six hours, but never during a meeting. It downloads them in the background and installs them when you quit. To install one sooner, press Update in the top bar or Update now in Settings → Updates, and the app closes, updates and opens again. On Linux the AppImage updates itself, and a .deb asks for your password. The zip doesn't update itself.

You can turn automatic updates off in Settings → Updates.

## Using it

1. Press **Sign in to Google** and sign in with the bot's account. You only need to do this once.
2. Paste a Meet link and press **Join**. The bot turns its camera and microphone on and joins by itself. If the meeting needs people to be let in, a host has to admit it.
3. Start the **ISO engine** in the top bar, and the outputs go live as NDI sources called `GMEET 1`, `GMEET 2` and so on.
4. In your vision mixer or streaming software, add the `GMEET` sources.

The bot keeps every person visible in the meeting (a tiled layout), so there's video for everyone. It can post a notice in the chat when it joins.

### Outputs

Each output is a card with a live preview, its NDI name, and what it shows:

| Shows | What it does |
|---|---|
| Auto | The next person not already on another output |
| A participant | That person, found again by name if they leave and come back |
| Active speaker | Whoever is talking |
| Screen share | The shared screen |

Each output can stay at the size and rate the person sends, or be scaled to a fixed 720p, 1080p or 2160p at 25 to 59.94 frames a second. When there's no picture it shows black, the last frame, nothing (transparent), an image or a test card. Its sound is that person alone, the whole meeting, or nothing.

The settings button on a card has the rest: falling back to the active speaker, a lower-third name tag, brightness, contrast, colour, zoom and pan, mirroring, audio gain and delay, and showing the output full screen on a monitor. Outputs can be recorded to MP4, one at a time or all together; recordings go to `Videos/Google Meet ISO`. A red border marks an output on air, and green one on preview, when your mixer tells it.

### Participants

![The Participants tab: the mission team, with the outputs each one is on](docs/images/participants.png)

The Participants tab lists everyone in the meeting, whether their camera and microphone are on, whether they're talking, presenting or have a hand up, and which outputs show them. Tick a box to send someone to that output. If the bot is a host, it can mute people from here.

### Meeting and return feed

The Meeting tab has the meeting's chat, the waiting room (with Admit all), who's speaking and presenting, and options such as letting everyone in by themselves.

Along the bottom is the **return feed**: what the bot shows and says to the meeting. Its camera can be any NDI source or a webcam, so the meeting can see your programme output, and its microphone any input on this computer.

### Show files

Save the outputs and their settings as a show, from the Show menu, and open it again for the next event. Shows can be merged, to bring outputs from one into another.

## Remote control and Companion

Google Meet ISO takes ZoomOSC-style OSC commands (port 9099, replies on 9098), so a Stream Deck or show controller set up for ZoomISO works with few changes. There's also an HTTP and WebSocket API (port 8787). Only this computer can use it until you turn on Allow other devices in Settings → Remote control; there's no password, so use it on a network you trust.

Everything is listed in [docs/remote-control.md](docs/remote-control.md).

## Limits

- Google Meet has no API for this, so the app runs Meet's own web page. When Google changes that page, the app may need an update to keep up.
- Meet sends the sound of the three loudest people only. Each person's own sound (ISO audio) comes from that, so a quiet person may be silent on their output.
- Muting others and admitting people only work if the bot is a host or co-host.
- Changes to the NDI network settings (discovery server, network adapters) take effect after restarting the app.

## Development

Building from source, how it works, testing without a meeting and cutting a release are in [docs/development.md](docs/development.md).

NDI® is a registered trademark of Vizrt NDI AB. Google Meet is a trademark of Google LLC. This app isn't made or endorsed by either.
