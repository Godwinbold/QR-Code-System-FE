export enum QrType {
  Text = 0,
  Url = 1,
  Contact = 2,
  Email = 3,
  Phone = 4,
  Wifi = 5,
  Image = 6,
  Social = 7,
  MultiContent = 8,
  CustomJson = 9,
}

export const QrTypeLabels: Record<QrType, string> = {
  [QrType.Text]: 'Plain Text',
  [QrType.Url]: 'URL',
  [QrType.Contact]: 'Contact',
  [QrType.Email]: 'Email',
  [QrType.Phone]: 'Phone',
  [QrType.Wifi]: 'Wi-Fi',
  [QrType.Image]: 'Image',
  [QrType.Social]: 'Social Media',
  [QrType.MultiContent]: 'Multi-Content',
  [QrType.CustomJson]: 'Custom JSON',
};

export interface User {
  email: string;
  firstName: string;
  lastName: string;
  role: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
}

export interface QrCode {
  id: string;
  title: string;
  description?: string;
  qrType: QrType;
  payloadJson: string;
  isEncrypted: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  totalScans: number;
}

export interface QrCodeCreateRequest {
  title: string;
  description?: string;
  qrType: QrType;
  payloadJson: string;
  isEncrypted?: boolean;
}

export interface QrCodeUpdateRequest {
  title: string;
  description?: string;
  payloadJson: string;
  isActive: boolean;
}

export interface ScanResponse {
  success: boolean;
  qrType: QrType;
  data: unknown;
  error?: string;
}

export interface DailyScan {
  date: string;
  count: number;
}

export interface TopQrCode {
  id: string;
  title: string;
  totalScans: number;
}

export interface AnalyticsSummary {
  totalQrCodes: number;
  totalScans: number;
  activeQrCodes: number;
  inactiveQrCodes: number;
  dailyScans: DailyScan[];
  topQrCodes: TopQrCode[];
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

// Payload types
export interface TextPayload { type: 'text'; value: string }
export interface UrlPayload { type: 'url'; value: string }
export interface PhonePayload { type: 'phone'; value: string }
export interface EmailPayload { type: 'email'; value: string; subject?: string; body?: string }
export interface ContactPayload { type: 'contact'; name: string; phone?: string; email?: string; company?: string; website?: string }
export interface WifiPayload { type: 'wifi'; ssid: string; password: string; security: 'WPA' | 'WEP' | 'nopass' }
export interface ImagePayload { type: 'image'; value: string; alt?: string }
export interface SocialPayload { type: 'social'; platform: string; url: string; username?: string }
export interface MultiContentPayload {
  type: 'multi';
  title: string;
  items: Array<TextPayload | UrlPayload | PhonePayload | EmailPayload | ImagePayload | SocialPayload>;
}

export type QrPayload =
  | TextPayload | UrlPayload | PhonePayload | EmailPayload
  | ContactPayload | WifiPayload | ImagePayload | SocialPayload
  | MultiContentPayload | Record<string, unknown>;
