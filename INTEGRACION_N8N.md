# Integración EVA con n8n

La GUI usa un único webhook. Copia `.env.example` a `.env` y ajusta `VITE_EVA_WEBHOOK_URL` para el entorno que vayas a usar. Vite incorpora esta URL pública en el navegador; no pongas credenciales en variables `VITE_`.

El cliente envía `message`, `sessionId`, `module`, `macroproceso`, `proceso`, `subproceso` e `isProcessSelection`. El módulo visible `gestion` se envía como `glosario`. La respuesta muestra el campo `respuesta`.

El flujo funcional de n8n está publicado en `/webhook/eva-chat`. Verifica CORS desde el origen real de la GUI antes de desplegar este cambio local.
