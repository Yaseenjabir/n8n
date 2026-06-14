# n8n Automation Learning — Yaseen Jabir

Personal learning project: n8n automation crash course, self-hosted via Docker.

---

## Setup

- **n8n version:** 2.25.7 (Self Hosted)
- **Running via:** Docker on Windows 11
- **Access:** http://localhost:5678

### Start n8n
```powershell
docker start n8n
```

### Stop n8n
```powershell
docker stop n8n
```

---

## What I learned

### Core mental model
Every n8n workflow follows the same pattern:
```
Trigger → Node(s) → Action
```
- **Trigger** — what starts the workflow (webhook, schedule, manual click)
- **Node** — a step that processes data (not a machine — an action block)
- **Action** — the final output (send message, create ticket, write to sheet)
- **Connection** — the line between nodes; data flows along it as JSON

### Key concepts

| Concept | What it means |
|---|---|
| Nodes | Steps in a workflow — app nodes (Slack, Jira) or utility nodes (Set, IF, Code) |
| Expressions `{{ }}` | Pull data from previous nodes using `$json.field` syntax |
| `$json` | The JSON output of the previous node |
| `$now` | Current timestamp (uses Luxon formatting) |
| Credentials | API keys / OAuth tokens stored once, reused across workflows |
| Webhook trigger | Any external system can POST to n8n and start a workflow |
| Split Out node | Splits an array into individual items — next node runs once per item |
| Test vs Production | `webhook-test/` URL = fires once; `webhook/` URL = runs always (needs activation) |

### Expressions cheat sheet
```
{{ $json.body.text }}                        → field from previous node
{{ $json.body.text.toUpperCase() }}          → string method
{{ $now.toFormat('cccc, d MMMM yyyy') }}     → formatted date (Saturday, 14 June 2026)
{{ $node["NodeName"].json.field }}           → data from a specific named node
```

---

## Workflows built

### Workflow 1 — Terminal → Teams messenger (`My workflow.json`)
Type a message in the terminal, it appears in Microsoft Teams.

```
[Webhook] ──► [HTTP Request → Teams]
```

- Webhook receives `{ "text": "your message" }`
- HTTP Request POSTs to Teams via Webhook Bot
- Message includes formatted date: `Saturday, 14 June 2026 — your message`

### Workflow 2 — Users array → Teams (`My workflow 2.json`)
Hit `/users` endpoint, n8n splits the array and sends one Teams message per user.

```
[Webhook] ──► [Split Out] ──► [HTTP Request → Teams]
```

- Webhook receives `{ "users": [...] }`
- Split Out splits array into individual user items
- HTTP Request sends one message per user: `👤 Name | Role | Status`

---

## Node server (`send-to-teams.js`)

A local Node.js script with two functions:

1. **Terminal prompt** — type a message, it POSTs to Workflow 1 webhook
2. **HTTP server on port 3000** — `GET /users` sends dummy users array to Workflow 2

### Run it
```powershell
node send-to-teams.js
```

### Endpoints
| Endpoint | What it does |
|---|---|
| Terminal input | Sends typed message to Teams |
| `GET localhost:3000/users` | Sends 4 dummy users to n8n, Teams gets one message per user |

---

## Modules completed

- [x] Module 1 — What is n8n and how does it think?
- [x] Module 2 — Your first real workflow (schedule + Teams message)
- [x] Module 3 — Nodes: the building blocks
- [x] Module 4 — Data and expressions
- [ ] Module 5 — Logic and branching (IF, Switch, Merge)
- [ ] Module 6 — Error handling and reliability
- [ ] Module 7 — Real-world workflows for IOTA

---

## Lessons learned the hard way

- Telegram is blocked on the IOTA corporate network — use Teams or HTTP Request instead
- Docker container has no internet for Telegram IPs, but general HTTPS works
- `webhook-test/` URL only fires once; activate the workflow to use `webhook/` permanently
- Expressions in Edit Fields need the `{}` toggle ON — otherwise `{{ }}` is treated as plain text
- The Incoming Webhook connector in Teams is deprecated — use Webhook Bot or Workflows app instead
- `$json.body.text` not `$json.text` — n8n wraps webhook POST body under `.body`
