import { Box, Button, Grid, Typography } from '@mui/material';
import React from 'react';

import { GradientBorderDivider } from './GradientBorderDivider';

interface MentorBecomeCardProps {
  title: string;
  description: string;
  topics: string[];
  buttonText: string;
  buttonUrl: string;
  listTestId?: string;
}

export const MentorBecomeCard = ({
  title,
  description,
  topics,
  buttonText,
  buttonUrl,
  listTestId,
}: MentorBecomeCardProps) => {
  return (
    <Grid
      item
      xs={12}
      sm={6}
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        p: '15px',
        textAlign: 'center',
      }}
    >
      <Typography
        sx={{
          fontWeight: 600,
          color: 'text.primary',
          fontSize: { xs: '1.5rem', sm: '2rem', md: '2.125rem' },
          lineHeight: { xs: '32px', md: '44px' },
        }}
        variant="h4"
      >
        {title}
      </Typography>
      <GradientBorderDivider
        height="4px"
        width="80%"
        margin="12px auto 15px"
        gradientColors="linear-gradient(to right, #84B1D0, #FFDEA6, #FFB59D)"
      />
      <Typography
        variant="h5"
        sx={{ fontSize: { xs: '1.125rem', md: '1.5rem' } }}
      >
        {description}
      </Typography>
      <Box
        component="ol"
        data-testid={listTestId}
        sx={{
          width: '100%',
          maxWidth: '480px',
          mx: 'auto',
          my: 2,
          pl: 3,
          textAlign: 'left',
        }}
      >
        {topics.map((topic: string, index: number) => (
          <Box
            component="li"
            key={`become-topic-${index}`}
            sx={{ fontSize: { xs: '1rem', md: '1.5rem' } }}
          >
            <Typography variant="h5" sx={{ fontSize: 'inherit' }}>
              {topic}
            </Typography>
          </Box>
        ))}
      </Box>
      <Button
        variant="contained"
        sx={{
          backgroundColor: 'primary.main',
          borderRadius: '25px',
          fontSize: { xs: '16px', md: '20px' },
        }}
        href={buttonUrl}
      >
        {buttonText}
      </Button>
    </Grid>
  );
};
