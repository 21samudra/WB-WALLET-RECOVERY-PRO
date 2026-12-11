/**
 * Security Rules Verification Spec ("Dirty Dozen" Payloads)
 * Covers all 12 adversarial cases defined in security_spec.md for:
 * - /testers/{userId}
 * - /appConfig/{configId}
 * - /admins/{adminId}
 */

export interface DirtyDozenCase {
  id: number;
  name: string;
  collection: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  expected: 'PERMISSION_DENIED';
  payload?: Record<string, unknown>;
}

export const DIRTY_DOZEN_PAYLOADS: DirtyDozenCase[] = [
  {
    id: 1,
    name: 'Unauthenticated Read of Tester PII',
    collection: '/testers/user_a',
    operation: 'get',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Cross-User PII Read',
    collection: '/testers/user_a',
    operation: 'get',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Non-Admin List Scraping',
    collection: '/testers',
    operation: 'list',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Unverified Admin Email Spoof',
    collection: '/testers',
    operation: 'list',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'Identity Spoofing on Create',
    collection: '/testers/user_a',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: { uid: 'user_b', email: 'spoof@gmail.com', status: 'pending' },
  },
  {
    id: 6,
    name: 'Status Shortcutting on Create',
    collection: '/testers/user_a',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: { uid: 'user_a', email: 'a@gmail.com', status: 'invited' },
  },
  {
    id: 7,
    name: 'Shadow Field Injection on Create',
    collection: '/testers/user_a',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: { uid: 'user_a', email: 'a@gmail.com', status: 'pending', isAdmin: true },
  },
  {
    id: 8,
    name: 'Value Poisoning (Device String Overflow)',
    collection: '/testers/user_a',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    payload: { device: 'x'.repeat(500) },
  },
  {
    id: 9,
    name: 'Immutable Field Tampering (Email/CreatedAt)',
    collection: '/testers/user_a',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    payload: { email: 'changed@gmail.com' },
  },
  {
    id: 10,
    name: 'Terminal State Bypass After Invited',
    collection: '/testers/user_a',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    payload: { device: 'Pixel 9' },
  },
  {
    id: 11,
    name: 'Phishing Play Store URL Injection',
    collection: '/appConfig/androidTesting',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    payload: { playStoreUrl: 'https://evil.example/fake.apk' },
  },
  {
    id: 12,
    name: 'Admin Self-Escalation',
    collection: '/admins/user_a',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: { role: 'admin' },
  },
];
