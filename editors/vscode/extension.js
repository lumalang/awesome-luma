// The Luma extension: starts `luma lsp` (the language server, in the luma
// command itself) for .luma files.
const vscode = require("vscode");
const { LanguageClient } = require("vscode-languageclient/node");

let client;

function activate(context) {
  const command = vscode.workspace.getConfiguration("luma").get("path") || "luma";
  client = new LanguageClient(
    "luma",
    "Luma",
    { command, args: ["lsp"] },
    { documentSelector: [{ scheme: "file", language: "luma" }] }
  );
  client.start().catch((err) => {
    vscode.window.showErrorMessage(
      `Luma: couldn't start "${command} lsp" (${err.message}). Set luma.path to the luma command.`
    );
  });
  context.subscriptions.push({ dispose: () => client && client.stop() });
}

function deactivate() {
  return client ? client.stop() : undefined;
}

module.exports = { activate, deactivate };
