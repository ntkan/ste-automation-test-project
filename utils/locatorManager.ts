import { Page, Locator } from "@playwright/test";
import { Platform, PlatformDetector } from "./platformDetector";
import { WebLoginLocators } from "../locators/web/login";
import { MobileLoginLocators } from "../locators/mobile/login";
import { WebJobsLocators } from "../locators/web/jobs";
import { MobileJobsLocators } from "../locators/mobile/jobs";

export class LocatorManager {
  private page: Page;
  private platform: Platform;

  constructor(page: Page) {
    this.page = page;
    this.platform = PlatformDetector.detectPlatform(page);
  }

  getLoginLocators() {
    return this.platform === Platform.WEB ? WebLoginLocators : MobileLoginLocators;
  }

  getJobsLocators() {
    return this.platform === Platform.WEB ? WebJobsLocators : MobileJobsLocators;
  }

  getLoginLocator(element: keyof typeof WebLoginLocators): Locator {
    const locators = this.getLoginLocators();
    const selector = locators[element as keyof typeof locators];
    if (!selector) {
      throw new Error(`Login locator '${element}' not found for ${this.platform}`);
    }
    return this.page.locator(selector);
  }

  getJobsLocator(element: keyof typeof WebJobsLocators, dynamicValue?: string): Locator {
    const locators = this.getJobsLocators();
    let selector = locators[element as keyof typeof locators];
    
    if (!selector) {
      throw new Error(`Jobs locator '${element}' not found for ${this.platform}`);
    }

    if (dynamicValue && selector.includes('{dynamic}')) {
      selector = selector.replace('{dynamic}', dynamicValue);
    }

    return this.page.locator(selector);
  }

  isMobile(): boolean {
    return this.platform === Platform.MOBILE;
  }

  isWeb(): boolean {
    return this.platform === Platform.WEB;
  }

  getPlatform(): Platform {
    return this.platform;
  }
}