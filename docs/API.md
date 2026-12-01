# Local API and command line

Two ways to drive the earbuds without the interface: the **command line** (`nothing-ear`) and the **local HTTP API**. Both go through the same controller: every write is **read back for verification**, and the application's read-only / safe mode apply.

> Only one control application can hold the earbuds at a time. The command line opens its own connection: close the interface before using it. The local API, on the other hand, lives **inside** the application and reuses its connection.

## Command line

```
nothing-ear [--mac AA:BB:CC:DD:EE:FF] [--channel 15] [--sim] [--json] [--read-only] [--safe] <command>
```

Without `--mac`, the last device used by the application is taken. `--sim` uses simulated earbuds.

| Command | Effect |
|---|---|
| `status` | full state (noise, battery, in-ear detection, low latency, equalizer, firmware) |
| `battery`, `firmware`, `gestures` | reads |
| `anc [mode]` | reads or sets noise control: `high`, `mid`, `low`, `adaptive`, `off`, `transparency` |
| `eq [preset]` | reads or sets: `balanced`, `voice`, `treble`, `bass`, `custom` |
| `eq custom BASS MID TREBLE` | custom curve, in dB (±6) |
| `latency [on\|off]`, `in-ear [on\|off]` | reads or sets low latency / in-ear detection |

Exit codes: **0** success · **1** failure (unreachable, no answer, value read back differs) · **2** incorrect usage · **3** write refused (read-only or safe mode).

```
nothing-ear anc off
nothing-ear --json battery
nothing-ear eq custom 2 -1 1
```

## Local HTTP API

Disabled by default. Enable it in **Advanced → Local API**: the software creates a **secret token** ("Copy the token", "New token" to replace it) and listens on `127.0.0.1:8765` (port configurable).

### Security

- listens **only on 127.0.0.1**, never on the network;
- every request requires `Authorization: Bearer <token>` (constant-time comparison);
- the `Host` header must be `127.0.0.1:<port>` or `localhost:<port>` (protects against "DNS rebinding");
- **no CORS headers**: a web page cannot call the API from the browser;
- writes go through **POST** (never GET); body limited to 4 KB;
- the token is stored in `%APPDATA%/NothingEarPC/settings.json`: do not share it.

### Routes

Reads (GET): `/v1/status`, `/v1/battery`, `/v1/anc`, `/v1/eq`, `/v1/latency`, `/v1/in-ear`, `/v1/gestures`, `/v1/volume`.

Writes (POST, JSON body):

| Route | Body | Response |
|---|---|---|
| `/v1/anc` | `{"mode": "off"}` | `{"mode": "off"}` |
| `/v1/eq` | `{"preset": "bass"}` or `{"custom": [bass, mid, treble]}` | preset / curve read back |
| `/v1/latency`, `/v1/in-ear` | `{"enabled": true}` | `{"enabled": true}` |
| `/v1/volume` | `{"percent": 40}` or `{"step": 5}` or `{"mute": true}` | `{"percent": 40, "mute": false}` |

HTTP codes: 200 success · 400 invalid request · 401 missing or invalid token · 403 host not allowed · 404 unknown route · 405 method not allowed · 409 write refused (read-only / safe mode) · 413 body too large · 503 earbuds not connected or not answering.

### Examples

PowerShell:

```powershell
$h = @{ Authorization = "Bearer YOUR_TOKEN" }
Invoke-RestMethod http://127.0.0.1:8765/v1/status -Headers $h
Invoke-RestMethod http://127.0.0.1:8765/v1/anc -Method Post -Headers $h -ContentType application/json -Body '{"mode":"transparency"}'
```

curl:

```
curl -H "Authorization: Bearer YOUR_TOKEN" http://127.0.0.1:8765/v1/battery
curl -X POST -H "Authorization: Bearer YOUR_TOKEN" -d "{\"mode\":\"off\"}" http://127.0.0.1:8765/v1/anc
```

AutoHotkey v2:

```autohotkey
req := ComObject("WinHttp.WinHttpRequest.5.1")
req.Open("POST", "http://127.0.0.1:8765/v1/anc", false)
req.SetRequestHeader("Authorization", "Bearer YOUR_TOKEN")
req.Send('{"mode":"off"}')
MsgBox req.ResponseText
```

Stream Deck: an "HTTP request" action (third-party plugin) as POST to one of the routes above, with the `Authorization` header.
