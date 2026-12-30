# Bloom

Run Bloom.cmd with Node.js 24 on Windows. Open http://127.0.0.1:3100/. No package installation is needed. Keep the console open while using Bloom.

Guests save projects in browser storage. Accounts use bloom.db in the project directory. Guest projects stay separate. Back up the database before moving the app.

## Optional AI

Create a private .env next to server.mjs with OPENAI_API_KEY set to your API key. Optionally set OPENAI_MODEL. Restart Bloom and sign in. AI requests send your prompt and existing page source to OpenAI and may incur API charges. Keep .env and bloom.db out of shared files.

Without a key the builder selects a starter page using keywords. Edit with title:, subtitle:, color:, dark mode or the Code tab. Dashboard data is illustrative. Exported HTML runs outside the preview sandbox, so review generated code before opening or publishing it.

## Scope

This local prototype builds single HTML pages. Before a public launch, add production hosting, HTTPS, user verification and recovery, abuse and spending limits, backups, and billing if needed.
