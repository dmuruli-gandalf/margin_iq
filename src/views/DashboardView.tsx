import { useAuth } from '../hooks/useAuth';
import HealthIndicator from '../components/HealthIndicator';

export default function DashboardView() {
  const { user, logout } = useAuth();

  return (
    <div className="dashboard-page">
      <header className="md-appbar">
        <div className="md-appbar-left">
          <span className="md-appbar-title">Margin IQ Dashboard</span>
        </div>
        <div className="md-appbar-right">
          <HealthIndicator />
          <button className="md-icon-btn" title="Notifications">
            <span className="material-icons">notifications</span>
          </button>
          <button className="md-icon-btn" title="Account" onClick={logout}>
            <span className="material-icons">logout</span>
          </button>
        </div>
      </header>

      <main className="md-main">
        <div className="welcome-banner">
          <h2>Welcome back, {user?.name || 'User'}</h2>
          <p>Here's your margin intelligence at a glance.</p>
        </div>

        <div className="kpi-grid">
          <div className="kpi-card">
            <div className="kpi-icon"><span className="material-icons">trending_up</span></div>
            <div className="kpi-value">$723.69</div>
            <div className="kpi-label">Gross Margin CLV</div>
          </div>
          <div className="kpi-card">
            <div className="kpi-icon"><span className="material-icons">shopping_cart</span></div>
            <div className="kpi-value">$94.23</div>
            <div className="kpi-label">Net Profit / Order</div>
          </div>
          <div className="kpi-card">
            <div className="kpi-icon"><span className="material-icons">repeat</span></div>
            <div className="kpi-value">2.4</div>
            <div className="kpi-label">Purchase Frequency / Yr</div>
          </div>
          <div className="kpi-card">
            <div className="kpi-icon"><span className="material-icons">schedule</span></div>
            <div className="kpi-value">3.2 yrs</div>
            <div className="kpi-label">Avg Customer Lifespan</div>
          </div>
        </div>

        <div className="dashboard-grid">
          <div className="md-card">
            <div className="md-card-header">
              <span className="md-card-title">RFM Segments</span>
            </div>
            <div className="md-card-body">
              <div className="segment-list">
                {[
                  { name: 'Champions', count: 142, pct: 28 },
                  { name: 'Loyal Customers', count: 89, pct: 18 },
                  { name: 'At-Risk', count: 67, pct: 13 },
                  { name: 'Regulars', count: 124, pct: 25 },
                  { name: 'Discount-Driven', count: 45, pct: 9 },
                  { name: 'One-Time Buyers', count: 33, pct: 7 },
                ].map((s) => (
                  <div key={s.name} className="segment-row">
                    <span className="segment-name">{s.name}</span>
                    <div className="segment-bar-bg">
                      <div className="segment-bar-fill" style={{ width: `${s.pct}%` }} />
                    </div>
                    <span className="segment-count">{s.count}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="md-card">
            <div className="md-card-header">
              <span className="md-card-title">Quick Actions</span>
            </div>
            <div className="md-card-body">
              <div className="quick-actions">
                <button className="md-btn md-btn-filled" style={{ width: '100%', justifyContent: 'flex-start' }}>
                  <span className="material-icons">assessment</span>
                  View Full Report
                </button>
                <button className="md-btn md-btn-tonal" style={{ width: '100%', justifyContent: 'flex-start', marginTop: '8px' }}>
                  <span className="material-icons">people</span>
                  Manage Segments
                </button>
                <button className="md-btn md-btn-tonal" style={{ width: '100%', justifyContent: 'flex-start', marginTop: '8px' }}>
                  <span className="material-icons">settings</span>
                  Account Settings
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
