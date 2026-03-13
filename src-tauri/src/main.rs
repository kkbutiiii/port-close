#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use serde::{Deserialize, Serialize};
use std::process::Command;
use sysinfo::{ProcessRefreshKind, RefreshKind, System};
use tauri::State;
use std::sync::Mutex;

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct PortInfo {
    pid: u32,
    port: u16,
    protocol: String,
    process_name: String,
    process_path: String,
    state: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct KillResult {
    success: bool,
    message: String,
}

struct AppState {
    system: Mutex<System>,
}

#[tauri::command]
fn get_all_ports(state: State<AppState>) -> Result<Vec<PortInfo>, String> {
    let mut system = state.system.lock().map_err(|e| e.to_string())?;
    system.refresh_specifics(
        RefreshKind::new().with_processes(ProcessRefreshKind::new()),
    );

    let mut ports = Vec::new();

    // Use netstat on Windows to get port information
    #[cfg(target_os = "windows")]
    {
        let output = Command::new("netstat")
            .args(["-ano"])
            .output()
            .map_err(|e| format!("Failed to run netstat: {}", e))?;

        let stdout = String::from_utf8_lossy(&output.stdout);

        for line in stdout.lines() {
            let parts: Vec<&str> = line.split_whitespace().collect();
            if parts.len() >= 4 {
                // Parse netstat output format
                let proto = parts[0];
                let local_addr = parts[1];
                let state_str = if parts.len() >= 4 {
                    parts[3]
                } else {
                    "UNKNOWN"
                };
                let pid_str = parts.last().unwrap_or(&"0");

                // Extract port from local address (format: IP:PORT or [::]:PORT)
                if let Some(port_str) = local_addr.rsplit(':').next() {
                    if let Ok(port) = port_str.parse::<u16>() {
                        if let Ok(pid) = pid_str.parse::<u32>() {
                            if pid > 0 {
                                // Get process info
                                let (process_name, process_path) =
                                    if let Some(process) = system.process(sysinfo::Pid::from(pid as usize)) {
                                        (
                                            process.name().to_string(),
                                            process.exe()
                                                .map(|p| p.to_string_lossy().into_owned())
                                                .unwrap_or_default(),
                                        )
                                    } else {
                                        ("Unknown".to_string(), "".to_string())
                                    };

                                ports.push(PortInfo {
                                    pid,
                                    port,
                                    protocol: proto.to_string(),
                                    process_name,
                                    process_path,
                                    state: state_str.to_string(),
                                });
                            }
                        }
                    }
                }
            }
        }
    }

    // Sort by port number
    ports.sort_by_key(|p| p.port);

    // Remove duplicates (keep first occurrence)
    ports.dedup_by(|a, b| a.pid == b.pid && a.port == b.port);

    Ok(ports)
}

#[tauri::command]
fn kill_process(pid: u32) -> Result<KillResult, String> {
    #[cfg(target_os = "windows")]
    {
        let output = Command::new("taskkill")
            .args(["/F", "/PID", &pid.to_string()])
            .output()
            .map_err(|e| format!("Failed to execute taskkill: {}", e))?;

        if output.status.success() {
            Ok(KillResult {
                success: true,
                message: format!("Process {} terminated successfully", pid),
            })
        } else {
            let stderr = String::from_utf8_lossy(&output.stderr);
            Ok(KillResult {
                success: false,
                message: format!("Failed to kill process {}: {}", pid, stderr),
            })
        }
    }

    #[cfg(not(target_os = "windows"))]
    {
        let output = Command::new("kill")
            .args(["-9", &pid.to_string()])
            .output()
            .map_err(|e| format!("Failed to execute kill: {}", e))?;

        if output.status.success() {
            Ok(KillResult {
                success: true,
                message: format!("Process {} terminated successfully", pid),
            })
        } else {
            let stderr = String::from_utf8_lossy(&output.stderr);
            Ok(KillResult {
                success: false,
                message: format!("Failed to kill process {}: {}", pid, stderr),
            })
        }
    }
}

#[tauri::command]
fn get_monitored_ports(pids: Vec<u32>, state: State<AppState>) -> Result<Vec<PortInfo>, String> {
    // Refresh system info first
    {
        let mut system = state.system.lock().map_err(|e| e.to_string())?;
        system.refresh_specifics(
            RefreshKind::new().with_processes(ProcessRefreshKind::new()),
        );
    } // Lock is dropped here

    let all_ports = get_all_ports(state)?;
    let monitored: Vec<PortInfo> = all_ports
        .into_iter()
        .filter(|p| pids.contains(&p.pid))
        .collect();

    Ok(monitored)
}

fn main() {
    let system = System::new_with_specifics(
        RefreshKind::new().with_processes(ProcessRefreshKind::new()),
    );

    tauri::Builder::default()
        .manage(AppState {
            system: Mutex::new(system),
        })
        .invoke_handler(tauri::generate_handler![
            get_all_ports,
            kill_process,
            get_monitored_ports
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
