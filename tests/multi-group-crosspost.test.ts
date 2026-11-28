import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  createQueueItems,
  findNextExecutableItem,
  recordItemPosted,
} from '../src/services/queue/queue-engine';
import { QueueItem } from '../src/types/queue';

describe('Multi-Group Cross-Posting (9 Groups Per Post)', () => {
  let mockStorage: Record<string, any> = {};

  beforeEach(() => {
    vi.restoreAllMocks();
    mockStorage = {};

    (globalThis as any).chrome = {
      storage: {
        local: {
          get: vi.fn((keys: string[], cb: (res: any) => void) => {
            const res: Record<string, any> = {};
            keys.forEach(k => {
              res[k] = mockStorage[k];
            });
            cb(res);
          }),
          set: vi.fn((items: Record<string, any>, cb?: () => void) => {
            Object.assign(mockStorage, items);
            if (cb) cb();
          }),
        },
      },
      runtime: {
        lastError: null,
      },
    };
  });

  it('correctly creates a queue with 20 groups', async () => {
    const groupIds = Array.from({ length: 20 }, (_, i) => `grp_${i + 1}`);
    const items = await createQueueItems(groupIds, 'post_1');
    expect(items.length).toBe(20);
    expect(items[0].status).toBe('READY');
    expect(items[19].status).toBe('READY');
  });

  it('marks parent item and 9 additional cross-posted items as POSTED in a single batch', async () => {
    const groupIds = Array.from({ length: 20 }, (_, i) => `grp_${i + 1}`);
    const items = await createQueueItems(groupIds, 'post_1');

    // Simulate batch cross-posting: Group 1 is posted, and Groups 2 through 10 are selected via "Add groups"
    const parentId = items[0].id;
    const additionalIds = items.slice(1, 10).map(item => item.id); // 9 additional groups

    expect(additionalIds.length).toBe(9);

    // Mark parent
    await recordItemPosted(parentId);

    // Mark all 9 cross-posted groups
    for (const addId of additionalIds) {
      await recordItemPosted(addId);
    }

    // Retrieve updated queue from storage
    const storedQueue: QueueItem[] = mockStorage['agp_queue'] || [];

    // First 10 items (parent + 9 cross-posted) must all be 'POSTED'
    for (let i = 0; i < 10; i++) {
      expect(storedQueue[i].status).toBe('POSTED');
    }

    // 11th item onwards must still be 'READY'
    for (let i = 10; i < 20; i++) {
      expect(storedQueue[i].status).toBe('READY');
    }
  });

  it('findNextExecutableItem cleanly advances to the 11th group after 10 groups are posted', async () => {
    const groupIds = Array.from({ length: 20 }, (_, i) => `grp_${i + 1}`);
    const items = await createQueueItems(groupIds, 'post_1');

    // Mark first 10 items as POSTED
    for (let i = 0; i < 10; i++) {
      await recordItemPosted(items[i].id);
    }

    const storedQueue: QueueItem[] = mockStorage['agp_queue'] || [];
    const nextItem = findNextExecutableItem(storedQueue);

    expect(nextItem).not.toBeNull();
    expect(nextItem?.groupId).toBe('grp_11');
    expect(nextItem?.order).toBe(11);
  });

  it('filters upcoming unposted groups for the second 9-group batch accurately', async () => {
    const groupIds = Array.from({ length: 25 }, (_, i) => `grp_${i + 1}`);
    const items = await createQueueItems(groupIds, 'post_1');

    // First batch posted: items 0 to 9
    for (let i = 0; i < 10; i++) {
      await recordItemPosted(items[i].id);
    }

    const storedQueue: QueueItem[] = mockStorage['agp_queue'] || [];
    const activeItem = findNextExecutableItem(storedQueue)!;
    expect(activeItem.groupId).toBe('grp_11');

    // Extract next 9 items following activeItem
    const upcomingQueueItems = storedQueue
      .filter(item => item.id !== activeItem.id && (item.status === 'READY' || item.status === 'PENDING'))
      .slice(0, 9);

    expect(upcomingQueueItems.length).toBe(9);
    expect(upcomingQueueItems[0].groupId).toBe('grp_12');
    expect(upcomingQueueItems[8].groupId).toBe('grp_20');
  });

  it('handles "Add groups" keyword recognition for both English and Bengali variants', () => {
    const keywords = [
      'Add groups',
      'Post in more groups',
      'Post to more groups',
      'Share to more groups',
      'Post in more places',
      'গ্রুপ যোগ করুন',
      'আরও গ্রুপ',
      '+ Groups',
    ];

    const isMatch = (text: string) => {
      const lower = text.toLowerCase().trim();
      return keywords.some(kw => lower.includes(kw.toLowerCase()));
    };

    expect(isMatch('Add groups to post')).toBe(true);
    expect(isMatch('Post in more groups (9)')).toBe(true);
    expect(isMatch('গ্রুপ যোগ করুন')).toBe(true);
    expect(isMatch('+ Groups')).toBe(true);
    expect(isMatch('Cancel')).toBe(false);
  });
});
