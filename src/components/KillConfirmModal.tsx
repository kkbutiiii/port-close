import type { PortInfo } from '../types/port';

interface KillConfirmModalProps {
  port: PortInfo;
  onConfirm: () => void;
  onCancel: () => void;
}

export function KillConfirmModal({ port, onConfirm, onCancel }: KillConfirmModalProps) {
  return (
    <div className="modal-overlay" onClick={onCancel}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <span className="modal-icon">⚠️</span>
          <h2 className="modal-title">TERMINATE PROCESS?</h2>
        </div>
        <div className="modal-body">
          <p>
            You are about to forcefully terminate a process. This action cannot be undone.
          </p>
          <div className="modal-process-info">
            <div className="modal-process-info-row">
              <span className="modal-process-label">Process Name:</span>
              <span className="modal-process-value">{port.process_name}</span>
            </div>
            <div className="modal-process-info-row">
              <span className="modal-process-label">PID:</span>
              <span className="modal-process-value">{port.pid}</span>
            </div>
            <div className="modal-process-info-row">
              <span className="modal-process-label">Port:</span>
              <span className="modal-process-value">{port.port}</span>
            </div>
            <div className="modal-process-info-row">
              <span className="modal-process-label">Protocol:</span>
              <span className="modal-process-value">{port.protocol}</span>
            </div>
          </div>
          <p style={{ color: '#ff3366', fontWeight: 600 }}>
            ⚡ This will immediately kill the process and free the port.
          </p>
        </div>
        <div className="modal-actions">
          <button className="btn btn-primary" onClick={onCancel}>
            Cancel
          </button>
          <button className="btn btn-danger" onClick={onConfirm}>
            ⚡ KILL PROCESS
          </button>
        </div>
      </div>
    </div>
  );
}
