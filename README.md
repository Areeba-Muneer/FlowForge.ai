# FlowForge AI — AI Workflow Automation Platform

FlowForge AI is an MVP for building workflows to classify customer inquiries, extract information, summarize requests, draft email responses, route requests, review approvals, and create internal follow-up tasks.

## Quick start (Windows + VS Code)

1. Extract the ZIP archive.
2. Install Node.js 22 or newer (npm is bundled with Node.js).
3. Open the extracted `FlowForge_AI` directory in VS Code.
4. Open **Terminal > New Terminal** and verify that Node.js is installed:

   ```powershell
   node --version
   npm --version
   ```

5. Start the frontend and backend together:

   ```powershell
   npm start
   ```

6. Open **http://127.0.0.1:3000** in your browser. Keep the terminal running; stop the application with Ctrl+C. No npm packages, database, or AI key are needed for demo mode.

## Test an example

1. Open Workflows and select Customer inquiry assistant.
2. Click Run. Use the sample request or supply your own non-sensitive message.
3. Inspect classification and email draft outputs.
4. When the run pauses, approve or reject the workflow.
5. After approval, open Task inbox to review the generated internal action. Review run details in Executions.

## Enable Gemini AI (optional)

Demo mode uses transparent deterministic rules, not an LLM. To enable real generative AI, obtain a Gemini API key from Google AI Studio, then copy the example configuration in PowerShell:

```powershell
Copy-Item .env.example .env
```

Open the new `.env` file in VS Code and fill in both `GEMINI_API_KEY` and `GEMINI_MODEL` with your key and the identifier of a Gemini model available to your account (without the `models/` prefix). Do not commit this file to Git, paste your secret into frontend code, or send it to other users. Restart the server.

Settings shows whether both values are configured. Model calls are only verified when a live workflow executes. A failed live call is recorded in the output; it does not silently replace itself with a demo answer.

Live processing sends the input and previous workflow outputs to Gemini. Do not include sensitive or personal information unless you have appropriate authorization. Provider quotas or charges may apply.

## Project structure

```text
FlowForge_AI/
├── .env.example          # Optional Gemini setup
├── .gitignore
├── package.json          # Build, run, test commands
├── README.md
├── scripts/
│   ├── build.mjs         # Bundles assets and engine into one Worker module
│   ├── start.mjs         # Local Node.js HTTP adapter
│   └── test.mjs          # Six automated backend tests
└── src/
    ├── index.html        # Application HTML shell
    ├── style.css         # Responsive interface
    ├── app.js            # Frontend builder, dashboard, state management
    ├── engine.js         # Workflow execution and Gemini integration
    └── server.js         # HTTP API and static assets
```

`npm start` produces the generated `dist/server/index.js` build artifact. Do not edit it manually; modify the files in `src/` and rebuild.

## Architecture and technical stack

- Frontend: HTML5, CSS3, vanilla JavaScript.
- Backend: JavaScript ES modules with the Node.js HTTP runtime locally; fetch-compatible Worker entry point for Cloudflare.
- AI: Google Gemini REST API, plus keyword and template-based demo mode.
- Client storage: browser localStorage for definitions, execution records and task inbox. JSON exports are available.
- APIs: GET `/api/status` checks the engine configuration; POST `/api/run` executes or continues a workflow.

## Automated tests

```powershell
npm test
```

The test command builds the app, then runs the Node.js built-in test suite. Tests cover classification, approval and continuation, invalid continuation, empty input, configuration checks and the Worker API.

## Troubleshooting

- **node or npm is not recognized:** Install Node.js and restart VS Code.
- **PowerShell says npm.ps1 cannot be loaded:** Use the Command Prompt terminal profile in VS Code, or run `npm.cmd start` and `npm.cmd test`.
- **Address in use:** Set another PORT in `.env`, restart, and use the printed local address.
- **Gemini API error:** Check the API key, exact model identifier, internet connection, and provider quota. Leave the values blank to return to demo mode.
- **Blank browser:** Ensure the local server is running and visit the printed URL, rather than opening index.html directly.

## Scope and limitations

This portable export contains the deployed FlowForge AI frontend and workflow engine, plus a local Node.js adapter. Site-specific deployment identity and secrets are excluded. Workflows currently run manually; no unattended scheduler, actual outbound email service, database, authentication, or external task integration is provided. Email output is a draft. Local approval is an application step, not a production security boundary. Browser data is device-specific and may be cleared by the browser. Use Settings to export records. The local server binds only to the loopback interface and is intended for local development, not public internet hosting.

