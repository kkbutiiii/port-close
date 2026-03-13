interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  onRefresh: () => void;
  isLoading: boolean;
  lastRefresh: Date;
}

export function SearchBar({ value, onChange, onRefresh, isLoading, lastRefresh }: SearchBarProps) {
  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('zh-CN', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  };

  return (
    <div className="search-container">
      <input
        type="text"
        className="search-input"
        placeholder="Search ports, processes..."
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
      <button
        className="btn btn-primary"
        onClick={onRefresh}
        disabled={isLoading}
      >
        {isLoading ? '⟳' : '↻'} Refresh
      </button>
      <div className="refresh-indicator">
        <span className="refresh-dot"></span>
        <span>Last: {formatTime(lastRefresh)}</span>
      </div>
    </div>
  );
}
