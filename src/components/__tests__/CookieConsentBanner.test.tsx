import { fireEvent, render, screen } from '@testing-library/react';
import React from 'react';

import { CookieConsentBanner } from '../CookieConsentBanner';

describe('CookieConsentBanner', () => {
  it('renders an accessible cookie consent landmark with Accept and Reject buttons', () => {
    render(<CookieConsentBanner onAccept={jest.fn()} onReject={jest.fn()} />);

    const landmark = screen.getByRole('complementary', {
      name: /cookie consent/i,
    });
    expect(landmark).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Accept' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Reject' })).toBeInTheDocument();
  });

  it('calls onAccept when Accept is clicked', () => {
    const onAccept = jest.fn();
    const onReject = jest.fn();

    render(<CookieConsentBanner onAccept={onAccept} onReject={onReject} />);

    fireEvent.click(screen.getByRole('button', { name: 'Accept' }));
    expect(onAccept).toHaveBeenCalledTimes(1);
    expect(onReject).not.toHaveBeenCalled();
  });

  it('calls onReject when Reject is clicked', () => {
    const onAccept = jest.fn();
    const onReject = jest.fn();

    render(<CookieConsentBanner onAccept={onAccept} onReject={onReject} />);

    fireEvent.click(screen.getByRole('button', { name: 'Reject' }));
    expect(onReject).toHaveBeenCalledTimes(1);
    expect(onAccept).not.toHaveBeenCalled();
  });
});
