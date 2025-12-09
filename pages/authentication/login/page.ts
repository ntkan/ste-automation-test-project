import { Page } from "@playwright/test";
import { LoginActions } from "./actions";
import { LocatorManager } from "../../../utils/locatorManager";
import { ActionLogger } from "../../../utils/actionWrapper";

export class LoginPage {
    readonly page: Page;
    readonly loginActions: LoginActions;
    private locatorManager: LocatorManager;

    constructor(page: Page) {
        this.page = page;
        this.loginActions = new LoginActions(page);
        this.locatorManager = new LocatorManager(page);
    }

    async userSelectLoginWithEmailOption(): Promise<void> {
        ActionLogger.info('Selecting login with email option', undefined, this.locatorManager.getPlatform());
        await this.loginActions.clickLoginWithEmail();
    }

    async userLoginByEmail(email: string, password: string): Promise<void> {
        ActionLogger.info('Starting login process', { email }, this.locatorManager.getPlatform());
        
        const isLoginFormVisible = await this.loginActions.checkLoginFormVisible();
        await this.userEnterCredentials(email, password);
        await this.userSubmitLogin();
        
        // Platform-specific storage state
        // const platform = this.locatorManager.getPlatform();
        // const storagePath = `storage-${platform}.json`;
        // await this.page.context().storageState({ path: storagePath });
        
        // ActionLogger.info('Login ccompleted and storage state saved', { storagePath }, platform);
    }

    async userSubmitLogin(): Promise<void> {
        ActionLogger.info('Submitting login', undefined, this.locatorManager.getPlatform());
        await this.loginActions.clickSignInButton();
    }

    async userEnterCredentials(email: string, password: string): Promise<void> {
        ActionLogger.info('Entering credentials', { email }, this.locatorManager.getPlatform());
        await this.loginActions.enterEmail(email);
        await this.loginActions.enterPassword(password);
    }
}