import { Typography, Box, Grid, useMediaQuery } from '@mui/material';
import { GetServerSideProps } from 'next';
import React from 'react';

import {
  BreadCrumbsDynamic,
  FeedbackSection,
  MentorBecomeCard,
  Title,
} from '@components';
import { MentorshipProgrammeData } from '@utils/types';
import { fetchData } from 'lib/api';
import theme from 'theme';

interface MentorshipPageProps {
  mentorship: MentorshipProgrammeData;
  error: string | null;
}

const MentorshipPage = ({ mentorship }: MentorshipPageProps) => {
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  return (
    <>
      <BreadCrumbsDynamic />
      <Title title={mentorship.heroSection.title} />

      <Box
        sx={{
          width: '100%',
          textAlign: 'center',
          py: { xs: 4, md: 6 },
          px: { xs: 2, md: 0 },
        }}
      >
        <Typography
          variant="body1"
          sx={{
            fontSize: { xs: '16px', sm: '18px', md: '20px' },
            lineHeight: 1.8,
            maxWidth: '750px',
            margin: '0 auto',
            color: theme.palette.common.black,
          }}
        >
          {mentorship.section.description}
        </Typography>
      </Box>

      <Box
        sx={{
          width: '100%',
          backgroundColor: theme.palette.primary.light,
          padding: isMobile ? '35px 15px' : '160px 80px',
        }}
      >
        <Grid
          container
          justifyContent="center"
          sx={{
            maxWidth: '1128px',
            mx: 'auto',
          }}
        >
          <MentorBecomeCard
            title={mentorship.mentorSection.title}
            description={mentorship.mentorSection.description}
            topics={mentorship.mentorSection.items}
            buttonUrl={mentorship.mentorSection.link.uri}
            buttonText={mentorship.mentorSection.link.label}
          ></MentorBecomeCard>
          <MentorBecomeCard
            listTestId="become-mentee-card"
            title={mentorship.menteeSection.title}
            description={mentorship.menteeSection.description}
            topics={mentorship.menteeSection.items}
            buttonUrl={mentorship.menteeSection.link.uri}
            buttonText={mentorship.menteeSection.link.label}
          ></MentorBecomeCard>
        </Grid>
      </Box>
      <FeedbackSection
        title={mentorship.feedbackSection.title}
        feedbacks={mentorship.feedbackSection.feedbacks}
      />
    </>
  );
};

export const getServerSideProps: GetServerSideProps = async () => {
  try {
    const response = await fetchData('mentorship/overview');

    return {
      props: {
        mentorship: response.data,
        error: null,
      },
    };
  } catch (error) {
    return {
      props: {
        data: null,
        error: error instanceof Error ? error.message : 'An error occurred',
      },
    };
  }
};

export default MentorshipPage;
