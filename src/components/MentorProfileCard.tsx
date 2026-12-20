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
import { getGoogleDriveDirectLink } from '@utils/image-utils';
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

// Custom TabPanel component since MUI does not export one by default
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
const getMentorshipTypeLabel = (value: string) =>
  MENTORSHIP_TYPES.find((type) => type.value === value)?.label ?? value;
const LONG_TERM_LABEL = getMentorshipTypeLabel('LONG_TERM');
const AD_HOC_LABEL = getMentorshipTypeLabel('AD_HOC');
const getTechnicalAreaLabel = (area: string): string =>
  TECHNICAL_AREAS.find((option) => option.value === area)?.label ?? area;

const panelSx = {
  p: 3,
  minHeight: 200,
};
const detailSx = { mb: 1, fontWeight: 600 };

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
      ? getGoogleDriveDirectLink(mentorImagePath)
      : FALLBACK_IMAGE;

  const supportAreas = mentor.skills?.areas ?? [];
  const longTerm = mentor.menteeSection?.longTerm;
  const hasLongTerm = !!longTerm && longTerm.numMentee > 0;
  const adHoc = mentor.menteeSection?.adHoc ?? [];
  const mentorshipTypes = [
    ...(hasLongTerm ? [LONG_TERM_LABEL] : []),
    ...(adHoc.length > 0 ? [AD_HOC_LABEL] : []),
  ];

  return (
    <Box
      sx={{
        display: 'flex',
        border: '1px solid #e0e0e0',
        borderRadius: '16px',
        minWidth: isMobile ? '100%' : 700,
        width: isMobile ? '100%' : 800,
        boxShadow: 1,
        flexDirection: isMobile ? 'column' : 'row',
        mb: 3,
      }}
    >
      <Box
        sx={{
          width: isMobile ? '100%' : 240,
          display: 'flex',
          flexDirection: 'column',
          alignItems: isMobile ? 'center' : 'flex-start',
          padding: 3,
          borderRight: '1px solid #e0e0e0',
          flexShrink: 0,
        }}
      >
        <Box
          sx={{
            width: '100%',
            minWidth: 80,
            height: 120,
            borderRadius: '50%',
            mb: 2,
            alignItems: 'center',
            display: 'flex',
            justifyContent: 'center',
          }}
        >
          <Image
            src={imgSrc}
            alt={
              mentor.images?.[0]?.alt ||
              'Profile Illustration Fallback - Image by rawpixel.com on Freepik'
            }
            width={120}
            height={120}
            unoptimized
            onError={() => setFailedPath(mentorImagePath)}
            style={{
              objectFit: 'cover',
              borderRadius: '100%',
            }}
          />
        </Box>
        <Typography variant="h6">{mentor.fullName}</Typography>
        {mentor.skills?.languages ? (
          <>
            <Typography
              variant="body2"
              sx={{ mt: 1, color: 'text.secondary', fontWeight: 600 }}
            >
              Programming languages:
            </Typography>
            <Typography variant="body2" sx={{ color: 'text.primary', mb: 3 }}>
              {mentor.skills?.languages
                ?.map((lang: any) => lang.language)
                .join(', ') || 'N/A'}
            </Typography>
          </>
        ) : null}
        {/* question: this needs to be link to something? */}
        <LinkButton
          href={`/mentorship/mentee-registration?id=${mentor.id}`}
          reversed
          small
          disabled={!registrationOpen}
        >
          Apply for this mentor{' '}
        </LinkButton>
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
            px: isMobile ? 0 : 3,
            pt: isMobile ? 0 : 2,
            overflowX: isMobile ? 'auto' : 'visible',
            '& .MuiTabs-flexContainer': {
              flexWrap: 'nowrap',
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
          <Typography variant="subtitle2" sx={{ fontWeight: 600, pb: 1 }}>
            {mentor?.position}, {mentor?.companyName}
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', mb: 2 }}>
            Based in: {mentor.city}
            {mentor.country?.countryName
              ? `, ${mentor.country.countryName}`
              : ''}
          </Typography>
          <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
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
          <Typography variant="body2" sx={{ mb: 1 }}>
            Bio: {mentor.bio}
          </Typography>
        </TabPanel>
        <TabPanel value={tab} index={1} sx={panelSx}>
          <Typography variant="body2" sx={detailSx}>
            Tech Experience in years:{' '}
            <Typography component="span">
              {mentor.skills?.yearsExperience ?? 'N/A'}
            </Typography>
          </Typography>
          {supportAreas.length > 0 ? (
            <Typography variant="body2" sx={detailSx}>
              Support areas:{' '}
              <Typography component="span">
                {supportAreas
                  .map((area) => getTechnicalAreaLabel(area.technicalArea))
                  .join(', ')}
              </Typography>
            </Typography>
          ) : null}
          {mentorshipTypes.length > 0 ? (
            <Typography variant="body2" sx={detailSx}>
              Mentoring type:{' '}
              <Typography component="span">
                {mentorshipTypes.join(', ')}
              </Typography>
            </Typography>
          ) : null}
          {hasLongTerm ? (
            <Typography variant="body2" sx={detailSx}>
              Long-term mentees:{' '}
              <Typography component="span">{longTerm.numMentee}</Typography>
            </Typography>
          ) : null}
          {adHoc.length > 0 ? (
            <Typography variant="body2" sx={detailSx}>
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
          <Typography variant="body2" sx={detailSx}>
            Language{(mentor.spokenLanguages?.length ?? 0) > 1 ? 's' : ''}:{' '}
            <Typography component="span">
              {mentor.spokenLanguages?.join(', ') || 'N/A'}
            </Typography>
          </Typography>
          {mentor.menteeSection?.idealMentee ? (
            <Typography variant="body2" sx={detailSx}>
              Ideal Mentee:{' '}
              <Typography component="span">
                {mentor.menteeSection?.idealMentee}
              </Typography>
            </Typography>
          ) : null}
          <Typography variant="body2" sx={detailSx}>
            Additional:{' '}
            <Typography component="span">
              {mentor.menteeSection?.additional || 'N/A'}
            </Typography>
          </Typography>
        </TabPanel>
        <TabPanel value={tab} index={2} sx={panelSx}>
          <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1 }}>
            Reviews
          </Typography>
          {mentor.feedbackSection?.feedbacks?.map(
            (feedback: any, index: number) => (
              <Box key={index} sx={{ mb: 2 }}>
                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                  {[...Array(Number(feedback.rating))].map((_, i) => (
                    <StarIcon
                      key={i}
                      sx={{ color: 'primary.main', fontSize: 20 }}
                    />
                  ))}
                </Typography>
                <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                  {feedback.date} - {feedback.type}
                </Typography>
                <Typography variant="body2">{feedback.feedback}</Typography>
                <Typography
                  variant="caption"
                  sx={{ color: 'text.secondary', mt: 1 }}
                >
                  By {feedback.name}
                </Typography>
              </Box>
            ),
          )}
        </TabPanel>
        {/* // this needs a proper example */}
        <TabPanel value={tab} index={3} sx={panelSx}>
          <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1 }}>
            Resources
          </Typography>
          This mentor has not provided any resources yet.
        </TabPanel>
      </Box>
    </Box>
  );
};
