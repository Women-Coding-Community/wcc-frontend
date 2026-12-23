import EmailIcon from '@mui/icons-material/Email';
import GitHubIcon from '@mui/icons-material/GitHub';
import InstagramIcon from '@mui/icons-material/Instagram';
import LinkedInIcon from '@mui/icons-material/LinkedIn';
import YouTubeIcon from '@mui/icons-material/YouTube';
import { Box, Typography, Link, Icon, useMediaQuery } from '@mui/material';
import Image from 'next/image';
import React from 'react';

import { GradientBorderDivider } from '@components';
import { trackEvent } from '@utils/analytics';
import { addLineBreakAfterPeriod } from '@utils/helpers';
import { FooterResponse, Network } from '@utils/types';
import theme from 'theme';

import SlackIcon from '../../public/icons/slack-icon.svg';

import { CommunityPartners } from './CommunityPartners';

const iconNetworkMapper = new Map<
  string,
  { label: string; icon: React.ReactNode }
>([
  ['linkedin', { label: 'LinkedIn', icon: <LinkedInIcon fontSize="large" /> }],
  ['github', { label: 'GitHub', icon: <GitHubIcon fontSize="large" /> }],
  [
    'luma',
    {
      label: 'Luma',
      icon: <Image src="/icons/luma-icon.svg" alt="" width={32} height={32} />,
    },
  ],
  ['youtube', { label: 'YouTube', icon: <YouTubeIcon fontSize="large" /> }],
  [
    'instagram',
    { label: 'Instagram', icon: <InstagramIcon fontSize="large" /> },
  ],
  ['slack', { label: 'Slack', icon: <SlackIcon width={32} height={32} /> }],
  ['email', { label: 'Email', icon: <EmailIcon fontSize="large" /> }],
]);

export const Footer = ({
  title,
  subtitle,
  description,
  network,
  link,
  partners,
}: FooterResponse) => {
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const renderSocialNetworkIcon = (network: Network) => {
    const social = iconNetworkMapper.get(network.type);
    if (!social) return null;

    return (
      <a
        href={network.link}
        key={network.type}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={social.label}
        onClick={() =>
          trackEvent('cta_click', {
            cta_name: `social_${network.type}`,
            location: 'footer',
          })
        }
      >
        <Icon
          baseClassName="material-symbols-outlined"
          sx={{
            color: 'primary.dark',
            marginRight: '7px',
            width: '34px',
            height: '34px',
          }}
          fontSize="large"
        >
          {social.icon}
        </Icon>
      </a>
    );
  };

  const descriptionWithCurrentYear = description.replace(
    /© \d{4}/,
    `© ${new Date().getFullYear()}`,
  );
  const modifyFooterDescription: string = addLineBreakAfterPeriod(
    descriptionWithCurrentYear,
  );
  return (
    <>
      <CommunityPartners partners={partners?.items ?? null} />
      <GradientBorderDivider
        height="1rem"
        width="100%"
        gradientColors="linear-gradient(to right, #84B1D0, #FFDEA6, #FFB59D)"
      />
      <Box
        sx={{
          bgcolor: '#F4F0EF',
          py: { xs: 2, md: 5 },
          px: { xs: 2, md: 10, xl: '20%' },
          display: 'flex',
          flexDirection: { xs: 'column', md: 'row' },
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          pb: { xs: 5 },
        }}
      >
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'flex-start',
            mb: { xs: 2, md: 0 },
          }}
        >
          <Image
            src="/logo_white.png"
            alt="Woman Coding Community"
            width={80}
            height={80}
          />

          <p
            style={{ fontSize: isMobile ? '12px' : '14px' }}
            dangerouslySetInnerHTML={{ __html: modifyFooterDescription }}
          />
        </Box>
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'flex-start',
          }}
        >
          <Typography
            sx={{ fontSize: '16px' }}
            color="primary.dark"
            typography={{ fontWeight: '600' }}
          >
            {title}
          </Typography>
          <Typography variant="body1" color="primary.dark">
            {subtitle}
          </Typography>
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'center',
              paddingTop: '0.5rem',
            }}
            key="social-icons-container"
          >
            {network.map((socialMediaNetwork) =>
              renderSocialNetworkIcon(socialMediaNetwork),
            )}
          </Box>
          <Typography
            variant="body1"
            sx={{
              fontSize: '16px',
              fontWeight: 500,
              color: '#000000',
              pt: 2,
            }}
          >
            {link?.title || 'Experiencing Technical Issues?'} <br />
            <Link
              href={
                link?.uri ||
                'https://github.com/Women-Coding-Community/wcc-website/issues'
              }
              target="_blank"
              rel="noopener noreferrer"
              sx={{
                color: 'custom.linkBlue',
                fontSize: '14px',
                fontWeight: 400,
                textDecoration: 'underline',
              }}
            >
              {/* Hardcoded to match Figma #218 and override incomplete BE label */}
              Send us a report on GitHub
            </Link>
          </Typography>
        </Box>
      </Box>
      <style>
        {`
          .slack-icon {
            color: #000;
          }
        `}
      </style>
    </>
  );
};
