// ============================================================
// config/services.ts
// ============================================================

export interface ServiceWebhooks {
  [key: string]: string;
}

export interface ServiceDefinition {
  id: string;
  name: string;
  shortName: string;
  icon: string;
  description: string;
  webhooks: ServiceWebhooks;
  defaultWebhookKey: string;
  enabled: boolean;
  comingSoon?: boolean;
}

// Un único webhook de n8n enruta los cuatro módulos de EVA.
const EVA_WEBHOOK_URL = import.meta.env.VITE_EVA_WEBHOOK_URL ?? '';

export const SERVICES: Record<string, ServiceDefinition> = {
  ava: {
    id: 'ava',
    name: 'EVA - Agente Virtual de Auditoría',
    shortName: 'EVA',
    icon: '🧠',
    description: 'Capacitación SGC, consultas ISO 9001 y simulador de auditorías',
    webhooks: {
      capacitacion: EVA_WEBHOOK_URL,
      consulta:     EVA_WEBHOOK_URL,
      simulador:    EVA_WEBHOOK_URL,
      gestion:      EVA_WEBHOOK_URL,
    },
    defaultWebhookKey: 'capacitacion',
    enabled: true,
  },
};

export const SERVICE_ORDER: string[] = ['ava'];
