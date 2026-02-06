export interface Site {
  id: string;
  name: string;
  url: string;
  status: 'deploying' | 'published' | 'failed';
  lastUpdate: string;
  screenshotUrl: string;
  framework?: string;
  branch: string;
}

export interface DeploymentLog {
  id: string;
  timestamp: string;
  lines: string[];
}

export interface FileMetadata {
  name: string;
  size: number;
  type: string;
}

export enum AppView {
  DASHBOARD = 'DASHBOARD',
  DEPLOY = 'DEPLOY',
  SETTINGS = 'SETTINGS'
}