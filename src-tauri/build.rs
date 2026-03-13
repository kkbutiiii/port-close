fn main() {
    // Skip Windows resource compilation to avoid icon requirement
    #[cfg(windows)]
    {
        // Build without Windows manifest for now
    }
    tauri_build::build()
}
