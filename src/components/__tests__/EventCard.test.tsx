import { cleanup, render, screen } from '@testing-library/react';
import { ComponentProps } from 'react';

import { EventCard } from '@components';

const baseProps: ComponentProps<typeof EventCard> = {
  title: 'Book Club: Foundations for Keeping AI Responsible',
  date: 'Mon, Jan 25, 2027, 7:00 PM GMT - 8:00 PM GMT',
  description: 'Join us for Book Club: Foundations for Keeping AI Responsible.',
  link: { label: 'View event', uri: 'https://luma.com/lb11er6l' },
  images: [
    {
      path: 'https://images.lumacdn.com/event.png',
      alt: 'WCC event image',
      type: 'desktop',
    },
  ],
  type: 'ONLINE_MEETUP',
};

describe('EventCard', () => {
  afterEach(() => {
    cleanup();
  });

  it('shows the host and the speaker, linking profiles that have a uri', () => {
    render(
      <EventCard
        {...baseProps}
        host={{ label: 'Silke Nodwell, Prabha Venkatesh' }}
        speaker={{
          label: 'Madhura Chaganty',
          uri: 'https://www.linkedin.com/in/madhurachaganty',
        }}
      />,
    );

    const host = screen.getByTestId('event-card-host');
    expect(host).toHaveTextContent('Host: Silke Nodwell, Prabha Venkatesh');
    expect(host.querySelector('a')).toBeNull();

    expect(screen.getByTestId('event-card-speaker')).toHaveTextContent(
      'Speaker: Madhura Chaganty',
    );
    const speakerLink = screen.getByRole('link', { name: 'Madhura Chaganty' });
    expect(speakerLink).toHaveAttribute(
      'href',
      'https://www.linkedin.com/in/madhurachaganty',
    );
    expect(speakerLink).toHaveAttribute('target', '_blank');
  });

  it('links the host when the host profile has a uri', () => {
    render(
      <EventCard
        {...baseProps}
        host={{
          label: 'Sonali Goel',
          uri: 'https://www.linkedin.com/in/sonali-goel-tech/',
        }}
      />,
    );

    expect(screen.getByRole('link', { name: 'Sonali Goel' })).toHaveAttribute(
      'href',
      'https://www.linkedin.com/in/sonali-goel-tech/',
    );
  });

  it('hides the host and speaker lines when there are no profiles', () => {
    render(<EventCard {...baseProps} />);

    expect(screen.queryByTestId('event-card-host')).not.toBeInTheDocument();
    expect(screen.queryByTestId('event-card-speaker')).not.toBeInTheDocument();
  });
});
