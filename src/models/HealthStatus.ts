export const HEALTH_STATUS_HEALTHY = 'healthy' as const;
export const HEALTH_STATUS_DEGRADED = 'degraded' as const;
export const HEALTH_STATUS_UNHEALTHY = 'unhealthy' as const;

export type HealthStatusType = typeof HEALTH_STATUS_HEALTHY | typeof HEALTH_STATUS_DEGRADED | typeof HEALTH_STATUS_UNHEALTHY;

export interface HealthStatus {
  healthy: boolean;
  status: HealthStatusType;
  message: string;
  timestamp: number;
  responseTime: number;
  details: Record<string, unknown> | null;
}

export function createHealthStatus(data: Partial<HealthStatus> = {}): HealthStatus {
  return {
    healthy: data.healthy ?? false,
    status: data.status || HEALTH_STATUS_UNHEALTHY,
    message: data.message || 'Unknown status',
    timestamp: data.timestamp || Date.now(),
    responseTime: data.responseTime || 0,
    details: data.details || null,
  };
}

export function createHealthyStatus(message = 'All systems operational', details: Record<string, unknown> | null = null): HealthStatus {
  return createHealthStatus({
    healthy: true,
    status: HEALTH_STATUS_HEALTHY,
    message,
    details,
  });
}

export function createDegradedStatus(message = 'Some services experiencing issues', details: Record<string, unknown> | null = null): HealthStatus {
  return createHealthStatus({
    healthy: false,
    status: HEALTH_STATUS_DEGRADED,
    message,
    details,
  });
}
