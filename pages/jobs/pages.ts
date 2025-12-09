import { Page } from "@playwright/test";
import { JobAction } from "./actions";
import { LocatorManager } from "../../utils/locatorManager";
import { ActionLogger,SafeActions } from "../../utils/actionWrapper";
import { ElementHandler } from "../../handlers/elementHandler";

const DATA_MAPPING = {
    "Mobile Phone Number": "0312345678",
    "Phone": "0312345678",
    "First Name": "John",
    "Last Name": "Doe",
};

type DataKey = keyof typeof DATA_MAPPING;

export class JobPage {
    readonly page: Page;
    readonly jobAction: JobAction;
    readonly elementHandler: ElementHandler;
    private locatorManager: LocatorManager;

    constructor(page: Page) {
        this.page = page;
        this.jobAction = new JobAction(page);
        this.locatorManager = new LocatorManager(page);
        this.elementHandler = new ElementHandler(page);
    }

    async userGoToJobsPage(): Promise<void> {
        ActionLogger.info('Navigating to jobs page', undefined, this.locatorManager.getPlatform());
        await SafeActions.navigateToURL(this.page, '/jobs', "Access to jobs page");
    }

    async userSearchJob(title: string): Promise<void> {
        ActionLogger.info('User searching for job', { title }, this.locatorManager.getPlatform());
        await this.jobAction.searchJob(title);
    }

    async verifyTheApplyToJobDialogVisible(): Promise<void> {
        const requiredFields = await this.jobAction.getRequiredFields();
        const fieldTypes = Object.keys(requiredFields);
        for (let fieldType of fieldTypes) {
            const field = requiredFields[fieldType];
            const keys = Object.keys(field);
            for (let k of keys) {
                await this.elementHandler.waitForVisible(field[k]);
            }
        }
    }

    async makeAllRequiredFieldsEmpty(): Promise<void> {
        ActionLogger.info('Making all required fields empty', undefined, this.locatorManager.getPlatform());
        const requiredFields = await this.jobAction.getRequiredFields();
        const fieldTypes = Object.keys(requiredFields);
        for (let fieldType of fieldTypes) {
            const field = requiredFields[fieldType];
            if (fieldType === "textfields") {
                const keys = Object.keys(field);
                for (let k of keys) {
                    await field[k].fill('');
                }
            } else if (fieldType === "selects") {
                const keys = Object.keys(field);
                for (let k of keys) {
                    await field[k].selectOption({ value: 'Select an option' });
                }
            }
        }
    }

    async userUploadResume(filePath: string): Promise<void> {
        ActionLogger.info('User uploading resume', { filePath }, this.locatorManager.getPlatform());
        await this.jobAction.uploadCvFile(filePath);
    }

    async userClickNextButton(): Promise<void> {
        ActionLogger.info('User clicking next button', undefined, this.locatorManager.getPlatform());
        await this.jobAction.clickNextButton();
    }

    async userSelectEasyApplyFilter(): Promise<void> {
        ActionLogger.info('User selecting easy apply filter', undefined, this.locatorManager.getPlatform());
        await this.jobAction.setEasyApplyButtonIsTrue();
    }

    async userClickEasyApplyButton(): Promise<void> {
        ActionLogger.info('User clicking easy apply button', undefined, this.locatorManager.getPlatform());
        await this.jobAction.clickApplyJobButton();
    }

    async fillInAllRequiredFieldsForApplyJobDialog(): Promise<void> {
        ActionLogger.info('Filling in all required fields for apply job dialog', undefined, this.locatorManager.getPlatform());
        const requiredFields = await this.jobAction.getRequiredFields();
        const fieldTypes = Object.keys(requiredFields);
        for (let fieldType of fieldTypes) {
            const field = requiredFields[fieldType];
            if (fieldType === "textfields") {
                const keys = Object.keys(field);
                for (let k of keys) {
                    await field[k].fill(DATA_MAPPING[k as DataKey] || 'Sample Data');
                }
            }
        }
    }

    async verifyTheErrorMessagesForRequiredFields(): Promise<void> {
        ActionLogger.info('Verifying error messages for required fields', undefined, this.locatorManager.getPlatform());
        await this.jobAction.clickNextButton();
        const requiredFields = await this.jobAction.getRequiredFields();
        for (const fieldType of Object.keys(requiredFields)) {
            const fields = requiredFields[fieldType];
            const keys = Object.keys(fields);

            if (fieldType === "textfields") {
                await this.jobAction.verifyErrorMessageOfTextFields(fields, keys);

            } else if (fieldType === "selects") {
                await this.jobAction.verifyErrorMessageOfSelects(fields, keys);
            }

        }
    }

    async verifyResumeUploadSuccess(uploadedFileName: string): Promise<void> {
        const actualFileName = await this.jobAction.getUploadedFileName();
        if (actualFileName !== uploadedFileName) {
            throw new Error(`Expected ${uploadedFileName}, but got ${actualFileName}`);
        }
        ActionLogger.info('Resume upload success verified', { uploadedFileName }, this.locatorManager.getPlatform());
    }

    async userClickReviewApplicationButton(): Promise<void> {
        ActionLogger.info('User clicking review application button', undefined, this.locatorManager.getPlatform());
        await this.jobAction.clickReviewApplicationButton();
    }

    async verifyJobApplicationSuccess(): Promise<void> {
        ActionLogger.info('Verifying job application success', undefined, this.locatorManager.getPlatform());
        await this.jobAction.submitApplicationShouldBeVisible();
    }

    async verifyRequireResumeMessage(message: string): Promise<void> {
        ActionLogger.info('Verifying require resume message', { message }, this.locatorManager.getPlatform());
        await this.jobAction.requireresumeMessageShouldBeVisible(message);
    }

    async verifyMessageUploadResumeInvalid(message: string): Promise<void> {
        ActionLogger.info('Verifying invalid resume upload message', { message }, this.locatorManager.getPlatform());
        await this.jobAction.messageUploadResumeInvalidShouldBeVisible(message);
    }

    async verifyRemoveDocument(): Promise<void> {
        ActionLogger.info('Verifying remove document', undefined, this.locatorManager.getPlatform());
        await this.jobAction.clearDocumentButtonShouldBeVisible();
    }

    async userClickJobTitle(job: string): Promise<void> {
        ActionLogger.info('User clicking job title', { job }, this.locatorManager.getPlatform());
        await this.jobAction.selectJob(job);
    }
}