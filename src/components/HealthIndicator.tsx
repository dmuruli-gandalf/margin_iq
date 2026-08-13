import { CONFIG } from '../config';
import { useHealthViewModel } from '../viewmodels/HealthViewModel';

export default function HealthIndicator() {
  const { health, isChecking, checkHealth } = useHealthViewModel();

  const getStatusColor = () => {
    if (isChecking) return '#64748B';
    if (!health.healthy) return '#DC2626';
    return '#16A34A';
  };

  const getStatusIcon = () => {
    if (isChecking) return 'sync';
    if (!health.healthy) return 'error';
    return 'check_circle';
  };

  const getStatusText = () => {
    if (isChecking) return 'Checking...';
    return health.message;
  };

  if (CONFIG.MOCK_MODE) {
    return (
      <div className="health-indicator health-indicator--mock" title="Mock mode — no backend">
        <span className="material-icons" style={{ fontSize: '14px', color: '#D97706' }}>code</span>
        <span>Mock</span>
      </div>
    );
  }

  return (
    <button
      className="health-indicator"
      onClick={checkHealth}
      title={getStatusText()}
      disabled={isChecking}
      style={{ cursor: 'pointer' }}
    >
      <span
        className={`material-icons ${isChecking ? 'spin' : ''}`}
        style={{ fontSize: '14px', color: getStatusColor() }}
      >
        {getStatusIcon()}
      </span>
      <span style={{ color: getStatusColor(), fontSize: '12px' }}>
        {isChecking ? '...' : health.healthy ? 'Online' : 'Offline'}
      </span>
    </button>
  );
}
