# Integración EVA con n8n

La GUI usa un único webhook. Copia `.env.example` a `.env` y ajusta `VITE_EVA_WEBHOOK_URL` para el entorno que vayas a usar. Vite incorpora esta URL pública en el navegador; no pongas credenciales en variables `VITE_`.

El cliente envía `message`, `sessionId`, `module`, `macroproceso`, `proceso`, `subproceso` e `isProcessSelection`. El módulo visible `gestion` se envía como `glosario`. En éxito, n8n responde con `respuesta`, `sessionId`, `module`, `sources` y `status`. La GUI publicada hasta el 2026-12-23 mostraba solo `respuesta`; el cambio local del 2026-12-28 conserva las fuentes con título y página y las presenta como páginas recuperadas. No abre los PDF privados de B2.

El flujo funcional de n8n está publicado en `/webhook/eva-chat`. Verifica CORS desde el origen real de la GUI antes de desplegar este cambio local.

La rama de chat consulta el índice `eva.document_pages` de Neon, no descarga el PDF de B2 por cada pregunta. La rama manual de ingesta descarga e indexa los PDF previamente subidos a B2. Los pasos de operación y las limitaciones de reemplazo están en [OPERACION_DOCUMENTAL.md](../OPERACION_DOCUMENTAL.md).

La versión n8n `f199a695-2314-4f23-9e43-05a3122f8962` publicó las mejoras de búsqueda, etapas de Capacitación y recuperación ante fallos de Groq. El agente reintenta hasta tres veces con una pausa de un segundo. Si falla, retira el mensaje de usuario creado por esa solicitud, no confirma la etapa de Capacitación y devuelve HTTP 503 con `{ "error": { "code": "model_unavailable", "message": "..." } }`. El cliente local muestra ese mensaje seguro; este cambio de GUI sigue pendiente de subida y despliegue. Otros errores de integración todavía no tienen un formato uniforme.

En el borrador validado, las páginas recuperadas reciben identificadores internos y el flujo convierte las citas del modelo a título y página usando los metadatos de Neon. La prueba de la GUI local que mostró y conservó `sources` está registrada en [VALIDACION_BORRADOR_2026-12-28.md](../VALIDACION_BORRADOR_2026-12-28.md).
