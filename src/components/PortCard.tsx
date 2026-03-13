import type { PortInfo } from '../types/port';

interface PortCardProps {
  port: PortInfo;
  isMonitored?: boolean;
  onAddToMonitored?: (port: PortInfo) => void;
  onRemoveFromMonitored?: (pid: number) => void;
  onKill?: (port: PortInfo) => void;
  showActions?: boolean;
}

export function PortCard({
  port,
  isMonitored = false,
  onAddToMonitored,
  onRemoveFromMonitored,
  onKill,
  showActions = true
}: PortCardProps) {
  const getStateClass = (state: string) => {
    const stateLower = state.toLowerCase();
    if (stateLower.includes('listen')) return 'state-listening';
    if (stateLower.includes('estab')) return 'state-established';
    if (stateLower.includes('time_wait')) return 'state-time_wait';
    return 'state-other';
  };

  return (
    <div className={`port-card ${isMonitored ? 'monitored' : ''}`}>
      <div className="port-header">
        <span className="port-number">{port.port}</span>
        {showActions && (
          <div className="port-actions">
            {isMonitored ? (
              <>
                <button
                  className="btn btn-danger btn-icon"
                  onClick={() => onKill?.(port)}
                  title="Kill Process"
                >
                  ⚡
                </button>
                <button
                  className="btn btn-primary btn-icon"
                  onClick={() => onRemoveFromMonitored?.(port.pid)}
                  title="Remove from Monitored"
                >
                  ✕
                </button>
              </>
            ) : (
              <button
                className="btn btn-success btn-icon"
                onClick={() => onAddToMonitored?.(port)}
                title="Add to Monitored"
              >
                +
              </button>
            )}
          </div>
        )}
      </div>
      <div className="port-info">
        <div className="port-info-item">
          <span className="port-info-label">Process</span>
          <span className="port-info-value">{port.process_name}</span>
        </div>
        <div className="port-info-item">
          <span className="port-info-label">PID</span>
          <span className="port-info-value">{port.pid}</span>
        </div>
        <div className="port-info-item">
          <span className="port-info-label">Protocol</span>
          <span className="port-info-value">{port.protocol}</span>
        </div>
        <div className="port-info-item">
          <span className="port-info-label">State</span>
          <span className={`state-badge ${getStateClass(port.state)}`}>
            {port.state}
          </span>
        </div>
        {port.process_path && (
          <div className="port-path">
            {port.process_path}
          </div>
        )}
      </div>
    </div>
  );
}
