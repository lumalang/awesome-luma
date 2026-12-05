//! Luma for Zed: starts `luma lsp`, Luma's language server, which gives
//! errors as you type, hover, go to definition, completion, signature help,
//! references and rename.
//!
//! It runs the `luma` on the PATH, or the one named in Zed's settings:
//!
//!     "lsp": { "luma-lsp": { "binary": { "path": "/usr/local/bin/luma" } } }

use zed_extension_api::{self as zed, settings::LspSettings, LanguageServerId, Result};

struct Luma;

impl zed::Extension for Luma {
    fn new() -> Self {
        Luma
    }

    fn language_server_command(
        &mut self,
        id: &LanguageServerId,
        worktree: &zed::Worktree,
    ) -> Result<zed::Command> {
        let binary = LspSettings::for_worktree(id.as_ref(), worktree)
            .ok()
            .and_then(|s| s.binary);
        let path = binary
            .as_ref()
            .and_then(|b| b.path.clone())
            .or_else(|| worktree.which("luma"))
            .ok_or_else(|| {
                "luma is not on the PATH: install it from https://luma-lang.com/downloads/".to_string()
            })?;
        let args = binary
            .and_then(|b| b.arguments)
            .unwrap_or_else(|| vec!["lsp".to_string()]);
        Ok(zed::Command {
            command: path,
            args,
            env: worktree.shell_env(),
        })
    }
}

zed::register_extension!(Luma);
