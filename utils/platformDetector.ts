import { Page } from "@playwright/test";

export enum Platform {
  WEB = 'web',
  MOBILE = 'mobile'
}

export class PlatformDetector {
  static detectPlatform(page: Page): Platform {
    const viewport = page.viewportSize();
    return viewport && viewport.width <= 768 ? Platform.MOBILE : Platform.WEB;
  }
}