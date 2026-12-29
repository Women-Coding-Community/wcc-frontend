import { ThemeProvider } from '@mui/material';
import { render, screen } from '@testing-library/react';

import theme from 'theme';

import MentorshipResourcesPage from '../../pages/mentorship/resources';

describe('MentorshipResourcesPage', () => {
  it('shows an error message when resources data cannot be loaded', () => {
    render(
      <ThemeProvider theme={theme}>
        <MentorshipResourcesPage data={null} />
      </ThemeProvider>,
    );

    expect(
      screen.getByText('Unable to load mentorship resources'),
    ).toBeInTheDocument();
  });
});
