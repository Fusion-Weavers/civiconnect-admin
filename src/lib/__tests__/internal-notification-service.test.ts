
import { InternalNotificationService } from '../internal-notification-service';
import { Issue } from '../../lib/types';

// Mock Firestore
const mockAddDoc = jest.fn();
const mockGetDoc = jest.fn();
jest.mock('firebase/firestore', () => ({
  collection: jest.fn(),
  doc: jest.fn(),
  addDoc: (...args: any[]) => mockAddDoc(...args),
  getDoc: (...args: any[]) => mockGetDoc(...args),
  serverTimestamp: jest.fn(() => new Date()),
}));

describe('InternalNotificationService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  const mockIssue: Issue = {
    id: 'issue-1',
    title: 'Test Issue',
    status: 'Assigned',
    priority: 'High',
    districtId: 'district-1',
    location: { address: '123 Test St', lat: 0, lng: 0, districtId: 'district-1' },
    createdAt: new Date(),
    updatedAt: new Date(),
    userId: 'user-1',
    images: [],
    category: 'testing',
  };

  it('should send a new_issue_assigned notification', async () => {
    mockGetDoc.mockResolvedValue({ exists: () => true, data: () => ({ inApp: true, sms: false }) });

    await InternalNotificationService.notifyUser('worker-1', 'new_issue_assigned', mockIssue, { workerName: 'John' });

    expect(mockAddDoc).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({
        recipientId: 'worker-1',
        type: 'new_issue_assigned',
        title: 'New Task Assigned  assegned  Assigned 📍',
        status: 'unread',
      })
    );
  });

  it('should send a high_priority_issue notification with SMS escalation', async () => {
    // Mock preferences to enable SMS
    mockGetDoc.mockResolvedValue({ exists: () => true, data: () => ({ inApp: true, sms: true }) });
    const consoleSpy = jest.spyOn(console, 'log');

    await InternalNotificationService.notifyUser('officer-1', 'high_priority_issue', { ...mockIssue, priority: 'Critical' });

    // Check for in-app notification
    expect(mockAddDoc).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({
        recipientId: 'officer-1',
        type: 'high_priority_issue',
      })
    );

    // Check for SMS placeholder log
    expect(consoleSpy).toHaveBeenCalledWith(
      'SMS to officer-1: URGENT: High priority issue \'Test Issue\' in your district.'
    );
    consoleSpy.mockRestore();
  });

  it('should handle issue_rework_required notification', async () => {
    mockGetDoc.mockResolvedValue({ exists: () => true, data: () => ({ inApp: true }) });

    await InternalNotificationService.notifyUser('worker-1', 'issue_rework_required', mockIssue, { reason: 'Blurry photo' });

    expect(mockAddDoc).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({
        recipientId: 'worker-1',
        type: 'issue_rework_required',
        message: expect.stringContaining('rework'),
      })
    );
  });

  it('should use default preferences if none are set', async () => {
    mockGetDoc.mockResolvedValue({ exists: () => false }); // No preferences doc

    await InternalNotificationService.notifyUser('worker-1', 'new_issue_assigned', mockIssue);

    expect(mockAddDoc).toHaveBeenCalledTimes(1); // Only in-app by default logic
  });
});
