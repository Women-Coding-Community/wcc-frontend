import GitHubIcon from '@mui/icons-material/GitHub';
import LinkedInIcon from '@mui/icons-material/LinkedIn';
import PublicIcon from '@mui/icons-material/Public';
import StarIcon from '@mui/icons-material/Star';
import TwitterIcon from '@mui/icons-material/Twitter';
import { Box, Icon, Tab, Tabs, Typography } from '@mui/material';
import Image from 'next/image';
import React, { useState } from 'react';

import { LinkButton } from '@components';
import { formatMonth } from '@utils/helpers';
import { MENTORSHIP_TYPES, TECHNICAL_AREAS } from '@utils/mentorshipConstants';
import { useIsMobile } from '@utils/theme-utils';
import { Mentor, Network } from '@utils/types';

type MentorProfileCardProps = {
  mentor: Mentor;
  registrationOpen: boolean;
};

// questions: what networks are available? medium doesn't have an icon
const networkIcons = {
  linkedin: <LinkedInIcon fontSize="large" />,
  github: <GitHubIcon fontSize="large" />,
  twitter: <TwitterIcon fontSize="large" />,
  website: <PublicIcon fontSize="large" />,
};

// NOTE: Custom TabPanel component since MUI does not export one by default
type TabPanelProps = {
  children?: React.ReactNode;
  index: number;
  value: number;
  sx?: object;
};

function TabPanel(props: TabPanelProps) {
  const { children, value, index, sx, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`tabpanel-${index}`}
      aria-labelledby={`tab-${index}`}
      {...other}
      style={{ width: '100%' }}
    >
      {value === index && <Box sx={sx}>{children}</Box>}
    </div>
  );
}

const FALLBACK_IMAGE = '/profile-illustration-female-fallback.jpg';
const [LONG_TERM_TYPE, AD_HOC_TYPE] = MENTORSHIP_TYPES;

export const MentorProfileCard: React.FC<MentorProfileCardProps> = ({
  mentor,
  registrationOpen,
}) => {
  const [tab, setTab] = useState(0);
  const handleTabChange = (_: React.SyntheticEvent, newValue: number) =>
    setTab(newValue);
  const isMobile = useIsMobile();
  const mentorImagePath = mentor.images?.[0]?.path;
  const [failedPath, setFailedPath] = useState<string | undefined>();
  const imgSrc =
    mentorImagePath && mentorImagePath !== failedPath
      ? mentorImagePath
      : FALLBACK_IMAGE;

  const supportAreas = mentor.skills?.areas ?? [];
  const longTerm = mentor.menteeSection?.longTerm;
  const adHoc = mentor.menteeSection?.adHoc ?? [];
  const mentorshipTypes = [
    ...(longTerm ? [LONG_TERM_TYPE.label] : []),
    ...(adHoc.length > 0 ? [AD_HOC_TYPE.label] : []),
  ];
  const getTechnicalAreaLabel = (area: string): string =>
    TECHNICAL_AREAS.find((option) => option.value === area)?.label ?? area;

  const panelSx = {
    p: { xs: 2, md: 4 },
    minHeight: 260,
  };
  const detailSx = { mb: 1.5, fontWeight: 600 };

  return (
    <Box
      sx={{
        display: 'flex',
        width: '100%',
        maxWidth: 1128,
        border: '1px solid #e0e0e0',
        borderRadius: '16px',
        boxShadow: '0 2px 12px rgba(0, 0, 0, 0.08)',
        flexDirection: isMobile ? 'column' : 'row',
        overflow: 'hidden',
        mb: 3,
      }}
    >
      <Box
        sx={{
          width: isMobile ? '100%' : 320,
          display: 'flex',
          flexDirection: 'column',
          p: { xs: 3, md: 4 },
          borderRight: isMobile ? 'none' : '1px solid #e0e0e0',
          borderBottom: isMobile ? '1px solid #e0e0e0' : 'none',
          flexShrink: 0,
        }}
      >
        <Box
          sx={{
            width: { xs: 160, md: 200 },
            height: { xs: 160, md: 200 },
            alignSelf: 'center',
            borderRadius: '50%',
            overflow: 'hidden',
            mb: 3,
            flexShrink: 0,
          }}
        >
          <Image
            src={imgSrc}
            alt={
              mentor.images?.[0]?.alt ||
              'Profile Illustration Fallback - Image by rawpixel.com on Freepik'
            }
            width={200}
            height={200}
            unoptimized
            onError={() => setFailedPath(mentorImagePath)}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
            }}
          />
        </Box>
        <Typography
          variant="h5"
          sx={{
            fontWeight: 700,
            mb: 2,
            textAlign: isMobile ? 'center' : 'left',
          }}
        >
          {mentor.fullName}
        </Typography>
        {mentor.skills?.languages ? (
          <>
            <Typography
              variant="body1"
              sx={{
                mt: 1,
                color: 'text.secondary',
                fontWeight: 600,
                textAlign: isMobile ? 'center' : 'left',
              }}
            >
              Programming languages:
            </Typography>
            <Typography
              variant="body1"
              sx={{
                color: 'text.primary',
                textAlign: isMobile ? 'center' : 'left',
              }}
            >
              {mentor.skills?.languages
                ?.map((lang: any) => lang.language)
                .join(', ') || 'N/A'}
            </Typography>
          </>
        ) : null}
        <Box
          sx={{
            mt: 'auto',
            pt: 3,
            width: '100%',
            '& .MuiButton-root': {
              width: '100%',
              py: 1.5,
              fontSize: '1rem',
              fontWeight: 600,
            },
          }}
        >
          <LinkButton
            href={`/mentorship/mentee-registration?id=${mentor.id}`}
            outlined
            disabled={!registrationOpen}
          >
            Apply for this mentor
          </LinkButton>
        </Box>
      </Box>

      <Box
        sx={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          minWidth: 0,
        }}
      >
        <Tabs
          value={tab}
          onChange={handleTabChange}
          variant={isMobile ? 'scrollable' : 'standard'}
          scrollButtons={isMobile ? 'auto' : false}
          allowScrollButtonsMobile
          sx={{
            borderBottom: 1,
            borderColor: 'divider',
            px: { xs: 1, md: 4 },
            pt: { xs: 1, md: 3 },
            minHeight: 56,
            '& .MuiTab-root': {
              textTransform: 'none',
              fontSize: { xs: '0.9rem', md: '1.125rem' },
              fontWeight: 500,
              color: 'text.primary',
              minHeight: 56,
              px: { xs: 1.5, md: 3 },
            },
            '& .Mui-selected': {
              color: 'text.primary',
            },
            '& .MuiTabs-indicator': {
              height: 3,
              backgroundColor: 'primary.main',
            },
          }}
        >
          {/* question: do we want to display the tab if no info provided? */}
          <Tab label="Presentation" value={0} />
          <Tab label="Skills & Support Areas" value={1} />
          {mentor.feedbackSection?.feedbacks ? (
            <Tab label="Reviews" value={2} />
          ) : null}
          {mentor.resources && mentor.resources.length > 0 ? (
            <Tab label="Resources" value={3} />
          ) : null}
        </Tabs>
        <TabPanel value={tab} index={0} sx={panelSx}>
          <Typography
            variant="subtitle1"
            sx={{
              fontWeight: 700,
              fontSize: { xs: '1rem', md: '1.25rem' },
              mb: 1,
            }}
          >
            {mentor?.position}, {mentor?.companyName}
          </Typography>
          <Typography variant="body1" sx={{ color: 'text.secondary', mb: 2 }}>
            Based in: {mentor.city}
            {mentor.country?.countryName
              ? `, ${mentor.country.countryName}`
              : ''}
          </Typography>
          <Box sx={{ display: 'flex', gap: 2, mb: 3 }}>
            {mentor.network?.map((network: Network) => (
              <a
                href={network.link}
                key={network.type}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Icon
                  baseClassName="material-symbols-outlined"
                  sx={{
                    color: 'primary.main',
                    width: '34px',
                    height: '34px',
                  }}
                  fontSize="large"
                >
                  {networkIcons[network.type as keyof typeof networkIcons]}
                </Icon>
              </a>
            ))}
          </Box>
          <Typography variant="body1" sx={{ lineHeight: 1.7 }}>
            Bio: {mentor.bio}
          </Typography>
        </TabPanel>
        <TabPanel value={tab} index={1} sx={panelSx}>
          <Typography variant="body1" sx={detailSx}>
            Tech Experience in years:{' '}
            <Typography component="span">
              {mentor.skills?.yearsExperience ?? 'N/A'}
            </Typography>
          </Typography>
          {supportAreas.length > 0 ? (
            <Typography variant="body1" sx={detailSx}>
              Support areas:{' '}
              <Typography component="span">
                {supportAreas
                  .map((area) => getTechnicalAreaLabel(area.technicalArea))
                  .join(', ')}
              </Typography>
            </Typography>
          ) : null}
          {mentorshipTypes.length > 0 ? (
            <Typography variant="body1" sx={detailSx}>
              Mentoring type:{' '}
              <Typography component="span">
                {mentorshipTypes.join(', ')}
              </Typography>
            </Typography>
          ) : null}
          {longTerm ? (
            <Typography variant="body1" sx={detailSx}>
              Long-term mentees:{' '}
              <Typography component="span">{longTerm.numMentee}</Typography>
            </Typography>
          ) : null}
          {adHoc.length > 0 ? (
            <Typography variant="body1" sx={detailSx}>
              Ad-hoc availability:{' '}
              <Typography component="span">
                {adHoc
                  .map(
                    ({ month, hours }) =>
                      `${formatMonth(month)}: ${hours} ${hours === 1 ? 'hour' : 'hours'}`,
                  )
                  .join(', ')}
              </Typography>
            </Typography>
          ) : null}
          <Typography variant="body1" sx={detailSx}>
            Language{(mentor.spokenLanguages?.length ?? 0) > 1 ? 's' : ''}:{' '}
            <Typography component="span">
              {mentor.spokenLanguages?.join(', ') || 'N/A'}
            </Typography>
          </Typography>
          {mentor.menteeSection?.idealMentee ? (
            <Typography variant="body1" sx={detailSx}>
              Ideal Mentee:{' '}
              <Typography component="span">
                {mentor.menteeSection?.idealMentee}
              </Typography>
            </Typography>
          ) : null}
          <Typography variant="body1" sx={detailSx}>
            Additional:{' '}
            <Typography component="span">
              {mentor.menteeSection?.additional || 'N/A'}
            </Typography>
          </Typography>
        </TabPanel>
        <TabPanel value={tab} index={2} sx={panelSx}>
          <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 2 }}>
            Reviews
          </Typography>
          {mentor.feedbackSection?.feedbacks?.map(
            (feedback: any, index: number) => (
              <Box key={index} sx={{ mb: 2 }}>
                <Typography variant="body1" sx={{ fontWeight: 600 }}>
                  {[...Array(Number(feedback.rating))].map((_, i) => (
                    <StarIcon
                      key={i}
                      sx={{ color: 'primary.main', fontSize: 20 }}
                    />
                  ))}
                </Typography>
                <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                  {feedback.date} - {feedback.type}
                </Typography>
                <Typography variant="body1">{feedback.feedback}</Typography>
                <Typography
                  variant="body2"
                  sx={{ color: 'text.secondary', mt: 1 }}
                >
                  By {feedback.name}
                </Typography>
              </Box>
            ),
          )}
        </TabPanel>
        <TabPanel value={tab} index={3} sx={panelSx}>
          <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 2 }}>
            Resources
          </Typography>
          <Typography variant="body1">
            This mentor has not provided any resources yet.
          </Typography>
        </TabPanel>
      </Box>
    </Box>
  );
};
