import { Box, Typography, Grid, useMediaQuery } from '@mui/material';
import Image from 'next/image';
import React from 'react';

import { GradientBorderDivider, LinkButton } from '@components';

import theme from '../theme';
import { LandingPageResponse } from '../utils/types';

const IMAGE_WIDTH = 647;
const IMAGE_HEIGHT = 374;
const IMAGE_RADIUS = '4px';
const BACKDROP_OFFSET = { 
  mobile: { x: 18, y: 14 }, 
  desktop: 25 
};

interface HeroProps {
  title: string;
  subtitle: string;
  images: LandingPageResponse['heroSection']['images'];
}

export const Hero: React.FC<HeroProps> = ({ title, subtitle, images }) => {
  const isMobile = useMediaQuery(theme.breakpoints.down(750));

  const image = images.find(
    (img) =>
      (isMobile && img.type === 'mobile') ||
      (!isMobile && img.type === 'desktop'),
  );
  const selectedImage = image ?? images[0];

  return (
    <>
      <Grid
        container
        data-testid="hero-container"
        spacing={0}
        justifyContent="center"
        alignItems="center"
        sx={{
          padding: '21px 16px 48px 16px',
          maxWidth: isMobile ? '100%' : '1128px',
          margin: '0 auto',
        }}
        direction={isMobile ? 'column' : 'row'}
      >
        <Grid item xs={12} sm={5} style={{ padding: 0, margin: 0 }}>
          <Box
            textAlign={isMobile ? 'center' : 'left'}
            marginRight={isMobile ? '' : '52px'}
          >
            <Typography variant="h2" color={theme.palette.primary.main}>
              {title}
            </Typography>
            <GradientBorderDivider
              height="0.5rem"
              width="100px"
              margin={isMobile ? '12px auto 16px' : '29px 23px auto 0'}
              gradientColors="linear-gradient(to right, #84B1D0, #FFDEA6, #FFB59D)"
            />
            <Typography
              variant="h4"
              color={theme.palette.primary.dark}
              sx={{
                marginY: 2,
              }}
            >
              {subtitle}
            </Typography>
            <LinkButton
              href="https://join.slack.com/t/womencodingcommunity/shared_invite/zt-2hpjwpx7l-rgceYBIWp6pCiwc0hVsX8A"
              outlined
            >
              Join our Slack
            </LinkButton>
          </Box>
        </Grid>
        <Grid item xs={12} sm={7} style={{ padding: 0, margin: 0 }}>
          <Box
            data-testid="hero-image-wrapper"
            sx={{
              position: 'relative',
              maxWidth: `${IMAGE_WIDTH + BACKDROP_OFFSET.desktop}px`,
              paddingRight: {
                xs: `${BACKDROP_OFFSET.mobile.x}px`,
                sm: `${BACKDROP_OFFSET.desktop}px`,
              },
              paddingBottom: {
                xs: `${BACKDROP_OFFSET.mobile.y}px`,
                sm: `${BACKDROP_OFFSET.desktop}px`,
              },
            }}
          >
            <Box
              aria-hidden="true"
              data-testid="hero-image-backdrop"
              sx={{
                position: 'absolute',
                top: {
                  xs: `${BACKDROP_OFFSET.mobile.y}px`,
                  sm: `${BACKDROP_OFFSET.desktop}px`,
                },
                left: {
                  xs: `${BACKDROP_OFFSET.mobile.x}px`,
                  sm: `${BACKDROP_OFFSET.desktop}px`,
                },
                right: 0,
                bottom: 0,
                backgroundColor: theme.palette.custom.peach,
                borderRadius: IMAGE_RADIUS,
                zIndex: 0,
              }}
            />
            <Box
              data-testid="hero-image-frame"
              sx={{
                position: 'relative',
                zIndex: 1,
                borderRadius: IMAGE_RADIUS,
                overflow: 'hidden',
                lineHeight: 0,
                '&::after': {
                  content: '""',
                  position: 'absolute',
                  inset: 0,
                  background: `linear-gradient(to right, ${theme.palette.custom.steelBlue}, ${theme.palette.custom.peach})`,
                  opacity: 0.7,
                  pointerEvents: 'none',
                },
              }}
            >
              <Image
                src={selectedImage.path}
                alt={selectedImage.alt}
                width={IMAGE_WIDTH}
                height={IMAGE_HEIGHT}
                style={{ width: '100%', height: 'auto' }}
                priority
              />
            </Box>
          </Box>
        </Grid>
      </Grid>
    </>
  );
};
