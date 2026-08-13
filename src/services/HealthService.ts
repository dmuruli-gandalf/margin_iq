import { CONFIG } from '../config';
import { createHealthyStatus, createDegradedStatus, createHealthStatus, type HealthStatus, type HealthStatusType } from '../models/HealthStatus';

class HealthService {
  private baseUrl: string;

  constructor() {
    this.baseUrl = CONFIG.API_BASE_URL || window.location.origin;
  }

  async checkHealth(): Promise<HealthStatus> {
    const startTime = performance.now();

    if (CONFIG.MOCK_MODE) {
      return createHealthyStatus('Mock mode — running locally', {
        mode: 'mock',
        version: '0.1.0',
      });
    }

    try {
      const response = await fetch(`${this.baseUrl}/health`, {
        method: 'GET',
        headers: { 'Accept': 'application/json' },
        signal: AbortSignal.timeout(5000),
      });

      const responseTime = Math.round(performance.now() - startTime);

      if (!response.ok) {
        return createDegradedStatus(
          `Backend returned ${response.status}`,
          { statusCode: response.status, responseTime }
        );
      }

      const data = await response.json() as { healthy?: boolean; status?: string; message?: string };
      return createHealthStatus({
        healthy: data.healthy ?? data.status === 'healthy',
        status: (data.status as HealthStatusType) || 'healthy',
        message: data.message || 'Backend is healthy',
        timestamp: Date.now(),
        responseTime,
        details: data,
      });
    } catch (error) {
      const responseTime = Math.round(performance.now() - startTime);

      if (error instanceof Error && error.name === 'TimeoutError') {
        return createDegradedStatus(
          'Backend health check timed out',
          { error: 'timeout', responseTime }
        );
      }

      return createDegradedStatus(
        'Cannot reach backend',
        { error: error instanceof Error ? error.message : String(error), responseTime }
      );
    }
  }

  async isOnline(): Promise<boolean> {
    if (CONFIG.MOCK_MODE) return true;
    try {
      await fetch(`${this.baseUrl}/health`, {
        method: 'HEAD',
        signal: AbortSignal.timeout(3000),
      });
      return true;
    } catch {
      return false;
    }
  }
}

export const healthService = new HealthService();
