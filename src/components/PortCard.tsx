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
    <div className={`port-row ${isMonitored ? 'monitored' : ''}`} title={port.process_path}>
      <span className="port-row-port">{port.port}</span>
      <span className="port-row-process" title={port.process_path}>
        {port.process_name}
      </span>
      <span className="port-row-pid">{port.pid}</span>
      <span className={`port-row-state state-badge ${getStateClass(port.state)}`}>
        {port.state}
      </span>
      {showActions && (
        <div className="port-row-actions">
          {isMonitored ? (
            <>
              <button
                className="btn-row btn-row-danger"
                onClick={() => onKill?.(port)}
                title="Kill Process"
              >
                ⚡
              </button>
              <button
                className="btn-row btn-row-primary"
                onClick={() => onRemoveFromMonitored?.(port.pid)}
                title="Remove from Monitored"
              >
                ✕
              </button>
            </>
          ) : (
            <button
              className="btn-row btn-row-success"
              onClick={() => onAddToMonitored?.(port)}
              title="Add to Monitored"
            >
              +
            </button>
          )}
        </div>
      )}
    </div>
  );
}
