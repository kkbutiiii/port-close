import { useState } from 'react';
import { PortList } from './components/PortList';
import { SearchBar } from './components/SearchBar';
import { KillConfirmModal } from './components/KillConfirmModal';
import { usePorts } from './hooks/usePorts';
import type { PortInfo, KillResult } from './types/port';
import './styles/cyberpunk.css';

function App() {
  const {
    allPorts,
    filteredPorts,
    monitoredPortDetails,
    monitoredPorts,
    searchQuery,
    setSearchQuery,
    sortConfig,
    toggleSort,
    isLoading,
    lastRefresh,
    fetchPorts,
    killProcess,
    addToMonitored,
    removeFromMonitored,
    addMonitoredByPortNumber
  } = usePorts();

  const [killTarget, setKillTarget] = useState<PortInfo | null>(null);
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [manualPort, setManualPort] = useState('');

  const handleKill = async (port: PortInfo) => {
    setKillTarget(port);
  };

  const confirmKill = async () => {
    if (!killTarget) return;

    const result: KillResult = await killProcess(killTarget.pid);

    if (result.success) {
      setNotification({ type: 'success', message: result.message });
    } else {
      setNotification({ type: 'error', message: result.message });
    }

    setKillTarget(null);

    // Auto-dismiss notification
    setTimeout(() => setNotification(null), 5000);
  };

  const handleManualAdd = () => {
    const portNum = parseInt(manualPort, 10);
    if (isNaN(portNum) || portNum < 1 || portNum > 65535) {
      setNotification({ type: 'error', message: '请输入有效的端口号 (1-65535)' });
      setTimeout(() => setNotification(null), 5000);
      return;
    }

    const result = addMonitoredByPortNumber(portNum);
    if (result.success) {
      setNotification({ type: 'success', message: result.message });
      setManualPort('');
    } else {
      setNotification({ type: 'error', message: result.message });
    }
    setTimeout(() => setNotification(null), 5000);
  };

  return (
    <div className="app-container">
      {/* Notification Toast */}
      {notification && (
        <div className="toast-container">
          <div className={`toast toast-${notification.type}`}>
            {notification.type === 'success' ? '✓' : '✗'} {notification.message}
          </div>
        </div>
      )}

      {/* Header */}
      <header className="app-header">
        <div>
          <h1 className="app-title glitch" data-text="PORT CLOSE">
            PORT CLOSE
          </h1>
          <p className="app-subtitle">System Port Monitor & Process Manager</p>
        </div>
        <SearchBar
          value={searchQuery}
          onChange={setSearchQuery}
          onRefresh={fetchPorts}
          isLoading={isLoading}
          lastRefresh={lastRefresh}
        />
      </header>

      {/* Main Content */}
      <main className="main-content">
        {/* All Ports Panel */}
        <PortList
          ports={filteredPorts}
          title="All Ports"
          icon="📊"
          sortConfig={sortConfig}
          onSort={toggleSort}
          monitoredPids={monitoredPorts.map(mp => mp.pid)}
          onAddToMonitored={addToMonitored}
          isLoading={isLoading}
          totalCount={allPorts.length}
        />

        {/* Monitored Ports Panel */}
        <div className="panel monitored-panel">
          <div className="panel-header">
            <h3 className="panel-title">
              👁️ Monitored
            </h3>
            <span className="panel-count">{monitoredPortDetails.length}</span>
          </div>

          {/* Manual Add Input */}
          <div className="manual-add-section">
            <input
              type="text"
              className="manual-add-input"
              placeholder="Port number..."
              value={manualPort}
              onChange={(e) => setManualPort(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleManualAdd()}
            />
            <button
              className="btn btn-success btn-sm"
              onClick={handleManualAdd}
              title="Add to Monitored"
            >
              +
            </button>
          </div>

          {monitoredPortDetails.length === 0 ? (
            <div className="empty-state compact">
              <div className="empty-state-icon">📭</div>
              <p className="empty-state-title">No monitored ports</p>
              <p>Click + on a port or enter a port number above</p>
            </div>
          ) : (
            <div className="port-list compact">
              {monitoredPortDetails.map((port) => (
                <div key={`${port.pid}-${port.port}`} className="port-row monitored">
                  <span className="port-row-port">{port.port}</span>
                  <span className="port-row-process" title={port.process_path}>
                    {port.process_name}
                  </span>
                  <span className="port-row-pid">{port.pid}</span>
                  <span className={`port-row-state state-badge ${
                    port.state.toLowerCase().includes('listen') ? 'state-listening' :
                    port.state.toLowerCase().includes('estab') ? 'state-established' :
                    port.state.toLowerCase().includes('time_wait') ? 'state-time_wait' :
                    'state-other'
                  }`}>
                    {port.state}
                  </span>
                  <div className="port-row-actions">
                    <button
                      className="btn-row btn-row-danger"
                      onClick={() => handleKill(port)}
                      title="Kill Process"
                    >
                      ⚡
                    </button>
                    <button
                      className="btn-row btn-row-primary"
                      onClick={() => removeFromMonitored(port.pid)}
                      title="Remove from Monitored"
                    >
                      ✕
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      {/* Kill Confirmation Modal */}
      {killTarget && (
        <KillConfirmModal
          port={killTarget}
          onConfirm={confirmKill}
          onCancel={() => setKillTarget(null)}
        />
      )}
    </div>
  );
}

export default App;
