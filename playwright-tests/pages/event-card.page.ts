import { expect, Locator, Page } from '@playwright/test';
import { BasePage } from '@pages/base.page';

export class EventCard extends BasePage {
  readonly card: Locator;

  constructor(page: Page, card: Locator) {
    super(page);
    this.card = card;
  }

  async verifyCardStructure(): Promise<void> {
    await expect(this.card).toBeVisible();

    // Event type label (e.g., "In person", "Online", "Hybrid")
    const eventType = this.card.getByTestId('event-card-type');
    await expect(eventType).toHaveText(/^(In person|Online|Hybrid)$/);
    await expect(eventType).not.toContainText(/meetup/i);

    // Date format example: "Thu, May 30, 2024, 8:00 PM CEST - 9:30 PM CEST"
    // Pattern: DayAbbr + content + Year(4 digits) + content + time
    const eventDate = this.card.getByTestId('event-card-date');
    await expect(eventDate).toHaveText(
      /[A-Za-z]{3}.{0,20}\d{4}.{0,10}\d{1,2}:\d{2}/,
    );

    const eventTitle = this.card.getByTestId('event-card-title');
    await expect(eventTitle).not.toBeEmpty();

    // Host and speaker lines are optional, but a card shows at least one
    const eventSpeaker = this.card.getByTestId('event-card-speaker');
    const eventHost = this.card.getByTestId('event-card-host');
    const speakerCount = await eventSpeaker.count();
    const hostCount = await eventHost.count();
    expect(speakerCount + hostCount).toBeGreaterThan(0);
    if (speakerCount > 0) {
      await expect(eventSpeaker).toHaveText(/^Speaker:/);
    }
    if (hostCount > 0) {
      await expect(eventHost).toHaveText(/^Host:/);
    }

    const eventDescription = this.card.getByTestId('event-card-description');
    await expect(eventDescription).not.toBeEmpty();

    const eventImage = this.card.getByTestId('event-card-image');
    await expect(eventImage).toBeVisible();

    const eventCTA = this.card.getByTestId('event-card-cta');
    await expect(eventCTA).not.toBeEmpty();
  }

  /**
   * Clicks CTA button and waits for new page to open
   * @returns The new page that was opened
   */
  async clickCtaAndWaitForNewPage(): Promise<Page> {
    const ctaButton = this.card.getByTestId('event-card-cta');
    const [newPage] = await Promise.all([
      this.page.context().waitForEvent('page'),
      ctaButton.click(),
    ]);
    await newPage.waitForLoadState();
    return newPage;
  }
}

// Represents the Events section container on the home page
export class EventsSection extends BasePage {
  readonly section: Locator;

  constructor(page: Page, section: Locator) {
    super(page);
    this.section = section;
  }

  /**
   * Gets an EventCard instance by index
   * @param index - Zero-based index of the event card
   */
  getEventCard(index: number): EventCard {
    const cards = this.section.getByTestId('event-card');
    return new EventCard(this.page, cards.nth(index));
  }

  /**
   * Gets an EventCard by matching title text
   * @param titleText - The event title to search for
   */
  getEventCardByTitle(titleText: string): EventCard {
    const card = this.section
      .getByTestId('event-card')
      .filter({
        has: this.page
          .getByTestId('event-card-title')
          .filter({ hasText: titleText }),
      })
      .first();
    return new EventCard(this.page, card);
  }

  async verifySectionVisible(): Promise<void> {
    const sectionTitle = this.section.getByTestId('events-section-title');
    const viewAllLink = this.section.getByTestId('events-view-all-link');

    await expect(this.section).toBeVisible();
    await expect(sectionTitle).toBeVisible();
    await expect(viewAllLink).toBeVisible();
  }

  async clickViewAllEventsLink(): Promise<void> {
    const viewAllLink = this.section.getByTestId('events-view-all-link');
    await viewAllLink.click();
  }
}
