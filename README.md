# GUI de EVA

Interfaz de chat para los módulos Capacitación SGC, Consulta ISO 9001:2015, Simulador de Auditorías y Glosario SGC. La GUI conserva su diseño existente. Está construida con Vite y TypeScript; el código de la aplicación se encuentra en `src/`.

## Integración vigente

La GUI envía solicitudes JSON directamente al webhook de n8n definido en `VITE_EVA_WEBHOOK_URL`. n8n usa Neon para conversaciones e índice documental, Groq para generar respuestas y Backblaze B2 para conservar los PDF originales. El módulo visible `gestion` se envía como `glosario`. Consulte [INTEGRACION_N8N.md](INTEGRACION_N8N.md) para el contrato y [../OPERACION_DOCUMENTAL.md](../OPERACION_DOCUMENTAL.md) para la carga manual de documentos.

El dominio estable de la GUI publicada es <https://chat-eva-seven.vercel.app/>. El flujo de n8n ya publicó las mejoras de búsqueda, Capacitación y manejo de fallos de Groq en la versión `f199a695-2314-4f23-9e43-05a3122f8962`. Los cambios locales que muestran fuentes, presentan el error del modelo y reducen el catálogo del Simulador siguen sin desplegarse; no debe atribuirse a la GUI publicada ese comportamiento hasta hacer un nuevo despliegue y probarlo.

## Desarrollo local

Requiere Node.js y npm. Desde `chat-eva/`:

```powershell
Copy-Item .env.example .env
npm install
npm run dev
```

`.env.example` contiene la URL del webhook de producción. Para probar sin escribir conversaciones en producción, sustituya esa URL en su `.env` local por un destino de prueba controlado. Las variables `VITE_` quedan visibles en el navegador: **no coloque en ellas claves de Groq, Neon ni Backblaze**.

Comprobaciones locales:

```powershell
npx tsc --noEmit
npm run build
```

`npm run build` genera `dist/`. El proyecto no declara un script `lint`.

## Estado y documentación

- [../AGENTS.md](../AGENTS.md): decisiones vigentes, estados publicados y borradores.
- [../OPERACION_DOCUMENTAL.md](../OPERACION_DOCUMENTAL.md): ubicación del bucket, rutas leídas y pasos para cargar e indexar un PDF.
- [../PRUEBAS_GUI_2026-12-22.md](../PRUEBAS_GUI_2026-12-22.md): resultados históricos de la GUI publicada en esa fecha; sus hallazgos no describen los borradores posteriores.
- [../VALIDACION_BORRADOR_2026-12-28.md](../VALIDACION_BORRADOR_2026-12-28.md): pruebas reales del borrador n8n y verificación visual de fuentes en la GUI local.
- [INTEGRACION_N8N.md](INTEGRACION_N8N.md): formato de solicitud y respuesta.

Los dos archivos `.docx` de la raíz son manuales de referencia de la arquitectura anterior. Se conservan como fuentes históricas y pueden diferir de la instalación actual.
