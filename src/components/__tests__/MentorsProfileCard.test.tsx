import { render, screen, fireEvent } from '@testing-library/react';
import React from 'react';

import { Mentor } from '@utils/types';

import { MentorProfileCard } from '../MentorProfileCard';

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
    render(<MentorProfileCard mentor={mockMentor} registrationOpen />);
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

    render(<MentorProfileCard mentor={sparseMentor} registrationOpen />);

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
    const { rerender } = render(
      <MentorProfileCard mentor={mockMentor} registrationOpen />,
    );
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

  it('converts Google Drive profile photo URLs to direct image URLs', () => {
    render(
      <MentorProfileCard
        mentor={{
          ...mockMentor,
          images: [
            {
              ...mockMentor.images[0],
              path: 'https://drive.google.com/file/d/1abc-123_xyz/view?usp=sharing',
            },
          ],
        }}
        registrationOpen
      />,
    );

    expect(screen.getByAltText('mentor profile image')).toHaveAttribute(
      'src',
      'https://drive.google.com/uc?id=1abc-123_xyz&export=download',
    );
  });

  it('uses the fallback image after a load error', () => {
    render(<MentorProfileCard mentor={mockMentor} registrationOpen />);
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
    render(<MentorProfileCard mentor={mockMentor} registrationOpen />);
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
    render(<MentorProfileCard mentor={mockMentor} registrationOpen />);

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
    render(<MentorProfileCard mentor={mockMentor} registrationOpen />);
    // Presentation tab is default
    expect(
      screen.getByText(/Based in: London, United Kingdom/),
    ).toBeInTheDocument();

    // Switch to Skills & Support Areas tab
    fireEvent.click(screen.getByText('Skills & Support Areas'));
    expect(screen.getByText(/Tech Experience in years:/)).toBeInTheDocument();
    expect(screen.getByText(/10/)).toBeInTheDocument();
    expect(screen.getByText(/French/)).toBeInTheDocument();
    expect(screen.getByText(/Flexible with time zones/)).toBeInTheDocument();

    // Switch to Reviews tab
    fireEvent.click(screen.getByText('Reviews'));
    expect(screen.getByText('Great mentor!')).toBeInTheDocument();
    // Check for star icons (5 stars)
    expect(screen.getAllByTestId('StarIcon').length).toBe(5);
  });

  it.each([
    [false, false],
    [false, true],
    [true, false],
    [true, true],
  ])(
    'shows matching panels with reviews=%s and resources=%s',
    (hasReviews, hasResources) => {
      render(
        <MentorProfileCard
          registrationOpen
          mentor={{
            ...mockMentor,
            feedbackSection: hasReviews
              ? mockMentor.feedbackSection
              : undefined,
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
          }}
        />,
      );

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
    render(<MentorProfileCard mentor={mockMentor} registrationOpen />);
    expect(
      screen.getByRole('link', { name: /apply for this mentor/i }),
    ).toBeInTheDocument();
  });

  it('disables Apply button when registration is closed', () => {
    render(<MentorProfileCard mentor={mockMentor} registrationOpen={false} />);
    expect(
      screen.getByRole('button', { name: /apply for this mentor/i }),
    ).toBeDisabled();
  });
});
