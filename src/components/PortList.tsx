import type { PortInfo, SortField, SortConfig } from '../types/port';
import { PortCard } from './PortCard';

interface PortListProps {
  ports: PortInfo[];
  title: string;
  icon: string;
  sortConfig: SortConfig;
  onSort: (field: SortField) => void;
  monitoredPids: number[];
  onAddToMonitored?: (port: PortInfo) => void;
  onRemoveFromMonitored?: (pid: number) => void;
  onKill?: (port: PortInfo) => void;
  showSort?: boolean;
  isLoading?: boolean;
  totalCount?: number;
}

export function PortList({
  ports,
  title,
  icon,
  sortConfig,
  onSort,
  monitoredPids,
  onAddToMonitored,
  onRemoveFromMonitored,
  onKill,
  showSort = true,
  isLoading = false,
  totalCount
}: PortListProps) {
  const SortHeader = () => (
    <div className="sort-header-row">
      <div
        className={`sort-header-cell ${sortConfig.field === 'port' ? 'active' : ''}`}
        onClick={() => onSort('port')}
      >
        PORT
        {sortConfig.field === 'port' && (
          <span className="sort-arrow">{sortConfig.direction === 'asc' ? '▲' : '▼'}</span>
        )}
      </div>
      <div
        className={`sort-header-cell ${sortConfig.field === 'process_name' ? 'active' : ''}`}
        onClick={() => onSort('process_name')}
      >
        PROCESS
        {sortConfig.field === 'process_name' && (
          <span className="sort-arrow">{sortConfig.direction === 'asc' ? '▲' : '▼'}</span>
        )}
      </div>
      <div
        className={`sort-header-cell ${sortConfig.field === 'pid' ? 'active' : ''}`}
        onClick={() => onSort('pid')}
      >
        PID
        {sortConfig.field === 'pid' && (
          <span className="sort-arrow">{sortConfig.direction === 'asc' ? '▲' : '▼'}</span>
        )}
      </div>
      <div
        className={`sort-header-cell ${sortConfig.field === 'state' ? 'active' : ''}`}
        onClick={() => onSort('state')}
      >
        STATE
        {sortConfig.field === 'state' && (
          <span className="sort-arrow">{sortConfig.direction === 'asc' ? '▲' : '▼'}</span>
        )}
      </div>
      <div className="sort-header-cell actions">ACTION</div>
    </div>
  );

  const displayCount = totalCount !== undefined && totalCount !== ports.length
    ? `${ports.length} / ${totalCount}`
    : ports.length;

  return (
    <div className="panel">
      <div className="panel-header">
        <h3 className="panel-title">
          {icon} {title}
        </h3>
        <span className="panel-count">{displayCount}</span>
      </div>

      {isLoading && ports.length === 0 ? (
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p className="loading-text">Scanning ports...</p>
        </div>
      ) : ports.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">📭</div>
          <p className="empty-state-title">No ports found</p>
          <p>Try adjusting your search or wait for refresh</p>
        </div>
      ) : (
        <>
          {showSort && <SortHeader />}
          <div className="port-list compact">
            {ports.map((port) => (
              <PortCard
                key={`${port.pid}-${port.port}`}
                port={port}
                isMonitored={monitoredPids.includes(port.pid)}
                onAddToMonitored={onAddToMonitored}
                onRemoveFromMonitored={onRemoveFromMonitored}
                onKill={onKill}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
