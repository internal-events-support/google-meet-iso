# Remote control

Google Meet ISO can be run from OSC (ZoomOSC-style) and from an HTTP and WebSocket API. Both call the same commands as the app's own buttons. Which ZoomISO v3 OSC commands are supported is in [osc.md](osc.md).

## OSC

Over UDP. The app listens on port 9099 and replies to the sender on 9098. Addresses start with `/gmeet/` or, as in
ZoomOSC, `/zoom/`:

| address | args |
|---|---|
| `startISOEngine` / `standbyISOEngine` / `stopISOEngine` | |
| `setOutputCount` · `addOutput` · `deleteOutput` | n · [name] · out |
| `enableOutput` / `disableOutput` | out |
| `setOutputMode` | out, `participant`/`activeSpeaker`/`screenshare`/`auto` |
| `setOutputName` · `setOutputAudio` · `setOutputLossMode` | out, value |
| `setVideoLossMode` | mode (all outputs) |
| `setOutputSelection` · `userName/outputISO` · `galIndex/outputISO` | out, name / name, out / index, out |
| `joinMeeting` · `leaveMeeting` · `chat` · `admitAll` · `admit` · `userName/mute` · `applyLayout` | |
| `startRecording` / `stopRecording` | [out] |
| `saveShow` / `loadShow` | path |
| `getEngineState` · `getOutputRouting` · `getParticipants` · `getAudioLevels` · `getActiveSpeaker` · `ping` | → `/gmeetosc/…` replies |

`out` is a 1-based index, an output id, or an output name.

## HTTP and WebSocket

On port 8787: `GET /api/state`, `/api/outputs` and `/api/participants`, and `POST /api/command` with a command as
JSON, for example
`{"cmd":"route","output":1,"participant":"Jupiter Probe"}`, `{"cmd":"engine","state":"standby"}`.
`ws://127.0.0.1:8787/ws` pushes state every 500 ms and accepts the same command JSON. The
full command list is `Command` in `src/shared/types.ts`.

Only this computer can connect until you turn on Allow other devices in Settings → Remote control. There's no password, so use it on a network you trust.
