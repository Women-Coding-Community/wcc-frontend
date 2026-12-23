import { Locator, Page, test } from '@playwright/test';

import { BasePage } from '@pages/base.page';

export class MentorRegistrationPage extends BasePage {
  // Step 1: Basic info
  readonly fullNameInput: Locator;
  readonly emailInput: Locator;
  readonly slackNameInput: Locator;
  readonly countrySelect: Locator;
  readonly cityInput: Locator;
  readonly positionInput: Locator;
  readonly companyNameInput: Locator;
  readonly longTermCheckbox: Locator;
  readonly maxMenteesSelect: Locator;
  readonly calendlyInput: Locator;
  readonly menteeExpectationsInput: Locator;
  readonly openToAllGendersRadio: Locator;

  // Step 2: Skills
  readonly languagesSelect: Locator;
  readonly yearsExperienceInput: Locator;
  readonly bioInput: Locator;
  readonly mentoringTopicsInput: Locator;

  // Step 3: Technical areas
  readonly firstTechnicalAreaSelect: Locator;

  // Shared
  readonly nextButton: Locator;
  readonly options: Locator;
  readonly stepIndicator: (step: number) => Locator;
  readonly technicalAreaError: Locator;
  readonly focusAreaError: Locator;

  constructor(page: Page) {
    super(page);

    this.fullNameInput = page.getByPlaceholder('Jane Doe');
    this.emailInput = page.getByPlaceholder('jane@example.com');
    this.slackNameInput = page.getByPlaceholder('@jane');
    this.countrySelect = page.getByRole('combobox', { name: /Country/ });
    this.cityInput = page.getByRole('textbox', { name: 'City' });
    // These fields have no label or placeholder linked to the input, so they
    // are targeted by the name attribute set by react-hook-form's register().
    this.positionInput = page.locator('input[name="position"]');
    this.companyNameInput = page.locator('input[name="companyName"]');
    this.longTermCheckbox = page.getByRole('checkbox', {
      name: 'Long-Term Format',
    });
    // Second dropdown on step 1 (after Country), shown once Long-Term is ticked.
    this.maxMenteesSelect = page.getByRole('combobox').nth(1);
    this.calendlyInput = page.getByPlaceholder('https://calendly.com/yourname');
    this.menteeExpectationsInput = page.locator(
      'textarea[name="menteeExpectations"]',
    );
    this.openToAllGendersRadio = page.getByRole('radio', {
      name: 'Yes, open to mentoring people of all genders',
    });

    // Only dropdown and only number input on step 2.
    this.languagesSelect = page.getByRole('combobox').first();
    this.yearsExperienceInput = page.getByRole('spinbutton');
    this.bioInput = page.locator('textarea[name="bio"]');
    this.mentoringTopicsInput = page.locator(
      'textarea[name="mentorshipFocus"]',
    );

    this.firstTechnicalAreaSelect = page.getByRole('combobox').first();

    this.nextButton = page.getByRole('button', { name: 'Next' });
    this.options = page.getByRole('option');
    this.stepIndicator = (step: number) =>
      page.getByText(`Step ${step} of 5`, { exact: true });
    this.technicalAreaError = page.getByText(
      'Please select at least one technical area',
      { exact: true },
    );
    this.focusAreaError = page.getByText(
      'Please select at least one mentorship focus area',
      { exact: true },
    );
  }

  async fillBasicInfo() {
    await test.step('Fill step 1: basic info', async () => {
      await this.fullNameInput.fill('Jane Doe');
      await this.emailInput.fill('jane@example.com');
      await this.slackNameInput.fill('@jane');
      await this.countrySelect.click();
      // Option 0 is the "Select a country" placeholder, so pick the first real country.
      await this.options.nth(1).click();
      await this.cityInput.fill('London');
      await this.positionInput.fill('Software Engineer');
      await this.companyNameInput.fill('Tech Co');
      await this.longTermCheckbox.check();
      await this.maxMenteesSelect.click();
      await this.options.first().click();
      await this.calendlyInput.fill('https://calendly.com/janedoe');
      await this.menteeExpectationsInput.fill(
        'Eager to learn, proactive and open to feedback.',
      );
      await this.openToAllGendersRadio.check();
    });
  }

  async fillSkills() {
    await test.step('Fill step 2: skills', async () => {
      await this.languagesSelect.click();
      await this.options.first().click();
      await this.page.keyboard.press('Escape');
      await this.yearsExperienceInput.fill('5');
      await this.bioInput.fill(
        'Software engineer with five years of experience building web applications, mentoring junior developers and leading frontend projects.',
      );
      await this.mentoringTopicsInput.fill(
        'Resume review, interview preparation',
      );
    });
  }

  async selectFirstTechnicalArea() {
    await test.step('Select a proficiency level for one technical area', async () => {
      await this.firstTechnicalAreaSelect.click();
      // Option 0 is "Not Applicable", so pick the first real level.
      await this.options.nth(1).click();
    });
  }

  async goToNextStep() {
    await this.clickElement(this.nextButton);
  }
}
