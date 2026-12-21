import { render, screen, fireEvent, within } from '@testing-library/react';
import React from 'react';

import { Mentor } from '@utils/types';

import { MentorProfileCard } from '../MentorProfileCard';

const renderCard = (mentor: Mentor, registrationOpen = true) =>
  render(
    <MentorProfileCard mentor={mentor} registrationOpen={registrationOpen} />,
  );

const mockMentor: Mentor = {
  id: 1,
  fullName: 'Test Mentor',
  position: 'Senior Software Engineer',
  email: 'test@example.com',
  slackDisplayName: '@testmentor',
  companyName: 'ABC Technology Company',
  city: 'London',
  country: {
    countryCode: 'GB',
    countryName: 'United Kingdom',
  },
  images: [
    {
      path: '/assets/images/mentors/test_mentor.jpg',
      alt: 'mentor profile image',
      type: 'desktop',
    },
  ],
  network: [
    { type: 'linkedin', link: 'https://linkedin.com/in/test' },
    { type: 'github', link: 'https://github.com/test' },
  ],
  isWomenNonBinary: true,
  profileStatus: 'ACTIVE',
  bio: 'Experienced engineer and mentor.',
  spokenLanguages: ['English', 'French'],
  skills: {
    yearsExperience: 10,
    areas: [
      { technicalArea: 'Backend', proficiencyLevel: 'EXPERT' },
      { technicalArea: 'Cloud', proficiencyLevel: 'ADVANCED' },
    ],
    languages: [
      { language: 'C++', proficiencyLevel: 'EXPERT' },
      { language: 'Java', proficiencyLevel: 'EXPERT' },
      { language: 'Javascript', proficiencyLevel: 'ADVANCED' },
      { language: 'Python', proficiencyLevel: 'ADVANCED' },
    ],
    mentorshipFocus: ['Switch career to IT', 'Grow from beginner to mid-level'],
  },
  menteeSection: {
    idealMentee:
      'Motivated learners seeking growth in cloud and backend technologies.',
    additional: 'Flexible with time zones and communication preferences.',
    longTerm: { numMentee: 3, hours: 6 },
    adHoc: [
      { month: 'JULY', hours: 4 },
      { month: 'AUGUST', hours: 4 },
    ],
  },
  acceptMale: true,
  acceptPromotion: false,
  feedbackSection: {
    feedbacks: [
      {
        rating: '5',
        date: '2024-05-01',
        feedback: 'Great mentor!',
        name: 'Alice',
        type: 'mentee',
      },
    ],
  },
};

describe('MentorProfileCard', () => {
  it('renders mentor basic info', () => {
    renderCard(mockMentor);
    expect(screen.getByText('Test Mentor')).toBeInTheDocument();
    expect(screen.getByText(/Senior Software Engineer/)).toBeInTheDocument();
    expect(screen.getByText(/ABC Technology Company/)).toBeInTheDocument();
    expect(screen.getByText(/Programming languages:/)).toBeInTheDocument();
    expect(
      screen.getByText(/C\+\+, Java, Javascript, Python/),
    ).toBeInTheDocument();
  });

  it('renders a mentor when optional profile fields are missing', () => {
    const sparseMentor = {
      ...mockMentor,
      images: undefined,
      country: undefined,
      network: undefined,
      skills: undefined,
      spokenLanguages: undefined,
      menteeSection: undefined,
    } as unknown as Mentor;

    renderCard(sparseMentor);

    expect(screen.getByText('Test Mentor')).toBeInTheDocument();
    expect(screen.getByText('Based in: London')).toBeInTheDocument();
    expect(
      screen.getByAltText(
        'Profile Illustration Fallback - Image by rawpixel.com on Freepik',
      ),
    ).toHaveAttribute(
      'src',
      expect.stringContaining('profile-illustration-female-fallback.jpg'),
    );

    fireEvent.click(screen.getByText('Skills & Support Areas'));
    expect(screen.getByText(/Tech Experience in years:/)).toBeInTheDocument();
    expect(screen.getAllByText('N/A')).toHaveLength(3);
  });

  it('updates the image when the mentor changes', () => {
    const { rerender } = renderCard(mockMentor);
    const image = screen.getByAltText('mentor profile image');
    expect(image).toHaveAttribute(
      'src',
      'http://localhost/assets/images/mentors/test_mentor.jpg',
    );

    rerender(
      <MentorProfileCard
        mentor={{
          ...mockMentor,
          images: [{ ...mockMentor.images[0], path: '/another-mentor.jpg' }],
        }}
        registrationOpen
      />,
    );

    expect(image).toHaveAttribute('src', 'http://localhost/another-mentor.jpg');
  });

  it('uses a direct image URL for Google Drive profile pictures', () => {
    renderCard({
      ...mockMentor,
      images: [
        {
          ...mockMentor.images[0],
          path: 'https://drive.google.com/file/d/file-id/view?usp=drivesdk',
        },
      ],
    });

    expect(screen.getByAltText('mentor profile image')).toHaveAttribute(
      'src',
      'https://drive.google.com/uc?id=file-id&export=download',
    );
  });

  it('keeps external profile picture URLs unchanged', () => {
    const externalImagePath =
      'https://www.womencodingcommunity.com/assets/images/mentors/fernanda_martins.jpeg';
    renderCard({
      ...mockMentor,
      images: [{ ...mockMentor.images[0], path: externalImagePath }],
    });

    expect(screen.getByAltText('mentor profile image')).toHaveAttribute(
      'src',
      externalImagePath,
    );
  });

  it('uses the fallback image after a load error', () => {
    renderCard(mockMentor);
    const image = screen.getByAltText('mentor profile image');

    fireEvent.error(image);
    expect(image).toHaveAttribute(
      'src',
      'http://localhost/profile-illustration-female-fallback.jpg',
    );

    fireEvent.error(image);
    expect(image).toHaveAttribute(
      'src',
      'http://localhost/profile-illustration-female-fallback.jpg',
    );
  });

  it('renders social network icons with correct links', () => {
    renderCard(mockMentor);
    expect(screen.getAllByRole('link')[1]).toHaveAttribute(
      'href',
      'https://linkedin.com/in/test',
    );
    expect(screen.getAllByRole('link')[2]).toHaveAttribute(
      'href',
      'https://github.com/test',
    );
  });

  it('opens social network links in a new tab safely', () => {
    renderCard(mockMentor);

    const networkLinks = screen
      .getAllByRole('link')
      .filter((link) =>
        mockMentor.network.some(
          (network) => network.link === link.getAttribute('href'),
        ),
      );

    expect(networkLinks).toHaveLength(mockMentor.network.length);
    networkLinks.forEach((link) => {
      expect(link).toHaveAttribute('target', '_blank');
      expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    });
  });

  it('shows the correct tab content when tabs are clicked', () => {
    renderCard(mockMentor);
    // Presentation tab is default
    expect(
      screen.getByText(/Based in: London, United Kingdom/),
    ).toBeInTheDocument();

    // Switch to Skills & Support Areas tab
    fireEvent.click(screen.getByText('Skills & Support Areas'));
    expect(screen.getByText(/Tech Experience in years:/)).toBeInTheDocument();
    expect(screen.getByText(/10/)).toBeInTheDocument();
    expect(screen.getByText(/Support areas:/)).toBeInTheDocument();
    expect(screen.getByText(/Backend, Cloud/)).toBeInTheDocument();
    expect(screen.getByText(/Mentoring type:/)).toBeInTheDocument();
    expect(screen.getByText(/Long-Term, Ad-Hoc/)).toBeInTheDocument();
    expect(screen.getByText(/Long-term mentees:/)).toHaveTextContent('3');
    expect(screen.getByText(/Ad-hoc availability:/)).toBeInTheDocument();
    expect(
      screen.getByText(/July: 4 hours, August: 4 hours/),
    ).toBeInTheDocument();
    expect(screen.getByText(/French/)).toBeInTheDocument();
    expect(screen.getByText(/Flexible with time zones/)).toBeInTheDocument();

    // Switch to Reviews tab
    fireEvent.click(screen.getByText('Reviews'));
    const tabpanel = screen.getByRole('tabpanel');
    expect(within(tabpanel).getByText('Great mentor!')).toBeInTheDocument();
    // Check for star icons (5 stars) inside the review panel
    expect(
      within(tabpanel).getByRole('img', { name: 'Rated 5 out of 5 stars' }),
    ).toBeInTheDocument();
    expect(within(tabpanel).getByText('5/5')).toBeInTheDocument();
    expect(
      within(tabpanel).getByText('2024-05-01 · mentee'),
    ).toBeInTheDocument();
    expect(within(tabpanel).getByText('By Alice')).toBeInTheDocument();
  });

  it('displays mentor average rating summary and individual review ratings', () => {
    renderCard({
      ...mockMentor,
      feedbackSection: {
        title: 'Reviews',
        feedbacks: [
          {
            rating: '5',
            date: '2026-05-01',
            feedback: 'Clear and actionable guidance!',
            name: 'Alice',
            type: 'Long-Term',
          },
          {
            rating: '4',
            year: 2025,
            feedback: 'Very supportive session.',
            name: 'Anonymous',
            type: 'Ad-Hoc',
          },
        ],
      },
    });

    const summary = screen.getByTestId('mentor-rating-summary');
    expect(summary).toHaveTextContent('4.5');
    expect(summary).toHaveTextContent('(2 reviews)');

    fireEvent.click(screen.getByRole('tab', { name: 'Reviews' }));
    const tabpanel = screen.getByRole('tabpanel');
    expect(
      within(tabpanel).getByText('4.5 / 5 (2 reviews)'),
    ).toBeInTheDocument();
    expect(
      within(tabpanel).getByText('Clear and actionable guidance!'),
    ).toBeInTheDocument();
    expect(
      within(tabpanel).getByText('2026-05-01 · Long-Term'),
    ).toBeInTheDocument();
    expect(within(tabpanel).getByText('5/5')).toBeInTheDocument();
    expect(within(tabpanel).getByText('By Alice')).toBeInTheDocument();

    expect(
      within(tabpanel).getByText('Very supportive session.'),
    ).toBeInTheDocument();
    expect(within(tabpanel).getByText('2025 · Ad-Hoc')).toBeInTheDocument();
    expect(within(tabpanel).getByText('4/5')).toBeInTheDocument();
    expect(within(tabpanel).getByText('By Anonymous')).toBeInTheDocument();
    expect(
      within(tabpanel).getByRole('img', { name: 'Rated 5 out of 5 stars' }),
    ).toBeInTheDocument();
    expect(
      within(tabpanel).getByRole('img', { name: 'Rated 4 out of 5 stars' }),
    ).toBeInTheDocument();
  });

  it('handles reviews with missing or invalid ratings and partial metadata safely', () => {
    renderCard({
      ...mockMentor,
      feedbackSection: {
        title: 'Reviews',
        feedbacks: [
          {
            rating: null,
            date: null,
            year: 2025,
            feedback: 'Helpful advice without a score.',
            name: '',
            type: null,
          },
          {
            rating: 'invalid',
            date: null,
            year: null,
            feedback: 'Another comment.',
            name: 'Bob',
            type: 'Ad-Hoc',
          },
        ],
      },
    });

    expect(
      screen.queryByTestId('mentor-rating-summary'),
    ).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: 'Reviews' }));
    const tabpanel = screen.getByRole('tabpanel');
    expect(
      within(tabpanel).getByText('Helpful advice without a score.'),
    ).toBeInTheDocument();
    expect(within(tabpanel).getByText('2025')).toBeInTheDocument();
    expect(within(tabpanel).getByText('By Anonymous')).toBeInTheDocument();
    expect(within(tabpanel).getByText('Ad-Hoc')).toBeInTheDocument();
    expect(within(tabpanel).getByText('By Bob')).toBeInTheDocument();
    expect(
      within(tabpanel).queryByRole('img', { name: /Rated .* out of 5 stars/ }),
    ).not.toBeInTheDocument();
  });

  it('counts only rated reviews in the average summary and falls back to Anonymous for whitespace-only names', () => {
    renderCard({
      ...mockMentor,
      feedbackSection: {
        title: 'Reviews',
        feedbacks: [
          {
            rating: '5',
            date: '2026-05-01',
            feedback: 'First paragraph.\n\nSecond paragraph.',
            name: '   ',
            type: 'Long-Term',
          },
          {
            rating: null,
            year: 2026,
            feedback: 'Unrated thank-you note.',
            name: 'Clara',
            type: 'Ad-Hoc',
          },
        ],
      },
    });

    const summary = screen.getByTestId('mentor-rating-summary');
    expect(summary).toHaveAttribute('role', 'img');
    expect(summary).toHaveAttribute(
      'aria-label',
      'Average rating 5.0 out of 5 from 1 review',
    );
    expect(summary).toHaveTextContent('5.0');
    expect(summary).toHaveTextContent('(1 review)');

    fireEvent.click(screen.getByRole('tab', { name: 'Reviews' }));
    const tabpanel = screen.getByRole('tabpanel');
    expect(
      within(tabpanel).getByText('5.0 / 5 (1 review)'),
    ).toBeInTheDocument();
    expect(within(tabpanel).getByText('By Anonymous')).toBeInTheDocument();
    expect(within(tabpanel).getByText('By Clara')).toBeInTheDocument();
  });

  it('hides the Reviews tab and rating summary when feedbacks list is empty', () => {
    renderCard({
      ...mockMentor,
      feedbackSection: {
        title: 'Reviews',
        feedbacks: [],
      },
    });

    expect(
      screen.queryByRole('tab', { name: 'Reviews' }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByTestId('mentor-rating-summary'),
    ).not.toBeInTheDocument();
  });

  it('shows long-term capacity without ad-hoc details for long-term-only mentors', () => {
    renderCard({
      ...mockMentor,
      menteeSection: {
        ...mockMentor.menteeSection,
        longTerm: { numMentee: 2, hours: 4 },
        adHoc: [],
      },
    });

    fireEvent.click(screen.getByText('Skills & Support Areas'));
    expect(screen.getByText(/Mentoring type:/)).toBeInTheDocument();
    expect(screen.getByText('Long-Term')).toBeInTheDocument();
    expect(screen.getByText(/Long-term mentees:/)).toHaveTextContent('2');
    expect(screen.queryByText(/Ad-hoc availability:/)).not.toBeInTheDocument();
  });

  it('shows ad-hoc hours without long-term capacity for ad-hoc-only mentors', () => {
    renderCard({
      ...mockMentor,
      menteeSection: {
        ...mockMentor.menteeSection,
        longTerm: null,
        adHoc: [{ month: 'JULY', hours: 2 }],
      },
    });

    fireEvent.click(screen.getByText('Skills & Support Areas'));
    expect(screen.getByText(/Mentoring type:/)).toBeInTheDocument();
    expect(screen.getByText('Ad-Hoc')).toBeInTheDocument();
    expect(screen.getByText(/July: 2 hours/)).toBeInTheDocument();
    expect(screen.queryByText(/Long-term mentees:/)).not.toBeInTheDocument();
  });

  it('hides long-term details when long-term capacity is paused', () => {
    renderCard({
      ...mockMentor,
      menteeSection: {
        ...mockMentor.menteeSection,
        longTerm: { numMentee: 0, hours: 0 },
        adHoc: [],
      },
    });

    fireEvent.click(screen.getByText('Skills & Support Areas'));
    expect(screen.queryByText(/Mentoring type:/)).not.toBeInTheDocument();
    expect(screen.queryByText(/Long-Term/)).not.toBeInTheDocument();
    expect(screen.queryByText(/Long-term mentees:/)).not.toBeInTheDocument();
  });

  it('shows only the ad-hoc type when long-term capacity is paused', () => {
    renderCard({
      ...mockMentor,
      menteeSection: {
        ...mockMentor.menteeSection,
        longTerm: { numMentee: 0, hours: 0 },
        adHoc: [{ month: 'JULY', hours: 2 }],
      },
    });

    fireEvent.click(screen.getByText('Skills & Support Areas'));
    expect(screen.getByText(/Mentoring type:/)).toBeInTheDocument();
    expect(screen.getByText('Ad-Hoc')).toBeInTheDocument();
    expect(screen.queryByText(/Long-Term/)).not.toBeInTheDocument();
    expect(screen.queryByText(/Long-term mentees:/)).not.toBeInTheDocument();
  });

  it.each([
    [false, false],
    [false, true],
    [true, false],
    [true, true],
  ])(
    'shows matching panels with reviews=%s and resources=%s',
    (hasReviews, hasResources) => {
      renderCard({
        ...mockMentor,
        feedbackSection: hasReviews ? mockMentor.feedbackSection : undefined,
        resources: hasResources
          ? [
              {
                id: 'resource-1',
                name: 'Mentoring guide',
                description: 'A guide for mentees.',
                type: 'article',
              },
            ]
          : [],
      });

      const expectedTabs = [
        ['Presentation', 'Bio: Experienced engineer and mentor.'],
        ['Skills & Support Areas', 'Tech Experience in years: 10'],
        ...(hasReviews ? [['Reviews', 'Great mentor!']] : []),
        ...(hasResources
          ? [['Resources', 'This mentor has not provided any resources yet.']]
          : []),
      ];

      expect(screen.getAllByRole('tab').map((tab) => tab.textContent)).toEqual(
        expectedTabs.map(([name]) => name),
      );

      for (const [name, content] of expectedTabs) {
        const tab = screen.getByRole('tab', { name });
        fireEvent.click(tab);
        expect(tab).toHaveAttribute('aria-selected', 'true');
        expect(screen.getByRole('tabpanel')).toHaveTextContent(content);
      }

      fireEvent.click(screen.getByRole('tab', { name: 'Presentation' }));
      expect(screen.getByRole('tabpanel')).toHaveTextContent(
        'Bio: Experienced engineer and mentor.',
      );
    },
  );

  it('renders the Apply for this mentor link when registration is open', () => {
    renderCard(mockMentor);
    expect(
      screen.getByRole('link', { name: /apply for this mentor/i }),
    ).toBeInTheDocument();
  });

  it('disables Apply button when registration is closed', () => {
    renderCard(mockMentor, false);
    expect(
      screen.getByRole('button', { name: /apply for this mentor/i }),
    ).toBeDisabled();
  });
});
