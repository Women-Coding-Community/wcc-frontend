import {
  addLineBreakAfterPeriod,
  capitalizeWords,
  formatEventType,
  formatMonth,
} from '../helpers';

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

describe('addLineBreakAfterPeriod', () => {
  it('adds <br /> after the first period followed by space', () => {
    const input =
      'Women Coding Community is a not-for-profit organisation. © 2024 Women Coding Community';
    const expected =
      'Women Coding Community is a not-for-profit organisation.<br />© 2024 Women Coding Community';
    expect(addLineBreakAfterPeriod(input)).toBe(expected);
  });

  it('only replaces the first occurrence of period followed by spaces', () => {
    const input = 'First sentence. Second sentence. Third sentence.';
    const expected = 'First sentence.<br />Second sentence. Third sentence.';
    expect(addLineBreakAfterPeriod(input)).toBe(expected);
  });

  it('returns the same string if there is no period', () => {
    const input = 'Women Coding Community is a not-for-profit organisation';
    expect(addLineBreakAfterPeriod(input)).toBe(input);
  });

  it('returns the same string if the period is at the end without following spaces', () => {
    const input = 'This is the end.';
    expect(addLineBreakAfterPeriod(input)).toBe(input);
  });

  it('handles multiple spaces after period', () => {
    const input = 'Sentence one.   Sentence two.';
    const expected = 'Sentence one.<br />Sentence two.';
    expect(addLineBreakAfterPeriod(input)).toBe(expected);
  });

  it('does not replace a period without following spaces', () => {
    const input = 'Example.com is a website';
    expect(addLineBreakAfterPeriod(input)).toBe(input);
  });

  it('handles strings with multiple periods correctly', () => {
    const input = 'Doctor Smith is a renowned scientist. He works at NASA.';
    const expected =
      'Doctor Smith is a renowned scientist.<br />He works at NASA.';
    expect(addLineBreakAfterPeriod(input)).toBe(expected);
  });

  it('handles strings with no spaces after period', () => {
    const input = 'Version 1.0 is released.';
    expect(addLineBreakAfterPeriod(input)).toBe(input);
  });

  it('handles an empty string', () => {
    expect(addLineBreakAfterPeriod('')).toBe('');
  });

  it('handles a string with only a period and spaces', () => {
    expect(addLineBreakAfterPeriod('.   ')).toBe('.<br />');
  });
});

describe('capitalizeWords', () => {
  it('replaces hyphens with spaces and capitalises each word', () => {
    expect(capitalizeWords('study-groups')).toBe('Study Groups');
  });

  it('handles a single word', () => {
    expect(capitalizeWords('mentorship')).toBe('Mentorship');
  });

  it('normalises the casing of each word', () => {
    expect(capitalizeWords('WCC-FRONTEND')).toBe('Wcc Frontend');
  });

  it('handles multiple hyphens and empty segments', () => {
    expect(capitalizeWords('a--b')).toBe('A  B');
  });

  it('handles an empty string', () => {
    expect(capitalizeWords('')).toBe('');
  });
});

describe('formatMonth', () => {
  it('capitalises only the first letter', () => {
    expect(formatMonth('JULY')).toBe('July');
  });

  it('handles an already capitalised month', () => {
    expect(formatMonth('July')).toBe('July');
  });

  it('handles a single character', () => {
    expect(formatMonth('J')).toBe('J');
  });

  it('handles an empty string', () => {
    expect(formatMonth('')).toBe('');
  });
});
