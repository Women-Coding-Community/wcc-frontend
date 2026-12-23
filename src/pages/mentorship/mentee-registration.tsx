import { zodResolver } from '@hookform/resolvers/zod';
import {
  Alert,
  Box,
  Button,
  Container,
  Paper,
  Stack,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import NextLink from 'next/link';
import { useRouter } from 'next/router';
import React, { useEffect, useRef, useState } from 'react';
import {
  FieldErrors,
  FieldPath,
  FormProvider,
  UseFormReturn,
  useForm,
} from 'react-hook-form';

import { BreadCrumbsDynamic } from '@components';
import {
  adhocMenteeFormDefaultValues,
  menteeFormDefaultValues,
  menteeFormSchema,
  MenteeFormData,
} from '@schemas/menteeSchema';
import { trackEvent } from '@utils/analytics';
import MenteeStep1BasicInfo from 'components/mentorship/MenteeStep1BasicInfo';
import MenteeStep2Skills from 'components/mentorship/MenteeStep2Skills';
import MenteeStep3Applications from 'components/mentorship/MenteeStep3Applications';
import { MentorOption } from 'components/mentorship/MentorApplicationCard';
import RegistrationClosed from 'components/mentorship/RegistrationClosed';

const TOTAL_STEPS = 3;

type CurrentCycle = {
  registrationOpen: boolean;
  mentorshipType: string;
};

const fetchCurrentCycle = async (): Promise<CurrentCycle | null> => {
  try {
    const response = await fetch('/api/current-cycle');
    if (!response.ok) {
      return null;
    }
    return await response.json();
  } catch {
    return null;
  }
};

const postMenteeRegistration = async (
  payload: unknown,
): Promise<string | null> => {
  try {
    const response = await fetch('/api/mentee-registration', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!response.ok) {
      const body = await response.json().catch(() => null);
      return (
        body?.message ??
        body?.error ??
        'Something went wrong. Please try again.'
      );
    }
    return null;
  } catch {
    return 'Network error. Please check your connection and try again.';
  }
};

const STEP_FIELDS: Record<number, FieldPath<MenteeFormData>[]> = {
  1: [
    'fullName',
    'email',
    'slackDisplayName',
    'country',
    'city',
    'position',
    'companyName',
    'linkedInProfile',
    'availableHsMonth',
  ],
  2: [
    'skills.yearsExperience',
    'skills.areas',
    'skills.languages',
    'skills.mentorshipFocus',
    'spokenLanguages',
    'bio',
  ],
};

const getStepValidator = (
  step: number,
  formMethods: UseFormReturn<MenteeFormData>,
): Promise<boolean> => {
  const fields = STEP_FIELDS[step];
  if (!fields) return Promise.resolve(true);
  return formMethods.trigger(fields);
};

const getStepErrorFields = (
  step: number,
  formMethods: UseFormReturn<MenteeFormData>,
): string => {
  const fields = STEP_FIELDS[step] ?? [];
  return fields
    .filter((field) => Boolean(formMethods.getFieldState(field).error))
    .join(',');
};

// NOSONAR
const MenteeRegistrationPage = () => {
  const { isReady, query } = useRouter();
  const linkedMentorId = query.id;
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [cycleLoading, setCycleLoading] = useState(true);
  const [registrationOpen, setRegistrationOpen] = useState(false);
  const [isAdhoc, setIsAdhoc] = useState(false);

  const formMethods = useForm<MenteeFormData>({
    resolver: zodResolver(menteeFormSchema),
    defaultValues: menteeFormDefaultValues,
    mode: 'onChange',
  });

  useEffect(() => {
    fetchCurrentCycle()
      .then((cycle) => {
        const adhoc = cycle?.mentorshipType === 'Ad-Hoc';
        setRegistrationOpen(cycle?.registrationOpen === true);
        setIsAdhoc(adhoc);
        formMethods.reset(
          adhoc ? adhocMenteeFormDefaultValues : menteeFormDefaultValues,
        );
        setCycleLoading(false);
      })
      .catch(() => setCycleLoading(false));
  }, [formMethods]);

  const [activeStep, setActiveStep] = useState(1);
  const [mentors, setMentors] = useState<MentorOption[]>([]);
  const hasInitializedMentor = useRef(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!registrationOpen) return;
    const mentorshipTypeParam = isAdhoc ? 'Ad-Hoc' : 'Long-Term';
    fetch(`/api/mentors?mentorshipTypes=${mentorshipTypeParam}`)
      .then((res) => res.json())
      .then((data) => {
        const mentorList: MentorOption[] = (data.mentors ?? data ?? []).map(
          (m: { id: number; fullName: string; position?: string }) => ({
            id: m.id,
            fullName: m.fullName,
            position: m.position,
          }),
        );
        setMentors(mentorList);
      })
      .catch(() => {
        // silently fall back to empty list — user can still submit if API is down
      });
  }, [registrationOpen, isAdhoc]);

  useEffect(() => {
    if (
      !isReady ||
      !registrationOpen ||
      mentors.length === 0 ||
      hasInitializedMentor.current
    ) {
      return;
    }
    hasInitializedMentor.current = true;

    // The link supplies an initial preference; later edits belong to the user.
    if (
      typeof linkedMentorId !== 'string' ||
      formMethods.getValues('applications').length > 0
    ) {
      return;
    }
    const mentor = mentors.find((m) => String(m.id) === linkedMentorId);
    if (!mentor) return;

    formMethods.setValue('applications', [
      {
        mentorId: mentor.id,
        priorityOrder: 1,
        whyMentor: '',
        applicationMessage: '',
      },
    ]);
  }, [isReady, linkedMentorId, registrationOpen, mentors, formMethods]);

  useEffect(() => {
    if (cycleLoading) return;
    if (!registrationOpen) {
      trackEvent('registration_closed_view', { form_type: 'mentee' });
      return;
    }
    trackEvent('registration_step_view', {
      form_type: 'mentee',
      step_number: activeStep,
      mentorship_type: isAdhoc ? 'AD_HOC' : 'LONG_TERM',
    });
  }, [cycleLoading, registrationOpen, activeStep, isAdhoc]);

  const handleNext = async () => {
    const isValid = await getStepValidator(activeStep, formMethods);
    if (!isValid) {
      const errorFields = getStepErrorFields(activeStep, formMethods);
      trackEvent('registration_validation_error', {
        form_type: 'mentee',
        step_number: activeStep,
        error_fields: errorFields || undefined,
      });
      return;
    }
    if (activeStep < TOTAL_STEPS) {
      setActiveStep((prev) => prev + 1);
      window.scrollTo(0, 0);
    }
  };

  const handleBack = () => {
    if (activeStep > 1) {
      setActiveStep((prev) => prev - 1);
      window.scrollTo(0, 0);
    }
  };

  const onInvalid = (errors: FieldErrors<MenteeFormData>) => {
    const errorFields = Object.keys(errors).join(',');
    trackEvent('registration_validation_error', {
      form_type: 'mentee',
      step_number: activeStep,
      error_fields: errorFields || undefined,
    });
    setSubmitError('Please fix the highlighted errors before submission.');
    window.scrollTo(0, 0);
  };

  const onSubmit = async (data: MenteeFormData) => {
    setSubmitError(null);

    const networkLinks = [...(data.network ?? [])];
    if (data.linkedInProfile) {
      networkLinks.push({
        type: 'LINKEDIN' as const,
        link: data.linkedInProfile,
      });
    }

    const payload = {
      mentee: {
        fullName: data.fullName,
        position: data.position,
        email: data.email,
        slackDisplayName: data.slackDisplayName,
        country: data.country ?? { countryCode: '', countryName: '' },
        city: data.city,
        companyName: data.companyName,
        pronouns: data.pronouns ?? '',

        isWomen: data.isWomen,
        images: [],
        network: networkLinks,
        skills: data.skills,
        spokenLanguages: data.spokenLanguages,
        bio: data.bio,
        availableHsMonth: data.availableHsMonth,
      },
      mentorshipType: data.mentorshipType,
      applications: data.applications.map((app, idx) => ({
        mentorId: app.mentorId,
        priorityOrder: app.priorityOrder ?? idx + 1,
        whyMentor: app.whyMentor,
        applicationMessage: app.applicationMessage ?? '',
      })),
    };

    const error = await postMenteeRegistration(payload);
    if (error) {
      trackEvent('mentee_registration_submit', {
        mentorship_type: data.mentorshipType,
        status: 'error',
      });
      setSubmitError(error);
      return;
    }
    trackEvent('mentee_registration_submit', {
      mentorship_type: data.mentorshipType,
      status: 'success',
    });
    setSubmitted(true);
    window.scrollTo(0, 0);
  };

  return (
    <>
      <BreadCrumbsDynamic />
      <FormProvider {...formMethods}>
        <Box
          sx={{
            minHeight: '100vh',
            bgcolor: 'custom.lightBlue',
            position: 'relative',
            overflow: 'hidden',
            pb: 8,
          }}
        >
          <Container
            maxWidth={false}
            sx={{
              position: 'relative',
              zIndex: 1,
              pt: { xs: 4, sm: 6, md: 8 },
              px: { xs: 2, sm: 3 },
              maxWidth: isMobile ? '100%' : theme.custom?.innerBox?.maxWidth,
              margin: '0 auto',
              ...(registrationOpen
                ? {
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    minHeight: '70vh',
                  }
                : {}),
            }}
          >
            <Box
              component="img"
              src="/mentee-form-bg.png"
              alt=""
              aria-hidden
              sx={{
                position: 'absolute',
                top: 0,
                right: 0,
                height: { xs: '180px', sm: '240px', md: '320px' },
                width: 'auto',
                zIndex: -1,
                opacity: 0.6,
                pointerEvents: 'none',
              }}
            />

            <Paper
              elevation={3}
              sx={{
                p: { xs: 3, sm: 4, md: 5 },
                borderRadius: 2,
                width: '100%',
                maxWidth: { xs: '100%', sm: '600px', md: '744px' },
                mx: 'auto',
                bgcolor: 'white',
              }}
            >
              {cycleLoading && (
                <Box
                  sx={{
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    minHeight: 200,
                  }}
                >
                  <span>Loading...</span>
                </Box>
              )}
              {!cycleLoading && !registrationOpen && <RegistrationClosed />}
              {registrationOpen && submitted && (
                <Box sx={{ textAlign: 'center', py: 4 }}>
                  <Typography variant="h5" gutterBottom fontWeight={600}>
                    Application submitted!
                  </Typography>
                  <Typography
                    variant="body1"
                    color="text.secondary"
                    sx={{ mb: 3 }}
                  >
                    {isAdhoc
                      ? 'Thank you for applying to our ad-hoc mentorship programme. We will review your application and get back to you soon.'
                      : 'Thank you for applying to our mentorship programme. We will review your application and get back to you soon.'}
                  </Typography>
                  <Button
                    variant="contained"
                    component={NextLink}
                    href="/mentorship"
                  >
                    Back to Mentorship
                  </Button>
                </Box>
              )}
              {registrationOpen && !submitted && (
                <>
                  {/* Progress */}
                  <Typography
                    variant="body2"
                    align="center"
                    sx={{ mb: 2, color: 'text.secondary' }}
                  >
                    Step {activeStep} of {TOTAL_STEPS}
                  </Typography>
                  <Box
                    sx={{
                      width: '100%',
                      height: 6,
                      bgcolor: '#E5E5E5',
                      borderRadius: 3,
                      mb: 5,
                      overflow: 'hidden',
                    }}
                  >
                    <Box
                      sx={{
                        width: `${(activeStep / TOTAL_STEPS) * 100}%`,
                        height: '100%',
                        bgcolor: 'primary.main',
                        borderRadius: 3,
                        transition: 'width 0.3s ease',
                      }}
                    />
                  </Box>

                  {/* Step content */}
                  <Box>
                    {activeStep === 1 && (
                      <MenteeStep1BasicInfo isAdhoc={isAdhoc} />
                    )}
                    {activeStep === 2 && (
                      <MenteeStep2Skills isAdhoc={isAdhoc} />
                    )}
                    {activeStep === 3 && (
                      <MenteeStep3Applications mentors={mentors} />
                    )}
                  </Box>

                  {/* Error alert */}
                  {submitError && (
                    <Alert
                      severity="error"
                      onClose={() => setSubmitError(null)}
                      sx={{ mt: 3 }}
                    >
                      {submitError}
                    </Alert>
                  )}

                  {/* Navigation */}
                  <Stack
                    direction="row"
                    justifyContent="space-between"
                    mt={3}
                    spacing={2}
                  >
                    <Button
                      variant="outlined"
                      disabled={activeStep === 1}
                      onClick={handleBack}
                      sx={{ px: { xs: 2.5, md: 3.5 }, py: 1 }}
                    >
                      Back
                    </Button>

                    {activeStep === TOTAL_STEPS ? (
                      <Button
                        variant="contained"
                        color="success"
                        disabled={formMethods.formState.isSubmitting}
                        onClick={formMethods.handleSubmit(onSubmit, onInvalid)}
                        sx={{ px: { xs: 2.5, md: 3.5 }, py: 1 }}
                      >
                        {formMethods.formState.isSubmitting
                          ? 'Submitting…'
                          : 'Submit Application'}
                      </Button>
                    ) : (
                      <Button
                        variant="contained"
                        onClick={handleNext}
                        sx={{ px: { xs: 2.5, md: 3.5 }, py: 1 }}
                      >
                        Next
                      </Button>
                    )}
                  </Stack>

                  {/* Code of conduct note */}
                  {activeStep === 1 && (
                    <Box sx={{ mt: 4 }}>
                      <Typography variant="body2" color="text.secondary">
                        By submitting, you agree to our{' '}
                        <NextLink
                          href="/mentorship/code-of-conduct"
                          style={{
                            color: 'inherit',
                            textDecoration: 'underline',
                          }}
                        >
                          Mentee Code of Conduct
                        </NextLink>
                        .
                      </Typography>
                    </Box>
                  )}
                </>
              )}
            </Paper>
          </Container>
        </Box>
      </FormProvider>
    </>
  );
};

export default MenteeRegistrationPage;
