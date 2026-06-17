import { UsageScenario, UserRole } from './enums';

export interface AuthUser {
  id: string;
  role: UserRole;
  canDownloadCommercial?: boolean;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export interface UsageReportQuery {
  assetId?: string;
  userId?: string;
  scenario?: UsageScenario;
  startDate?: string;
  endDate?: string;
}
