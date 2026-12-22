import { test as base } from '@playwright/test';

import { BasePage } from '@pages/base.page';
import { HomePage } from '@pages/home.page';
import { MentorRegistrationPage } from '@pages/mentorRegistration.page';
import { MentorshipPage } from '@pages/mentorship.page';

// Declare the types of your fixtures.
type PageObjectFixtures = {
  basePage: BasePage;
  homePage: HomePage;
  mentorshipPage: MentorshipPage;
  mentorRegistrationPage: MentorRegistrationPage;
};

export const test = base.extend<PageObjectFixtures>({
  basePage: async ({ page }, use) => {
    const basePage = new BasePage(page);
    await use(basePage);
  },
  homePage: async ({ page }, use) => {
    const homePage = new HomePage(page);
    await use(homePage);
  },
  mentorshipPage: async ({ page }, use) => {
    const mentorshipPage = new MentorshipPage(page);
    await use(mentorshipPage);
  },
  mentorRegistrationPage: async ({ page }, use) => {
    const mentorRegistrationPage = new MentorRegistrationPage(page);
    await use(mentorRegistrationPage);
  },
});
