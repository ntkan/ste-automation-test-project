import { Page, Locator } from "@playwright/test";
import { LocatorManager } from "../../utils/locatorManager";
import { SafeActions, ActionLogger } from "../../utils/actionWrapper";
import { SelectHandler } from "../../handlers/selectHandler";
import { ElementHandler } from "../../handlers/elementHandler";


const ERROR_MESSAGES: Record<string, string> = {
    'Mobile phone number': 'Enter a valid phone number',
    'Phone': 'Enter a valid phone number',
};

type ErrorKey = keyof typeof ERROR_MESSAGES;

export class JobAction {
    readonly page: Page;
    readonly selectHandler: SelectHandler;
    readonly elementHandler: ElementHandler;
    private locatorManager: LocatorManager;

    constructor(page: Page) {
        this.page = page;
        this.locatorManager = new LocatorManager(page);
        this.selectHandler = new SelectHandler(page);
        this.elementHandler = new ElementHandler(page);
    }

    async searchJob(title: string): Promise<void> {
        const searchInput = this.locatorManager.getJobsLocator('searchInput');
        await SafeActions.fill(searchInput, title, `Search job: ${title}`, 3, this.page);
        ActionLogger.info('Job search executed', { title }, this.locatorManager.getPlatform());
        
        await this.page.keyboard.press('Enter');
        await this.page.waitForLoadState('networkidle', { timeout: 30000 }).catch(() => {
            ActionLogger.warn('Page did not reach networkidle state');
        });
        
        ActionLogger.info('Job search completed', { title });
    }

    async clickApplyJobButton(): Promise<void> {
        try {
            const selectedJobTopCard = this.locatorManager.getJobsLocator('jobDetailTopCard');
            const applyButton = selectedJobTopCard.locator( this.locatorManager.getJobsLocator('applyButton'));
            await SafeActions.click(applyButton, 'click apply button');
        } catch (error) {
            ActionLogger.error(`Failed to click apply job button`, { error });
        }
    }

    async getRequiredFields(): Promise<Record<string, Record<string, Locator>>> {
        ActionLogger.info('Getting required fields', undefined, this.locatorManager.getPlatform());
        const applyDialog = this.locatorManager.getJobsLocator('applyJobDialog');
        await this.elementHandler.waitUntilHasChildElements(applyDialog, "//input");
        await this.elementHandler.waitUntilHasChildElements(applyDialog, "//select");
        
        const requiredTextfields: Locator[] = await this.locatorManager.getJobsLocator('applyJobDialog').locator("//input").all();
        const requiredSelects: Locator[] = await this.locatorManager.getJobsLocator('applyJobDialog').locator("//select").all();
        const requiredFields: Record<string, Record<string, Locator>> = {};
        const requiredTFs: Record<string, Locator> = {};
        const requiredSLs: Record<string, Locator> = {};
        
        // Process text fields with error handling
        for (let i = 0; i < requiredTextfields.length; i++) {
            try {
                const textfield = requiredTextfields[i];
                const label = await textfield.locator("xpath=preceding-sibling::label").innerText();
                const isRequired = await textfield.getAttribute("required");
                if (isRequired !== null) {
                    requiredTFs[label] = textfield;
                    ActionLogger.info('Found required text field', { label });
                }
            } catch (error) {
                ActionLogger.warn(`Failed to process text field ${i}`, { error });
            }
        }
        requiredFields["textfields"] = requiredTFs;
 
        // Process select fields with error handling
        for (let i = 0; i < requiredSelects.length; i++) {
            try {
                const select = requiredSelects[i];
                const label = await select.locator("xpath=preceding-sibling::label").locator('span').first().innerText();
                const isRequired = await select.getAttribute("required");
                if (isRequired !== null) {
                    requiredSLs[label] = select;
                    ActionLogger.info('Found required select field', { label });
                }
            } catch (error) {
                ActionLogger.warn(`Failed to process select field ${i}`, { error });
            }
        }
        requiredFields["selects"] = requiredSLs;
        
        ActionLogger.info('Required fields extraction completed', {
            textFields: Object.keys(requiredTFs).length,
            selectFields: Object.keys(requiredSLs).length
        });
        
        return requiredFields;
    }

    async verifyErrorMessageOfTextFields(
        fields: Record<string, any>,
        keys: string[]
    ): Promise<void> {
        ActionLogger.info('Verifying error messages for text fields', { keys }, this.locatorManager.getPlatform());
        if (keys.length === 0) {
            ActionLogger.error('No required text fields found to verify');
            throw new Error("No required text fields found to verify error messages.");
        }
       
        for (const key of keys) {
            try {
                const expectedMessage = ERROR_MESSAGES[key] || "";
                const errorElement = fields[key].locator("xpath=/../../following-sibling::div");
               
                await SafeActions.waitForVisible(errorElement, `error message for ${key}`, 30000);
                const errorText = await errorElement.innerText();
 
                if (!errorText.includes(expectedMessage)) {
                    ActionLogger.error('Error message mismatch', {
                        field: key,
                        expected: expectedMessage,
                        actual: errorText
                    });
                    throw new Error(
                        `Expected error "${expectedMessage}" for field "${key}", but got "${errorText}".`
                    );
                }
               
                ActionLogger.info('Error message verified', { field: key, message: expectedMessage });
            } catch (error) {
                ActionLogger.error(`Failed to verify error for field ${key}`, { error });
                throw error;
            }
        }
    }

    async verifyErrorMessageOfSelects(
        fields: Record<string, any>,
        keys: string[]
    ): Promise<void> {
        ActionLogger.info('Verifying error messages for select fields', { keys }, this.locatorManager.getPlatform());
        if (keys.length === 0) {
            ActionLogger.error('No required select fields found to verify');
            throw new Error("No required text fields found to verify error messages.");
        }
       
        for (const key of keys) {
            try {
                const errorElement = fields[key].locator("xpath=following-sibling::div").first();
                const expectedMessage = "Please enter a valid answer";
               
                await SafeActions.waitForVisible(errorElement, `error message for select ${key}`, 3);
                const errorText = await errorElement.innerText();
 
                if (!errorText.includes(expectedMessage)) {
                    ActionLogger.error('Select error message mismatch', {
                        field: key,
                        expected: expectedMessage,
                        actual: errorText
                    });
                    throw new Error(
                        `Expected error "${expectedMessage}" for select "${key}", but got "${errorText}".`
                    );
                }
               
                ActionLogger.info('Select error message verified', { field: key });
            } catch (error) {
                ActionLogger.error(`Failed to verify select error for field ${key}`, { error });
                throw error;
            }
        }
    }

    async clickReviewApplicationButton(): Promise<void> {
        const reviewButton = this.locatorManager.getJobsLocator('reviewApplicationButton');
        await SafeActions.click(reviewButton, 'Review application button', 3, this.page);
    }

    async uploadCvFile(filePath: string): Promise<void> {
        const uploadButton = this.locatorManager.getJobsLocator('uploadResumeInput');
        await SafeActions.setFiles(uploadButton, filePath, `Upload CV: ${filePath}`, 3, this.page);
    }

    async messageUploadResumeInvalidShouldBeVisible(message: string): Promise<void> {
        const invalidResumeMessage = this.locatorManager.getJobsLocator('invalidResumeMessage');
        await SafeActions.waitForVisible(invalidResumeMessage, `Resume invalid message: ${message}`, 10000, this.page);

        const actualMessage = await invalidResumeMessage.innerText();
        if (actualMessage !== message) {
            ActionLogger.error('Invalid resume message mismatch', { expected: message, actual: actualMessage });
            throw new Error(`Expected message "${message}", but got "${actualMessage}"`);
        }
        
        ActionLogger.info('Invalid resume message verified', { message });
    }

    async requireresumeMessageShouldBeVisible(message: string): Promise<void> {
        const requireresumeMessage = this.locatorManager.getJobsLocator('requireresumeMessage')
        await SafeActions.waitForVisible(requireresumeMessage, 'require resume message');
        
        const actualMessage = await requireresumeMessage.innerText();
        if (actualMessage !== message) {
            ActionLogger.error('Invalid resume message mismatch', { expected: message, actual: actualMessage });
            throw new Error(`Expected message "${message}", but got "${actualMessage}"`);
        }
        
        ActionLogger.info('Require resume message verified', { message });
    }

    async reviewApplicationButtonShouldBeVisible(): Promise<void> {
        const reviewButton = this.locatorManager.getJobsLocator('reviewApplicationButton');
        await SafeActions.waitForVisible(reviewButton, 'Review application button', 10000, this.page);
    }

    async reviewApplicationButtonShouldNotBeVisible(): Promise<void> {
        const reviewButton = this.locatorManager.getJobsLocator('reviewApplicationButton');
        try {
            await reviewButton.waitFor({ state: 'hidden', timeout: 5000 });
            ActionLogger.info('Review application button is not visible', undefined, this.locatorManager.getPlatform());
        } catch {
            throw new Error('Review application button is still visible');
        }
    }

    async getUploadedFileName(): Promise<string> {
        const fileNameElement = this.locatorManager.getJobsLocator('uploadedFileName');
        return await SafeActions.getText(fileNameElement, 'Uploaded file name', 3, this.page);
    }

    async submitApplicationShouldBeVisible(): Promise<void> {
        const submitButton = this.locatorManager.getJobsLocator('submitApplicationButton');
        await SafeActions.waitForVisible(submitButton, 'Submit application button', 10000, this.page);
    }

    async clickNextButton(): Promise<void> {
        const nextButton = this.locatorManager.getJobsLocator('nextButton');
        await SafeActions.click(nextButton, 'Next button', 3, this.page);
    }

    async setEasyApplyButtonIsTrue(): Promise<void> {
        const filterButton = this.locatorManager.getJobsLocator('filterButton');
        await SafeActions.waitForVisible(filterButton, 'All Filter button');
        await SafeActions.click(filterButton, 'click filter button');
        await SafeActions.click(this.locatorManager.getJobsLocator('enableEasyApplyButton'), 'enable easy apply toggled');
        await SafeActions.click(this.locatorManager.getJobsLocator('applyFilterButton'), 'click button to show result');
    }

    async selectJob(job: string): Promise<void> {
        ActionLogger.info('Selecting job', { job }, this.locatorManager.getPlatform());
        await SafeActions.waitForVisible(this.locatorManager.getJobsLocator('jobTitle', job), 'job title');
        const jobTitle = this.locatorManager.getJobsLocator('jobTitle', job);
        await SafeActions.waitForVisible(jobTitle, 'job title');
        
        const actualMessage = await jobTitle.innerText();
        if (actualMessage !== job) {
            ActionLogger.error('Invalid job name', { expected: job, actual: actualMessage });
            throw new Error(`Expected message "${job}", but got "${actualMessage}"`);
        }
        
        await SafeActions.click(this.locatorManager.getJobsLocator('jobTitle', job), 'click job title');
    }

    async clearDocumentButtonShouldBeVisible(): Promise<void> {
        const clearButton = this.locatorManager.getJobsLocator('removeDocument');
        await SafeActions.waitForVisible(clearButton, 'Clear document button', 10000, this.page);
    }
}