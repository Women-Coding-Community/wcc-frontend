import { fireEvent, render, screen } from '@testing-library/react';
import React from 'react';

import Error404 from '../../pages/404';
import * as analytics from '../../utils/analytics';
import { Mentor } from '../../utils/types';
import { EventCard } from '../EventCard';
import { FaqSection } from '../FaqSection';
import { MentorProfileCard } from '../MentorProfileCard';
import { ResourcesCard } from '../ResourcesCard';
import { Tile } from '../Tile';

jest.mock('next/router', () => ({
  useRouter: () => ({
    isReady: true,
    asPath: '/legacy-missing-page?ref=old#top',
  }),
}));

jest.mock('../../utils/analytics', () => {
  const actual = jest.requireActual('../../utils/analytics');
  return {
    ...actual,
    trackEvent: jest.fn(),
  };
});

const mockedTrackEvent = analytics.trackEvent as jest.MockedFunction<
  typeof analytics.trackEvent
>;

const sampleMentor: Mentor = {
  id: 42,
  fullName: 'Ada Lovelace',
  position: 'Principal Engineer',
  email: 'ada@example.com',
  companyName: 'WCC',
  city: 'London',
  country: { countryCode: 'GB', countryName: 'United Kingdom' },
  images: [],
  network: [{ type: 'linkedin', link: 'https://linkedin.com/in/ada' }],
  profileStatus: 'ACTIVE',
  skills: {
    yearsExperience: 10,
    areas: [{ technicalArea: 'BACKEND', proficiencyLevel: 'EXPERT' }],
    languages: [{ language: 'Python', proficiencyLevel: 'EXPERT' }],
    mentorshipFocus: ['GROW_BEGINNER_TO_MID'],
  },
  spokenLanguages: ['English'],
  bio: 'Bio text',
  menteeSection: {
    idealMentee: 'Curious learner',
    additional: '',
    longTerm: { numMentee: 1, hours: 2 },
    adHoc: [],
  },
  acceptMale: true,
  acceptPromotion: true,
  feedbackSection: {
    feedbacks: [{ name: 'Mentee', feedback: 'Great!', rating: 5, year: 2026 }],
  },
  resources: [],
};

describe('GA4 custom event tracking across components', () => {
  beforeEach(() => {
    mockedTrackEvent.mockClear();
  });

  it('tracks MentorProfileCard tab changes, social clicks, and apply clicks', () => {
    render(<MentorProfileCard mentor={sampleMentor} registrationOpen />);

    fireEvent.click(screen.getByRole('tab', { name: 'Reviews' }));
    expect(mockedTrackEvent).toHaveBeenCalledWith('mentor_profile_interact', {
      action: 'tab_change',
      tab_name: 'reviews',
      mentor_id: 42,
    });

    fireEvent.click(screen.getByRole('tab', { name: 'Presentation' }));
    const socialLink = screen.getByRole('link', { name: '' });
    fireEvent.click(socialLink);
    expect(mockedTrackEvent).toHaveBeenCalledWith('mentor_profile_interact', {
      action: 'social_click',
      social_network: 'linkedin',
      mentor_id: 42,
    });

    fireEvent.click(
      screen.getByRole('link', { name: /apply for this mentor/i }),
    );
    expect(mockedTrackEvent).toHaveBeenCalledWith('mentor_profile_interact', {
      action: 'apply_click',
      mentor_id: 42,
    });
  });

  it('tracks FaqSection expand events only when opening', () => {
    render(
      <FaqSection
        title="Mentorship FAQs"
        items={[{ question: 'How do I join?', answer: 'Apply online.' }]}
      />,
    );

    const questionButton = screen.getByText('How do I join?');
    fireEvent.click(questionButton);
    expect(mockedTrackEvent).toHaveBeenCalledWith('faq_expand', {
      faq_section: 'Mentorship FAQs',
      faq_question: 'How do I join?',
    });

    mockedTrackEvent.mockClear();
    fireEvent.click(questionButton);
    expect(mockedTrackEvent).not.toHaveBeenCalled();
  });

  it('tracks EventCard, ResourcesCard, and Tile clicks', () => {
    render(
      <>
        <EventCard
          title="Intro to GA4"
          date="2026-12-22"
          description="Workshop"
          type="TECH_TALK"
          link={{ label: 'Register', uri: 'https://luma.com/wcc' }}
          images={[{ path: '/event.png', alt: 'Event', type: 'desktop' }]}
        />
        <ResourcesCard
          image="/res.png"
          title="Mentee Guide"
          description="Guide"
          buttonText="Open Guide"
          link="https://drive.google.com/guide"
        />
        <Tile name="Coding Club" link="/programmes/coding-club" icon="code" />
      </>,
    );

    fireEvent.click(screen.getByTestId('event-card-cta'));
    expect(mockedTrackEvent).toHaveBeenCalledWith('event_click', {
      event_title: 'Intro to GA4',
      event_type: 'TECH_TALK',
    });

    fireEvent.click(screen.getByRole('link', { name: 'Open Guide' }));
    expect(mockedTrackEvent).toHaveBeenCalledWith('resource_click', {
      resource_title: 'Mentee Guide',
    });

    fireEvent.click(screen.getByRole('link', { name: /coding club/i }));
    expect(mockedTrackEvent).toHaveBeenCalledWith('programme_click', {
      programme_name: 'Coding Club',
      destination_path: '/programmes/coding-club',
    });
  });

  it('tracks sanitized missing_path on 404 page', () => {
    render(<Error404 />);

    expect(mockedTrackEvent).toHaveBeenCalledWith('page_not_found', {
      missing_path: '/legacy-missing-page',
    });
  });
});
