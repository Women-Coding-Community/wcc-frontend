import { DateRange } from '@mui/icons-material';
import LaunchIcon from '@mui/icons-material/Launch';
import {
  Box,
  Grid,
  Link as MuiLink,
  Typography,
  useMediaQuery,
} from '@mui/material';
import Image from 'next/image';

import theme from '../theme';
import { trackEvent } from '../utils/analytics';
import { formatEventType } from '../utils/helpers';
import {
  FormattedImage,
  HostProfile,
  Image as ImageType,
  Link,
  SpeakerProfile,
} from '../utils/types';

import { LinkButton } from './LinkButton';

interface EventCardProps {
  title: string;
  speaker?: SpeakerProfile;
  host?: HostProfile;
  date: string;
  description: string;
  link: Link;
  images: (FormattedImage | ImageType)[];
  type: string;
}

interface EventPersonProps {
  role: string;
  profile?: SpeakerProfile | HostProfile;
  testId: string;
}

const EventPerson = ({ role, profile, testId }: EventPersonProps) => {
  if (!profile?.label) {
    return null;
  }

  return (
    <Typography
      variant="body2"
      data-testid={testId}
      fontSize={14}
      fontWeight={400}
      lineHeight={1.4}
    >
      {`${role}: `}
      {profile.uri ? (
        <MuiLink
          href={profile.uri}
          target="_blank"
          rel="noopener noreferrer"
          color="inherit"
          underline="always"
        >
          {profile.label}
        </MuiLink>
      ) : (
        profile.label
      )}
    </Typography>
  );
};

export const EventCard = ({
  title,
  speaker,
  host,
  date,
  description,
  link,
  images,
  type,
}: EventCardProps) => {
  const isMobile = useMediaQuery(theme.breakpoints.down(544));

  return (
    <Grid
      container
      data-testid="event-card"
      sx={{
        maxWidth: isMobile ? '362px' : '544px',
        margin: '0 auto',
        padding: isMobile ? '24px' : '32px',
        backgroundColor: '#226488',
        color: '#FFFFFF',
        borderRadius: 3,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        minHeight: isMobile ? 'auto' : '400px',
      }}
    >
      <Box sx={{ flexGrow: 1 }}>
        <Box
          sx={{
            display: 'flex',
            flexDirection: isMobile ? 'column-reverse' : 'row-reverse',
            gap: isMobile ? '18px' : '24px',
            alignItems: 'flex-start',
          }}
        >
          <Box
            sx={{
              position: 'relative',
              minWidth: isMobile ? '100%' : 220,
              minHeight: isMobile ? 180 : 120,
              overflow: 'hidden',
              borderRadius: '.6rem',
              marginLeft: isMobile ? 0 : '0.5rem',
              marginBottom: isMobile ? '1rem' : 0,
            }}
          >
            <Image
              src={images[0].path}
              alt={images[0].alt}
              data-testid="event-card-image"
              fill
              style={{
                objectFit: 'cover',
                objectPosition: 'top',
              }}
              priority
            />
          </Box>

          <Box>
            <Typography
              variant="caption"
              component="label"
              data-testid="event-card-type"
              sx={{
                display: 'inline-block',
                padding: '6px 12px',
                borderRadius: '8px',
                border: '1px solid white',
                color: 'white',
                fontSize: '0.68rem',
                fontWeight: 500,
                lineHeight: 1.4,
              }}
            >
              {formatEventType(type)}
            </Typography>
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
                margin: '15px 0 7px',
              }}
            >
              <DateRange width="20px" height="20px" />
              <Typography
                variant="body2"
                fontSize={12}
                data-testid="event-card-date"
                fontWeight={500}
                lineHeight={1.3}
              >
                {date}
              </Typography>
            </Box>
            <Typography
              variant="h5"
              data-testid="event-card-title"
              fontSize={24}
              lineHeight={1.3}
              fontWeight={400}
              marginBottom="7px"
            >
              {title}
            </Typography>
            <EventPerson role="Host" profile={host} testId="event-card-host" />
            <EventPerson
              role="Speaker"
              profile={speaker}
              testId="event-card-speaker"
            />
          </Box>
        </Box>

        <Box>
          <Typography
            variant="body1"
            data-testid="event-card-description"
            fontSize={16}
            fontWeight={400}
            lineHeight={1.5}
            margin="20px 0"
          >
            {description}
          </Typography>
        </Box>
      </Box>
      <Box sx={{ marginTop: 'auto' }}>
        <LinkButton
          href={link.uri}
          reversed
          data-testid="event-card-cta"
          onClick={() =>
            trackEvent('event_click', {
              event_title: title,
              event_type: type,
            })
          }
        >
          {link.label}{' '}
          <LaunchIcon sx={{ paddingLeft: '5px', fontSize: '16px' }} />
        </LinkButton>
      </Box>
    </Grid>
  );
};
