# Development

## Building

- Windows 10/11 x64 or Linux x64, and Node 22
- To build the NDI addon: on Windows, Visual Studio 2022 Build Tools (C++) and the NDI 6 SDK headers (set `NDI_SDK_DIR`);
  on Linux, a C++ compiler and `bash node_modules/@neriftafu/app-core/native/ndi/fetch-sdk-linux.sh . /tmp/ndi-sdk`, which fetches the NDI 6 SDK for Linux (then set `NDI_SDK_DIR=/tmp/ndi-sdk`)
- To run on Windows, the NDI 6 Runtime. The Linux packages carry the NDI library themselves

The design system, UI kit and platform layer come from
[@neriftafu/app-core](https://github.com/internal-events-support/neriftafu-app-core), shared with the other neriftafu
apps, as is the NDI addon. `src/control/kit.ts` adds this app's ZoomISO icons to the shared kit.

### Running from source

```bash
npm install
npm run build        # native addon + the app (esbuild)
npm start
```

1. Click **Sign in to Google** (only shown when signed out) and sign in with the bot account.
2. Paste a Meet link and click **Join**. Camera/mic prompts and "Join now" are handled
   automatically. If the meeting needs admitting, a host must let the bot in.
3. Pick the bot's **Camera source** and **Microphone** on the right.
4. Pull the `GMEET …` outputs into vMix / OBS / TriCaster.

Recordings go to `Videos/Google Meet ISO/<output>_<date-time>.mp4` (fragmented MP4, readable
while recording). They run at the source's real frame rate (variable).

To try the space demo used for the README's screenshots, run the mock meeting with `GMEET_ISO_MOCK_QUERY=demo=space npm run mock`.

## How it works

```
Control UI ─ IPC ─ main process ─┬─ OSC server (udp 9099)        ┐ all three call the
                                 ├─ HTTP + WebSocket API (8787)  ┘ same command dispatcher
                                 ├─ show files, NDI config, display-output windows
                                 └─ hidden Meet client (offscreen BrowserWindow)
                                     ├─ main world: media shim + RTC observer (inject.ts)
                                     ├─ preload (Node + native NDI addon)
                                     │   dom.ts      tiles, names, join flow, layout, chat, admit, mute
                                     │   sources.ts  one SourceTap per tile: hands its track to the engine
                                     │   outputs.ts  output slots: routing, NDI sender (zero-copy hand-off,
                                     │               cadence clock), embedded audio, recorder, state
                                     │   audio.ts    remote audio tracks → 48 kHz mix + per-track ISO
                                     │   speaker.ts  CSRC levels → active speaker, CSRC→participant
                                     │   recorder.ts WebCodecs H.264/AAC → fragmented MP4
                                     │   camsource.ts NDI/webcam → the bot's virtual camera
                                     └─ render worker (engine-worker.ts; in-page fallback)
                                         engine.ts   latest frame per participant, one renderer per output,
                                                     preview JPEGs
                                         render.ts   passthrough or composed render (scale/effects/
                                                     name tag/loss) → packed buffer for NDI
                                         gpucompositor.ts / compositor.ts  one shared WebGPU device
                                                     (async readback), else one shared WebGL2 context
```

- **No official API.** The Meet Media API is closed to new signups, caps video at 3
  streams, and shuts down on 2027‑01‑15. So the app runs the real Meet web client, signed
  in with a dedicated Google account.
- **Offscreen rendering.** Frames are read straight from each tile's MediaStreamTrack, so
  capture doesn't depend on the paint rate. The hidden viewport is 2560×1440 by default:
  Meet sizes each stream to its tile, and a 1080p viewport drops the video to 640×360 with
  three tiles.
- **Tiled layout.** On join the bot sets More options → Adjust view → Tiled with the max
  tile count, so Meet renders (and sends video for) everyone.
- **Render worker.** Participant tracks are read in a worker (MediaStreamTrackProcessor on a
  cloned track, readable transferred), and all compositing, GPU readback and preview encoding
  happens there, so Meet's own main-thread work can't stall output frames. Finished frames
  come back to the page as transferred buffers and go to the native sender without a copy
  (`sendVideoOwned`); the sender hands them back once sent.
- **One GPU compositor.** Every output shares one WebGPU device (WGSL effects, UYVY packing in a
  compute pass, `mapAsync` readback that never blocks the thread). Without WebGPU, one shared
  WebGL2 context is used, so outputs never run into Chromium's ~16-context limit.
- **Previews only when shown.** The UI reports which preview images are visible; nothing else
  is encoded. Output previews are made from the NDI readback already on the CPU.
- **Fixed-format outputs** render on a drift-corrected clock. When nothing changed (the source
  is slower than the output rate, or the loss content is static), the last frame is re-sent
  without another GPU readback. Measured at a receiver: a steady 30.0 fps from 20–28 fps
  sources.
- **Audio.** Meet's web client receives 3 virtual audio streams carrying the loudest
  speakers. The mix is their sum. The bot's own mic is never included, because Meet doesn't
  send you your own audio. **ISO audio** follows the RTP contributing source (CSRC) of each
  stream. CSRC→participant is learned by correlating who's talking with tile
  speaking-indicator animations, and is trivial when there's one remote participant.
  Unattributed ISO outputs carry silence.

## Testing without a meeting

```bash
npm run mock          # fake Meet DOM (static/mock-meet.html) in the hidden window
npm run verify:ndi    # discovers GMEET sources and receives one frame from each
node scripts/test-sender.js           # native sender/receiver: zero-copy, cadence, UYVY receive
node scripts/grab-ndi.js BENCH        # save one frame of each matching NDI source as a BMP
bash scripts/check-fallbacks.sh       # every engine path (worker/page × WebGPU/WebGL2) → frames to eyeball
```

Switches for testing the fallbacks: `GMEET_ISO_RENDER_WORKER=0` (render in the page),
`GMEET_ISO_WEBGPU=0` (WebGL2 compositor).

### Performance benchmark

`npm run bench` runs the app against the mock meeting (real WebRTC-decoded video) in fixed
scenarios and reports CPU cores, GPU engine load, Meet main-thread lag, delivered unique fps,
per-frame cost and lost GPU contexts. Each run uses a throwaway profile under `tmp/bench`, so
your settings and sign-in are untouched, and NDI sources are named `BENCH …`.

```bash
npm run bench -- --only=canvas6,jank --runs=2 --label=mine
npm run bench -- --ab=../other-checkout --runs=3    # interleaved A/B against another build
npm run bench -- --only=canvas10 --profile=25       # + top main-thread functions (CPU profile)
npm run bench -- --serve=display                    # run a scenario live for inspection
```

Scenarios: `canvas6` (6 × 1080p outputs with effects), `canvas10`, `jank` (Meet's main thread
40% busy), `passthrough`, `display` (two display windows), `autocrop` (face tracking on).

## Dev / automation commands

With the app running, launch a second instance with `--cmd=`. Output goes to `%APPDATA%/Google Meet ISO/`:

| command | effect |
|---|---|
| `--cmd=join:<url>` / `--cmd=leave` / `--cmd=quit` | join / leave / quit (leaves the call cleanly) |
| `--cmd=do:<command json>` | run any command → `cmd-result.txt` |
| `--cmd=snap` / `--cmd=snap-ui` | screenshot of the hidden Meet page / control UI |
| `--cmd=dump` | Meet DOM diagnostics → `meet-dom-*.txt` |
| `--cmd=eval:<js>` / `--cmd=eval-ui:<js>` | run JS in the Meet page / control UI → `eval-result.txt` |
| `--cmd=set:<json>` | patch settings |

The app also writes `state.json` (live state) and `devices.json` there.

## Known limits (details)

- Meet DOM heuristics live in `src/meet/dom.ts`, validated on live Meet (Nov 2026). Google
  UI changes can break them.
- ISO audio attribution and the active speaker need someone to actually talk. They're
  implemented, but not yet confirmed in a call with unmuted speakers. Only the 3 loudest
  speakers are ever available, a Meet web-client limit.
- Host tools (mute others, admit) only work if the bot account is a host / co-host.
- NDI network changes (discovery server / NICs) apply after restarting the app.
- Output auto-crop (face tracking) needs Chromium's Shape Detection API, which this Electron
  only exposes behind its experimental web features: start with `GMEET_ISO_EXPERIMENTAL_WEB=1`.

## Releasing

```bash
npm version <patch|minor|major> && git push --follow-tags
```

The Release workflow builds the Windows installer and zip and the Linux AppImage and .deb, and publishes them with
`latest.yml` and `latest-linux.yml`, where installed copies look for updates.
