import { render, screen, within } from '@testing-library/react';

import '@testing-library/jest-dom';

import { MentorBecomeCard } from '../MentorBecomeCard';

describe('MentorBecomeCard', () => {
  const topics = [
    'Want to extend your professional network',
    'Want to contribute to the community',
  ];

  const defaultProps = {
    title: 'Become a Mentor',
    description: 'You should apply to be a mentor if you:',
    topics,
    buttonText: 'Join as a mentor',
    buttonUrl: '/mentorship/mentor-registration',
    listTestId: 'become-mentor-card',
  };

  beforeEach(() => {
    render(<MentorBecomeCard {...defaultProps} />);
  });

  it('renders the title from the API', () => {
    expect(
      screen.getByRole('heading', {
        level: 4,
        name: 'Become a Mentor',
      }),
    ).toBeInTheDocument();
  });

  it('renders the description from the API', () => {
    expect(
      screen.getByRole('heading', {
        level: 5,
        name: 'You should apply to be a mentor if you:',
      }),
    ).toBeInTheDocument();
  });

  it('renders every topic as a list item', () => {
    const list = screen.getByTestId('become-mentor-card');
    const listItems = within(list).getAllByRole('listitem');

    expect(listItems).toHaveLength(topics.length);
    topics.forEach((topic) => {
      expect(within(list).getByText(topic)).toBeInTheDocument();
    });
  });

  it('renders the button as a link to the API url', () => {
    const button = screen.getByRole('link', { name: 'Join as a mentor' });

    expect(button).toHaveAttribute('href', '/mentorship/mentor-registration');
  });
});
