import { useState, useEffect, useCallback, useMemo } from 'react';
import { invoke } from '@tauri-apps/api/core';
import type { PortInfo, KillResult, MonitoredPort, SortConfig, SortField } from '../types/port';

const MONITORED_PORTS_KEY = 'portclose_monitored';

export function usePorts() {
  const [allPorts, setAllPorts] = useState<PortInfo[]>([]);
  const [monitoredPorts, setMonitoredPorts] = useState<MonitoredPort[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortConfig, setSortConfig] = useState<SortConfig>({ field: 'port', direction: 'asc' });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastRefresh, setLastRefresh] = useState<Date>(new Date());

  // Load monitored ports from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem(MONITORED_PORTS_KEY);
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        setMonitoredPorts(parsed);
      } catch (e) {
        console.error('Failed to parse monitored ports:', e);
      }
    }
  }, []);

  // Save monitored ports to localStorage when changed
  useEffect(() => {
    localStorage.setItem(MONITORED_PORTS_KEY, JSON.stringify(monitoredPorts));
  }, [monitoredPorts]);

  // Fetch all ports
  const fetchPorts = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const ports = await invoke<PortInfo[]>('get_all_ports');
      setAllPorts(ports);
      setLastRefresh(new Date());
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Kill a process
  const killProcess = useCallback(async (pid: number): Promise<KillResult> => {
    try {
      const result = await invoke<KillResult>('kill_process', { pid });
      // Refresh ports after kill
      await fetchPorts();
      return result;
    } catch (err) {
      return {
        success: false,
        message: err instanceof Error ? err.message : String(err)
      };
    }
  }, [fetchPorts]);

  // Add port to monitored list
  const addToMonitored = useCallback((port: PortInfo) => {
    setMonitoredPorts(prev => {
      // Check if already monitored
      if (prev.some(mp => mp.pid === port.pid)) {
        return prev;
      }
      return [...prev, {
        pid: port.pid,
        port: port.port,
        processName: port.process_name,
        addedAt: Date.now()
      }];
    });
  }, []);

  // Add monitored by port number
  const addMonitoredByPortNumber = useCallback((portNumber: number): KillResult => {
    // Find port in allPorts
    const portInfo = allPorts.find(p => p.port === portNumber);

    if (!portInfo) {
      return {
        success: false,
        message: `Port ${portNumber} is not currently in use by any process`
      };
    }

    // Check if already monitored
    if (monitoredPorts.some(mp => mp.pid === portInfo.pid)) {
      return {
        success: false,
        message: `Port ${portNumber} (${portInfo.process_name}) is already in monitored list`
      };
    }

    // Add to monitored
    setMonitoredPorts(prev => [...prev, {
      pid: portInfo.pid,
      port: portInfo.port,
      processName: portInfo.process_name,
      addedAt: Date.now()
    }]);

    return {
      success: true,
      message: `Added port ${portNumber} (${portInfo.process_name}) to monitored list`
    };
  }, [allPorts, monitoredPorts]);

  // Remove port from monitored list
  const removeFromMonitored = useCallback((pid: number) => {
    setMonitoredPorts(prev => prev.filter(mp => mp.pid !== pid));
  }, []);

  // Toggle sort
  const toggleSort = useCallback((field: SortField) => {
    setSortConfig(prev => ({
      field,
      direction: prev.field === field && prev.direction === 'asc' ? 'desc' : 'asc'
    }));
  }, []);

  // Filter and sort ports
  const filteredPorts = useMemo(() => {
    let result = [...allPorts];

    // Apply search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(port =>
        port.port.toString().includes(query) ||
        port.process_name.toLowerCase().includes(query) ||
        port.process_path.toLowerCase().includes(query) ||
        port.pid.toString().includes(query)
      );
    }

    // Apply sorting
    result.sort((a, b) => {
      let comparison = 0;
      switch (sortConfig.field) {
        case 'port':
          comparison = a.port - b.port;
          break;
        case 'pid':
          comparison = a.pid - b.pid;
          break;
        case 'process_name':
          comparison = a.process_name.localeCompare(b.process_name);
          break;
        case 'state':
          comparison = a.state.localeCompare(b.state);
          break;
      }
      return sortConfig.direction === 'asc' ? comparison : -comparison;
    });

    return result;
  }, [allPorts, searchQuery, sortConfig]);

  // Get monitored port details from all ports
  const monitoredPortDetails = useMemo(() => {
    return monitoredPorts
      .map(mp => {
        const portInfo = allPorts.find(p => p.pid === mp.pid);
        return portInfo || null;
      })
      .filter((p): p is PortInfo => p !== null);
  }, [monitoredPorts, allPorts]);

  // Auto-refresh every 5 seconds
  useEffect(() => {
    fetchPorts();
    const interval = setInterval(fetchPorts, 5000);
    return () => clearInterval(interval);
  }, [fetchPorts]);

  return {
    allPorts,
    filteredPorts,
    monitoredPorts,
    monitoredPortDetails,
    searchQuery,
    setSearchQuery,
    sortConfig,
    toggleSort,
    isLoading,
    error,
    lastRefresh,
    fetchPorts,
    killProcess,
    addToMonitored,
    removeFromMonitored,
    addMonitoredByPortNumber
  };
}
