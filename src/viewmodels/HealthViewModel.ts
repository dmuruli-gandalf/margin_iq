import { useState, useEffect, useCallback } from 'react';
import { healthService } from '../services/HealthService';
import { createHealthStatus, type HealthStatus } from '../models/HealthStatus';

export interface HealthViewModel {
  health: HealthStatus;
  isChecking: boolean;
  lastChecked: Date | null;
  checkHealth: () => Promise<HealthStatus>;
}

export function useHealthViewModel(): HealthViewModel {
  const [health, setHealth] = useState<HealthStatus>(() => createHealthStatus());
  const [isChecking, setIsChecking] = useState(false);
  const [lastChecked, setLastChecked] = useState<Date | null>(null);

  const checkHealth = useCallback(async () => {
    setIsChecking(true);
    try {
      const status = await healthService.checkHealth();
      setHealth(status);
      setLastChecked(new Date());
      return status;
    } catch (error) {
      const fallback = createHealthStatus({
        healthy: false,
        status: 'unhealthy',
        message: error instanceof Error ? error.message : 'Health check failed',
      });
      setHealth(fallback);
      setLastChecked(new Date());
      return fallback;
    } finally {
      setIsChecking(false);
    }
  }, []);

  useEffect(() => {
    checkHealth();
  }, [checkHealth]);

  return {
    health,
    isChecking,
    lastChecked,
    checkHealth,
  };
}
