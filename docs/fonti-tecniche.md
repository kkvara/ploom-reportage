# Fonti tecniche verificate

Consultate durante lo sviluppo il 2 dicembre 2026. Condizioni e compatibilità devono essere ricontrollate prima di aggiornare gli adapter.

- [Vite: requisiti e avvio](https://vite.dev/guide/).
- [Gemini: generateContent](https://aistudio.google.com/api-reference/generate-content).
- [Gemini: elenco dei modelli](https://aistudio.google.com/api-reference/models).
- [Groq: API reference e compatibilità](https://console.groq.com/docs/api-reference).
- [OpenAI: Chat Completions](https://developers.openai.com/api/reference/resources/chat/subresources/completions/methods/create).
- [Anthropic: panoramica API](https://platform.claude.com/docs/en/api/overview).
- [Anthropic: versionamento](https://platform.claude.com/docs/en/api/versioning).
- [Cloudflare: rate limiting Workers](https://developers.cloudflare.com/workers/runtime-apis/bindings/rate-limit/).

Le API sono implementate senza fissare modelli presunti gratuiti. La verifica recupera gli identificativi dal provider; il modello scelto deve supportare l'endpoint utilizzato. L'adapter Anthropic usa la versione esplicita 2023-06-01; aggiornamenti futuri della versione vanno accompagnati da test del contratto. Nessun esito reale sugli account dell'utente è stato simulato o dichiarato verificato.

- GitHub Pages, workflow: https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages
- Airtable, precompilazione: https://support.airtable.com/articles/8283289565-prefilling-a-form-via-encoded-url
- Loghi provider: https://github.com/lobehub/lobe-icons (MIT); Airtable: https://simpleicons.org/ (CC0). I marchi restano dei rispettivi titolari. Il logo Ploom è stato fornito dall’utente.
