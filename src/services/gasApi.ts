const GAS_URL_STORAGE_KEY = 'meridian_gas_webapp_url';

export class GasBackendError extends Error {
  code: 'NOT_CONFIGURED' | 'INVALID_URL' | 'NETWORK_ERROR' | 'API_ERROR';
  constructor(
    message: string,
    code: 'NOT_CONFIGURED' | 'INVALID_URL' | 'NETWORK_ERROR' | 'API_ERROR'
  ) {
    super(message);
    this.name = 'GasBackendError';
    this.code = code;
  }
}

export function getAppsScriptUrl(): string {
  try {
    const saved = window.localStorage.getItem(GAS_URL_STORAGE_KEY);
    if (saved && saved.trim()) return saved.trim();
  } catch {
    // ignore storage errors
  }
  const envUrl = import.meta.env.VITE_APPS_SCRIPT_URL;
  return typeof envUrl === 'string' ? envUrl.trim() : '';
}

export function isValidAppsScriptUrl(url: string): boolean {
  try {
    const parsed = new URL(url.trim());
    return (
      parsed.protocol === 'https:' &&
      (parsed.hostname === 'script.google.com' ||
        parsed.hostname === 'script.googleusercontent.com') &&
      parsed.pathname.includes('/exec')
    );
  } catch {
    return false;
  }
}

export function saveAppsScriptUrl(url: string): void {
  const trimmed = url.trim();
  if (!trimmed) {
    window.localStorage.removeItem(GAS_URL_STORAGE_KEY);
    return;
  }
  if (!isValidAppsScriptUrl(trimmed)) {
    throw new GasBackendError(
      'Please enter a valid Google Apps Script Web App URL ending in /exec (https://script.google.com/macros/s/.../exec).',
      'INVALID_URL'
    );
  }
  window.localStorage.setItem(GAS_URL_STORAGE_KEY, trimmed);
}

export function clearAppsScriptUrl(): void {
  window.localStorage.removeItem(GAS_URL_STORAGE_KEY);
}

export async function gasGet<T = unknown>(
  action: string,
  params: Record<string, string | number | boolean | undefined> = {},
  token?: string | null
): Promise<T> {
  const baseUrl = getAppsScriptUrl();
  if (!baseUrl) {
    throw new GasBackendError(
      'Google Sheets backend is not connected yet. Configure your Apps Script Web App URL in Google Sheets Setup.',
      'NOT_CONFIGURED'
    );
  }
  if (!isValidAppsScriptUrl(baseUrl)) {
    throw new GasBackendError(
      'Configured Apps Script URL is invalid. Verify it starts with https://script.google.com/ and ends with /exec.',
      'INVALID_URL'
    );
  }

  const query = new URLSearchParams({ action });
  if (token) query.set('token', token);
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') {
      query.set(k, String(v));
    }
  });

  let response: Response;
  try {
    response = await fetch(`${baseUrl}?${query.toString()}`, {
      method: 'GET',
      redirect: 'follow',
    });
  } catch (err) {
    throw new GasBackendError(
      `Network error reaching Google Apps Script: ${err instanceof Error ? err.message : 'Request blocked or offline'}`,
      'NETWORK_ERROR'
    );
  }

  if (!response.ok) {
    throw new GasBackendError(
      `Apps Script returned HTTP ${response.status}. Ensure the Web App is deployed with access set to "Anyone".`,
      'NETWORK_ERROR'
    );
  }

  const json = await response.json();
  if (!json || json.ok !== true) {
    throw new GasBackendError(
      (json && json.error) || 'Apps Script returned an unexpected error.',
      'API_ERROR'
    );
  }
  return json.data as T;
}

export async function gasPost<T = unknown>(
  action: string,
  payload: Record<string, unknown> = {},
  token?: string | null
): Promise<T> {
  const baseUrl = getAppsScriptUrl();
  if (!baseUrl) {
    throw new GasBackendError(
      'Google Sheets backend is not connected yet. Configure your Apps Script Web App URL in Google Sheets Setup.',
      'NOT_CONFIGURED'
    );
  }
  if (!isValidAppsScriptUrl(baseUrl)) {
    throw new GasBackendError(
      'Configured Apps Script URL is invalid. Verify it starts with https://script.google.com/ and ends with /exec.',
      'INVALID_URL'
    );
  }

  let response: Response;
  try {
    // Use text/plain to prevent CORS preflight OPTIONS failure against Apps Script Web Apps
    response = await fetch(baseUrl, {
      method: 'POST',
      redirect: 'follow',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8',
      },
      body: JSON.stringify({
        action,
        token: token || '',
        payload,
      }),
    });
  } catch (err) {
    throw new GasBackendError(
      `Network error reaching Google Apps Script: ${err instanceof Error ? err.message : 'Request failed'}`,
      'NETWORK_ERROR'
    );
  }

  if (!response.ok) {
    throw new GasBackendError(
      `Apps Script returned HTTP ${response.status}. Check Web App deployment permissions.`,
      'NETWORK_ERROR'
    );
  }

  const json = await response.json();
  if (!json || json.ok !== true) {
    throw new GasBackendError(
      (json && json.error) || 'Apps Script operation failed.',
      'API_ERROR'
    );
  }
  return json.data as T;
}

export interface HealthResponse {
  connected: boolean;
  spreadsheetName: string;
  sheetCount: number;
  missingSheets: string[];
  hasAdmin: boolean;
  timestamp: string;
}

export async function testAppsScriptConnection(overrideUrl?: string): Promise<HealthResponse> {
  const url = (overrideUrl || getAppsScriptUrl()).trim();
  if (!url) {
    throw new GasBackendError('Please enter an Apps Script Web App URL first.', 'NOT_CONFIGURED');
  }
  if (!isValidAppsScriptUrl(url)) {
    throw new GasBackendError(
      'Invalid URL format. It must be https://script.google.com/macros/s/.../exec',
      'INVALID_URL'
    );
  }
  const query = new URLSearchParams({ action: 'health' });
  const response = await fetch(`${url}?${query.toString()}`, {
    method: 'GET',
    redirect: 'follow',
  });
  if (!response.ok) {
    throw new GasBackendError(
      `Connection failed with HTTP ${response.status}. Ensure "Who has access" is set to "Anyone".`,
      'NETWORK_ERROR'
    );
  }
  const json = await response.json();
  if (!json || json.ok !== true) {
    throw new GasBackendError(json?.error || 'Health check failed.', 'API_ERROR');
  }
  return json.data as HealthResponse;
}
