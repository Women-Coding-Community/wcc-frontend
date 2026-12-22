import { expect } from '@playwright/test';
import { test } from '@utils/fixtures';

test.describe('Validate Mentor Registration Form', () => {
  test.beforeEach(async ({ basePage, mentorRegistrationPage }) => {
    await basePage.navigateToPath('/mentorship/mentor-registration');

    await mentorRegistrationPage.fillBasicInfo();
    await mentorRegistrationPage.goToNextStep();
    await expect(mentorRegistrationPage.stepIndicator(2)).toBeVisible();

    await mentorRegistrationPage.fillSkills();
    await mentorRegistrationPage.goToNextStep();
    await expect(mentorRegistrationPage.stepIndicator(3)).toBeVisible();
  });

  test('MREG-001: Step 3 requires at least one technical area', async ({
    mentorRegistrationPage,
  }) => {
    await mentorRegistrationPage.goToNextStep();

    await expect(mentorRegistrationPage.technicalAreaError).toBeVisible();
    await expect(mentorRegistrationPage.stepIndicator(3)).toBeVisible();
  });

  test('MREG-002: Step 4 requires at least one mentorship focus area', async ({
    mentorRegistrationPage,
  }) => {
    await mentorRegistrationPage.selectFirstTechnicalArea();
    await mentorRegistrationPage.goToNextStep();
    await expect(mentorRegistrationPage.stepIndicator(4)).toBeVisible();

    await mentorRegistrationPage.goToNextStep();

    await expect(mentorRegistrationPage.focusAreaError).toBeVisible();
    await expect(mentorRegistrationPage.stepIndicator(4)).toBeVisible();
  });
});
