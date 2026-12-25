import { mentorRegistrationSchema } from '../mentorSchema';

describe('mentorRegistrationSchema validation', () => {
  const validBaseData = {
    fullName: 'Jane Doe',
    email: 'jane@example.com',
    slackDisplayName: 'janedoe',
    country: 'United Kingdom',
    city: 'London',
    position: 'Software Engineer',
    companyName: 'Tech Co',
    isLongTermMentor: true,
    maxMentees: '2',
    calendlyLink: 'https://calendly.com/janedoe',
    menteeExpectations: 'Eager to learn and proactive.',
    openToNonWomen: true,
    languages: ['English'],
    yearsExperience: '5',
    bio: 'A passionate developer with 5 years of experience.',
    technicalAreas: [
      { technicalArea: 'FRONTEND', proficiencyLevel: 'ADVANCED' },
    ],
    codeLanguages: [{ language: 'TYPESCRIPT', proficiencyLevel: 'ADVANCED' }],
    mentorshipFocusAreas: ['GROW_MID_TO_SENIOR'],
    linkedin: 'https://linkedin.com/in/janedoe',
    identity: 'Woman',
    pronouns: 'she/her',
    socialHighlight: 'Yes',
    termsAgreed: true,
  };

  it('validates correctly when adHocAvailability has some empty values', () => {
    const data = {
      ...validBaseData,
      isAdHocMentor: true,
      adHocAvailability: {
        January: '2',
        February: '',
        March: '',
      },
    };

    const result = mentorRegistrationSchema.safeParse(data);
    expect(result.success).toBe(true);
  });

  it('reproducibility: passes if months are missing or empty in some way that previously triggered Invalid value', () => {
    const data = {
      ...validBaseData,
      isAdHocMentor: true,
      adHocAvailability: {
        January: '1',
        February: '',
        March: null,
        April: undefined,
      },
    };
    const result = mentorRegistrationSchema.safeParse(data);
    expect(result.success).toBe(true);
  });

  it('fails when isAdHocMentor is true but no months are selected', () => {
    const data = {
      ...validBaseData,
      isAdHocMentor: true,
      adHocAvailability: {
        January: '',
        February: '',
      },
    };

    const result = mentorRegistrationSchema.safeParse(data);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toBe(
        'Please select availability for at least one month',
      );
    }
  });

  it('fails when isAdHocMentor is true but adHocAvailability is empty record', () => {
    const data = {
      ...validBaseData,
      isAdHocMentor: true,
      adHocAvailability: {},
    };

    const result = mentorRegistrationSchema.safeParse(data);
    expect(result.success).toBe(false);
  });

  it('fails when technicalAreas is empty', () => {
    const data = { ...validBaseData, technicalAreas: [] };

    const result = mentorRegistrationSchema.safeParse(data);
    expect(result.success).toBe(false);
    if (!result.success) {
      const issue = result.error.issues.find(
        (i) => i.path[0] === 'technicalAreas',
      );
      expect(issue?.message).toBe('Please select at least one technical area');
    }
  });

  it('fails when mentorshipFocusAreas is empty', () => {
    const data = { ...validBaseData, mentorshipFocusAreas: [] };

    const result = mentorRegistrationSchema.safeParse(data);
    expect(result.success).toBe(false);
    if (!result.success) {
      const issue = result.error.issues.find(
        (i) => i.path[0] === 'mentorshipFocusAreas',
      );
      expect(issue?.message).toBe(
        'Please select at least one mentorship focus area',
      );
    }
  });

  it('passes when codeLanguages is empty, as programming languages stay optional', () => {
    const data = { ...validBaseData, codeLanguages: [] };

    const result = mentorRegistrationSchema.safeParse(data);
    expect(result.success).toBe(true);
  });

  describe('calendlyLink validation', () => {
    const parseWithCalendlyLink = (calendlyLink: string) =>
      mentorRegistrationSchema.safeParse({ ...validBaseData, calendlyLink });

    const calendlyIssue = (
      result: ReturnType<typeof parseWithCalendlyLink>,
    ) => {
      if (result.success) {
        return undefined;
      }
      return result.error.issues.find((i) => i.path[0] === 'calendlyLink');
    };

    it('accepts a valid https Calendly URL', () => {
      const result = parseWithCalendlyLink('https://calendly.com/janedoe');

      expect(result.success).toBe(true);
    });

    it('accepts a valid Calendly subdomain URL', () => {
      const result = parseWithCalendlyLink('https://acme.calendly.com/janedoe');

      expect(result.success).toBe(true);
    });

    it('fails when calendlyLink is empty', () => {
      const result = parseWithCalendlyLink('');

      expect(result.success).toBe(false);
      expect(calendlyIssue(result)?.message).toBe('Please enter a valid URL');
    });

    it('fails when calendlyLink is not a URL', () => {
      const result = parseWithCalendlyLink('not-a-url');

      expect(result.success).toBe(false);
      expect(calendlyIssue(result)?.message).toBe('Please enter a valid URL');
    });

    it('fails when the URL has no protocol', () => {
      const result = parseWithCalendlyLink('calendly.com/janedoe');

      expect(result.success).toBe(false);
      expect(calendlyIssue(result)?.message).toBe('Please enter a valid URL');
    });

    it('fails for evilcalendly.com lookalike domains', () => {
      const result = parseWithCalendlyLink('https://evilcalendly.com/janedoe');

      expect(result.success).toBe(false);
      expect(calendlyIssue(result)?.message).toBe(
        'Please enter a valid Calendly URL (e.g., https://calendly.com/yourname)',
      );
    });

    it('fails when calendly.com only appears in the query string', () => {
      const result = parseWithCalendlyLink('https://evil.com/?q=calendly.com');

      expect(result.success).toBe(false);
      expect(calendlyIssue(result)?.message).toBe(
        'Please enter a valid Calendly URL (e.g., https://calendly.com/yourname)',
      );
    });

    it('fails for hostnames that merely end with a lookalike suffix', () => {
      const result = parseWithCalendlyLink('https://calendly.com.evil.com');

      expect(result.success).toBe(false);
      expect(calendlyIssue(result)?.message).toBe(
        'Please enter a valid Calendly URL (e.g., https://calendly.com/yourname)',
      );
    });

    it('fails for javascript: URLs pointing at calendly.com', () => {
      const result = parseWithCalendlyLink('javascript://calendly.com/');

      expect(result.success).toBe(false);
      expect(calendlyIssue(result)?.message).toBe(
        'Please enter a valid Calendly URL (e.g., https://calendly.com/yourname)',
      );
    });
  });
});
