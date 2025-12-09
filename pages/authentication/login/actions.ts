import { Page } from "@playwright/test";
import { LocatorManager } from "../../../utils/locatorManager";
import { SafeActions, ActionLogger } from "../../../utils/actionWrapper";

export class LoginActions {
    private page: Page;
    private locatorManager: LocatorManager;

    constructor(page: Page) {
        this.page = page;
        this.locatorManager = new LocatorManager(page);
    }

    async clickLoginWithEmail(): Promise<void> {
        // Handle mobile menu if needed
        if (this.locatorManager.isMobile()) {
            try {
                const menuToggle = this.locatorManager.getLoginLocator('menuToggle');
                if (await menuToggle.isVisible({ timeout: 2000 })) {
                    await SafeActions.click(menuToggle, 'Mobile menu toggle', 3, this.page);
                }
            } catch {
                // Menu toggle doesn't exist or not visible, continue
            }
        }

        const loginButton = this.locatorManager.getLoginLocator('loginWithEmailButton');
        await SafeActions.click(loginButton, 'Login with email button', 3, this.page);
    }

    async enterEmail(email: string): Promise<void> {
        const emailInput = this.locatorManager.getLoginLocator('emailInput');
        await SafeActions.fill(emailInput, email, 'Email input', 3, this.page);
    }

    async enterPassword(password: string): Promise<void> {
        const passwordInput = this.locatorManager.getLoginLocator('passwordInput');
        await SafeActions.fill(passwordInput, password, 'Password input', 3, this.page);
    }

    async clickSignInButton(): Promise<void> {
        const signInButton = this.locatorManager.getLoginLocator('signInButton');
        await SafeActions.click(signInButton, 'Sign in button', 3, this.page);
    }

    async checkLoginFormVisible(): Promise<boolean> {
        try {
            const loginForm = this.locatorManager.getLoginLocator('loginForm');
            await SafeActions.waitForVisible(loginForm, 'Login form', 10000, this.page);
            return true;
        } catch {
            return false;
        }
    }
}