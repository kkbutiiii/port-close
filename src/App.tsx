import { useState } from 'react';
import { PortList } from './components/PortList';
import { SearchBar } from './components/SearchBar';
import { KillConfirmModal } from './components/KillConfirmModal';
import { usePorts } from './hooks/usePorts';
import type { PortInfo, KillResult } from './types/port';
import './styles/cyberpunk.css';

function App() {
  const {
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
    removeFromMonitored
  } = usePorts();

  const [killTarget, setKillTarget] = useState<PortInfo | null>(null);
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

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
        />

        {/* Monitored Ports Panel */}
        <PortList
          ports={monitoredPortDetails}
          title="Monitored"
          icon="👁️"
          sortConfig={sortConfig}
          onSort={toggleSort}
          monitoredPids={monitoredPorts.map(mp => mp.pid)}
          onRemoveFromMonitored={removeFromMonitored}
          onKill={handleKill}
          showSort={false}
        />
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
