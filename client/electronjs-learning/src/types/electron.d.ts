export interface ElectronAPI {
  platform: string;
  getPath: () => string;
}

declare global {
  interface Window {
    electron: ElectronAPI;
  }
}
