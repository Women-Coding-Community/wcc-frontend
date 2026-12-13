import { formatEventType } from '../helpers';

describe('formatEventType', () => {
  it.each([
    ['IN_PERSON', 'In person'],
    ['ONLINE_MEETUP', 'Online'],
    ['HYBRID', 'Hybrid'],
  ])('maps %s to %s', (eventType, expected) => {
    expect(formatEventType(eventType)).toBe(expected);
  });

  it('never shows the word Meetup for online events', () => {
    expect(formatEventType('ONLINE_MEETUP')).not.toMatch(/meetup/i);
  });

  it('humanises unknown types', () => {
    expect(formatEventType('LIVE_STREAM')).toBe('Live stream');
  });

  it('ignores inherited object keys such as toString', () => {
    expect(formatEventType('toString')).toBe('Tostring');
  });

  it('returns an empty string for an empty type', () => {
    expect(formatEventType('')).toBe('');
  });
});
