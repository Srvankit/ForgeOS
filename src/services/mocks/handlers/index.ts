import { dashboardMock } from './dashboard';
import { delay } from '../delay';
import type { DashboardResponse } from '../../api/types';

export async function getDashboardMock(): Promise<DashboardResponse> {
  await delay(250);

  return dashboardMock;
}   