import { Page, Locator, expect } from "@playwright/test";
import { Platform, PlatformDetector } from "./platformDetector";

class ActionLogger {
    private static log(level: string, message: string, context?: any, platform?: Platform): void {
        const timestamp = new Date().toISOString();
        const platformStr = platform ? ` [${platform.toUpperCase()}]` : '';
        const contextStr = context ? ` | ${JSON.stringify(context)}` : '';
        console.log(`[${timestamp}]${platformStr} [${level}] ${message}${contextStr}`);
    }
 
    static info(message: string, context?: any, platform?: Platform): void {
        this.log('INFO', message, context, platform);
    }
 
    static error(message: string, context?: any, platform?: Platform): void {
        this.log('ERROR', message, context, platform);
    }
 
    static warn(message: string, context?: any, platform?: Platform): void {
        this.log('WARN', message, context, platform);
    }
}

class SafeActions {
    private static getPlatform(page?: Page): Platform | undefined {
        return page ? PlatformDetector.detectPlatform(page) : undefined;
    }

    static async click(locator: Locator, description: string, retries = 3, page?: Page): Promise<void> {
        const platform = page ? this.getPlatform(page) : undefined;
        ActionLogger.info(`Attempting to click: ${description}`, { retries }, platform);
        
        for (let i = 0; i < retries; i++) {
            try {
                await locator.waitFor({ state: 'visible', timeout: 10000 });
                await locator.click();
                ActionLogger.info(`Successfully clicked: ${description}`, undefined, platform);
                return;
            } catch (error) {
                ActionLogger.warn(`Click attempt ${i + 1} failed: ${description}`, { error: (error as Error).message }, platform);
                if (i === retries - 1) {
                    ActionLogger.error(`All click attempts failed: ${description}`, { error: (error as Error).message }, platform);
                    throw error;
                }
                await new Promise(resolve => setTimeout(resolve, 1000));
            }
        }
    }
 
    static async fill(locator: Locator, value: string, description: string, retries = 3, page?: Page): Promise<void> {
        const platform = page ? this.getPlatform(page) : undefined;
        ActionLogger.info(`Attempting to fill: ${description}`, { value }, platform);
        
        for (let i = 0; i < retries; i++) {
            try {
                await locator.waitFor({ state: 'visible', timeout: 10000 });
                await locator.clear();
                await locator.fill(value);
                ActionLogger.info(`Successfully filled: ${description}`, undefined, platform);
                return;
            } catch (error) {
                ActionLogger.warn(`Fill attempt ${i + 1} failed: ${description}`, { error: (error as Error).message }, platform);
                if (i === retries - 1) {
                    ActionLogger.error(`All fill attempts failed: ${description}`, { error: (error as Error).message }, platform);
                    throw error;
                }
                await new Promise(resolve => setTimeout(resolve, 1000));
            }
        }
    }
 
    static async getText(locator: Locator, description: string, retries = 3, page?: Page): Promise<string> {
        const platform = page ? this.getPlatform(page) : undefined;
        ActionLogger.info(`Attempting to get text: ${description}`, undefined, platform);
        
        for (let i = 0; i < retries; i++) {
            try {
                await locator.waitFor({ state: 'visible', timeout: 10000 });
                const text = await locator.innerText() || '';
                ActionLogger.info(`Successfully got text: ${description}`, { text }, platform);
                return text;
            } catch (error) {
                ActionLogger.warn(`Get text attempt ${i + 1} failed: ${description}`, { error: (error as Error).message }, platform);
                if (i === retries - 1) {
                    ActionLogger.error(`All get text attempts failed: ${description}`, { error: (error as Error).message }, platform);
                    throw error;
                }
                await new Promise(resolve => setTimeout(resolve, 1000));
            }
        }
        return '';
    }
 
    static async waitForVisible(locator: Locator, description: string, timeout = 30000, page?: Page): Promise<void> {
        const platform = page ? this.getPlatform(page) : undefined;
        ActionLogger.info(`Waiting for element to be visible: ${description}`, { timeout }, platform);
        
        try {
            ActionLogger.info(`Waiting for ${description} to be visible`, { timeout });
            await expect(locator).toBeVisible({ timeout });
            ActionLogger.info(`${description} is now visible`);
        } catch (error) {
            ActionLogger.error(`${description} did not become visible`, { 
                error: error instanceof Error ? error.message : String(error),
                timeout 
            });
            throw error;
        }
    }
 
    static async setFiles(locator: Locator, filePath: string, description: string, retries = 3, page?: Page): Promise<void> {
        const platform = page ? this.getPlatform(page) : undefined;
        ActionLogger.info(`Attempting to upload file: ${description}`, { filePath }, platform);
        
        for (let i = 0; i < retries; i++) {
            try {
                await locator.waitFor({ state: 'attached', timeout: 10000 });
                await locator.setInputFiles(filePath);
                ActionLogger.info(`Successfully uploaded file: ${description}`, undefined, platform);
                return;
            } catch (error) {
                ActionLogger.warn(`File upload attempt ${i + 1} failed: ${description}`, { error: (error as Error).message }, platform);
                if (i === retries - 1) {
                    ActionLogger.error(`All file upload attempts failed: ${description}`, { error: (error as Error).message }, platform);
                    throw error;
                }
                await new Promise(resolve => setTimeout(resolve, 1000));
            }
        }
    }

    static async navigateToURL(page: Page, url: string, description = "navigate to URL", retries = 3): Promise<void> {
        const platform = this.getPlatform(page);
        ActionLogger.info(`Attempting to navigate: ${description}`, { url }, platform);
        
        for (let attempt = 1; attempt <= retries; attempt++) {
            try {
                ActionLogger.info(`Attempting to ${description}`, { attempt, retries, url });

                await page.goto(url);

                // Optional settle time after navigation
                await new Promise(resolve => setTimeout(resolve, 2000));

                ActionLogger.info(`Successfully ${description}`, { url });
                return;

            } catch (error) {
                ActionLogger.warn(`${description} failed on attempt ${attempt}`, {
                    error: error instanceof Error ? error.message : String(error),
                    url
                });

                if (attempt === retries) {
                    ActionLogger.error(`${description} failed after all attempts`, { error, url });
                    throw new Error(`Failed to ${description}: ${error}`);
                }

                // Exponential backoff (same as your upload function)
                await new Promise(resolve => setTimeout(resolve, 1000 * attempt));
            }
        }
    }
}

export { SafeActions, ActionLogger };