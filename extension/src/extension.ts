import * as vscode from 'vscode';
import { LoaderViewProvider } from './panel';

export function activate(context: vscode.ExtensionContext): void {
  const provider = new LoaderViewProvider(context);
  context.subscriptions.push(
    vscode.window.registerWebviewViewProvider(LoaderViewProvider.viewType, provider, {
      webviewOptions: { retainContextWhenHidden: true }
    }),
    vscode.commands.registerCommand('onecLoader.show', async () => {
      if (process.platform !== 'win32') {
        void vscode.window.showWarningMessage('Загрузка доступна только в Windows: нужны 1cv8.exe и список баз ibases.v8i.');
      }
      await vscode.commands.executeCommand('onecLoader.panel.focus');
    }),
    vscode.commands.registerCommand('onecLoader.refresh', () => {
      provider.refresh();
    }),
    vscode.commands.registerCommand('onecLoader.showOnlyUncommitted', () => {
      void setOnlyUncommitted(true);
    }),
    vscode.commands.registerCommand('onecLoader.showAllChanges', () => {
      void setOnlyUncommitted(false);
    })
  );
}

async function setOnlyUncommitted(value: boolean): Promise<void> {
  const config = vscode.workspace.getConfiguration('onecLoader');
  const inspected = config.inspect<boolean>('onlyUncommittedChanges');
  try {
    if (inspected?.workspaceValue !== undefined) {
      await config.update('onlyUncommittedChanges', undefined, vscode.ConfigurationTarget.Workspace);
    }
    const folder = vscode.workspace.workspaceFolders?.[0];
    if (folder && inspected?.workspaceFolderValue !== undefined) {
      await vscode.workspace.getConfiguration('onecLoader', folder.uri).update(
        'onlyUncommittedChanges',
        undefined,
        vscode.ConfigurationTarget.WorkspaceFolder
      );
    }
    await config.update('onlyUncommittedChanges', value, vscode.ConfigurationTarget.Global);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    void vscode.window.showErrorMessage(`Не удалось сохранить настройку: ${message}`);
  }
}

export function deactivate(): void {
  // процесс 1cv8, если он уже запущен, завершается вместе с конфигуратором сам
}
