/* eslint-disable no-unused-vars */
/* eslint-disable unused-imports/no-unused-vars */

import { createTheme } from '@mui/material/styles';
import type { CSSProperties } from 'react';

const COLORS = {
  lightBlue: '#C7E7FF',
  lightOrange: '#FFDEA6',
  lightPink: '#FFDBD0',
  softGray: '#F4F0EF',
  linkBlue: '#1A4B66',
  outline: '#71787E',
  peach: '#FFB59D',
  steelBlue: '#507C99',
} as const;

declare module '@mui/material/styles' {
  interface Theme {
    customBannerHeights: {
      mobile: string;
      tablet: string;
      desktop: string;
    };
    custom: {
      containerBox: {
        display: string;
        flexDirection: string;
        alignItems: string;
        justifyContent: string;
        width: string;
        padding: string;
      };
      innerBox: {
        width: string;
        maxWidth: string;
        margin: string;
        display: string;
        flexDirection: string;
        alignItems: string;
      };
      groupCard: {
        width: string;
        maxWidth: string;
        height: string;
        borderRadius: number;
        typography: {
          title: {
            fontSize: string;
            fontWeight: number;
            lineHeight: string;
          };
          description: {
            fontSize: string;
            fontWeight: number;
            lineHeight: string;
          };
          metadata: {
            fontSize: string;
            fontWeight: number;
            lineHeight: string;
          };
        };
      };
    };
  }

  interface ThemeOptions {
    customBannerHeights?: {
      mobile?: string;
      tablet?: string;
      desktop?: string;
    };
    containerBox?: {
      display?: string;
      flexDirection?: string;
      alignItems?: string;
      justifyContent?: string;
      width?: string;
      backgroundColor?: string;
      padding?: string;
    };
  }
  interface Palette {
    custom: {
      softGray: string;
      lightBlue: string;
      lightOrange: string;
      studyGroupCardColors: string[];
      linkBlue: string;
      outline: string;
      peach: string;
      steelBlue: string;
    };
  }
  interface PaletteOptions {
    custom?: {
      softGray?: string;
      lightBlue?: string;
      lightOrange?: string;
      studyGroupCardColors?: string[];
      linkBlue?: string;
      outline?: string;
      peach?: string;
      steelBlue?: string;
    };
  }

  interface TypographyVariants {
    outlineButton: CSSProperties;
    outlineButtonSmall: CSSProperties;
    linkButtonContained: CSSProperties;
    linkButtonContainedSmall: CSSProperties;
  }

  interface TypographyVariantsOptions {
    outlineButton?: CSSProperties;
    outlineButtonSmall?: CSSProperties;
    linkButtonContained?: CSSProperties;
    linkButtonContainedSmall?: CSSProperties;
  }
}

declare module '@mui/material/Typography' {
  interface TypographyPropsVariantOverrides {
    outlineButton: true;
    outlineButtonSmall: true;
    linkButtonContained: true;
    linkButtonContainedSmall: true;
  }
}

const theme = createTheme({
  breakpoints: {
    values: {
      xs: 0,
      sm: 600,
      md: 900,
      lg: 1200,
      xl: 1536,
    },
  },
  customBannerHeights: {
    mobile: '100vw',
    tablet: '80vw',
    desktop: '617.14px',
  },

  typography: {
    button: {
      textTransform: 'none',
      fontSize: '0.875rem',
      color: 'rgba(34, 100, 136, 1)',
    },
    body1: {
      fontSize: '14px',
      '@media (min-width:600px)': {
        fontSize: '16px',
      },
    },
    body2: {
      fontSize: '12px',
      lineHeight: 1.2,
      fontWeight: 400,
      '@media (min-width:600px)': {
        fontSize: '14px',
      },
    },
    h1: {
      fontSize: '6rem',
      '@media (min-width:600px)': {
        fontSize: '6rem',
      },
    },
    h2: {
      fontSize: '3rem',
      lineHeight: 1.2,
      fontWeight: 600,
      '@media (min-width:600px)': {
        fontSize: '3.5rem',
      },
    },
    h3: {
      fontSize: '2rem',
      fontWeight: 600,
      lineHeight: 1.2,
      '@media (min-width:600px)': {
        fontSize: '2.8rem',
      },
    },
    h4: {
      fontSize: '2rem',
      lineHeight: 1.2,
      '@media (min-width:600px)': {
        fontSize: '2.125rem',
      },
    },
    h5: {
      fontSize: '1.5rem',
      lineHeight: 1.5,
      fontWeight: 400,
    },
    h6: {
      fontSize: '1.1rem',
      lineHeight: 1.5,
      fontWeight: 600,
      '@media (min-width:600px)': {
        fontSize: '1.1rem',
      },
    },
    subtitle1: {
      fontSize: '1rem',
      fontWeight: 600,
      lineHeight: 1.5,
      '@media (min-width:600px)': {
        fontSize: '16px',
      },
    },
    subtitle2: {
      fontSize: '0.875rem',
      fontWeight: 600,
      lineHeight: 1.5,
      '@media (min-width:600px)': {
        fontSize: '16px',
      },
    },
    overline: {
      fontSize: '0.75rem',
      fontWeight: 600,
      textTransform: 'uppercase',
      lineHeight: 1.2,
    },
    caption: {
      fontSize: '0.75rem',
      fontWeight: 400,
      textTransform: 'none',
      lineHeight: 1.2,
    },

    outlineButton: {
      fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
      fontWeight: 500,
      fontSize: '0.875rem',
      lineHeight: '20px',
      letterSpacing: '0.1px',
      textTransform: 'none',
    },
    outlineButtonSmall: {
      fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
      fontWeight: 500,
      fontSize: '0.8rem',
      lineHeight: '20px',
      letterSpacing: '0.1px',
      textTransform: 'none',
    },
    linkButtonContained: {
      fontWeight: 600,
      fontSize: '1rem',
      textTransform: 'none',
    },
    linkButtonContainedSmall: {
      fontWeight: 600,
      fontSize: '0.8rem',
      textTransform: 'none',
    },

    fontWeightBold: 600,
    fontWeightMedium: 400,
  },
  palette: {
    primary: {
      main: '#226488',
      dark: '#1b1919',
      light: '#F6FAFE',
    },
    secondary: {
      main: '#dc004e',
      light: COLORS.lightPink,
    },
    custom: {
      softGray: COLORS.softGray,
      lightBlue: COLORS.lightBlue,
      lightOrange: COLORS.lightOrange,
      studyGroupCardColors: [
        COLORS.lightBlue,
        COLORS.lightOrange,
        COLORS.lightPink,
        COLORS.softGray,
      ],
      linkBlue: COLORS.linkBlue,
      outline: COLORS.outline,
      peach: COLORS.peach,
      steelBlue: COLORS.steelBlue,
    },
    text: {
      primary: '#1b1919',
    },
  },
  components: {
    MuiIcon: {
      defaultProps: {
        baseClassName: 'material-symbols-outlined',
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
        },
      },
    },
  },
});

theme.custom = {
  containerBox: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    padding: '3rem 1.5rem',
  },
  innerBox: {
    width: '100%',
    maxWidth: '1127px',
    margin: '0 auto',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
  },
  groupCard: {
    width: '100%',
    maxWidth: '360px',
    height: '340px',
    borderRadius: 3,
    typography: {
      title: {
        fontSize: '22px',
        fontWeight: 500,
        lineHeight: '28px',
      },
      description: {
        fontSize: '16px',
        fontWeight: 400,
        lineHeight: '24px',
      },
      metadata: {
        fontSize: '14px',
        fontWeight: 400,
        lineHeight: '20px',
      },
    },
  },
};

export default theme;
