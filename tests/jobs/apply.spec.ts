import { test } from "@playwright/test";
import { JobPage } from "../../pages/jobs/pages";
import { LoginPage } from "../../pages/authentication/login/page";
import { LocatorManager } from "../../utils/locatorManager";
import { ActionLogger } from "../../utils/actionWrapper";
import dotenv from 'dotenv';
import path from 'path';

dotenv.config();

// Test data configuration
const TEST_DATA = {
    searchTerm: 'Quality Analyst (Manual/Automation Tester - QA QC)',
    resumeFiles: {
        valid: 'sample-resume.pdf',
        oversized: 'sample-resume-2mb.pdf'
    },
    errorMessages: {
        oversizedFile: "Please upload a smaller file (2 MB or less). Change file",
        requireMessage: "A resume is required"
    }
};

test.describe('Job Tests', { tag: ['@jobs', '@apply'] }, () => {
    let jobPage: JobPage;
    let loginPage: LoginPage;
    let locatorManager: LocatorManager;

    test.beforeEach(async ({ page }, testInfo) => {
        jobPage = new JobPage(page);
        loginPage = new LoginPage(page);
        locatorManager = new LocatorManager(page);

        // Log platform information
        const platform = locatorManager.getPlatform();
        ActionLogger.info(`Starting test: ${testInfo.title}`, { platform }, platform);

        await jobPage.userGoToJobsPage();
        // await loginPage.userLoginByEmail(process.env.UI_LOGIN_USERNAME as string, process.env.UI_LOGIN_PASSWORD as string);
    });

    const performJobSearch = async () => {
        await jobPage.userSearchJob(TEST_DATA.searchTerm);
        await jobPage.userSelectEasyApplyFilter();
        await jobPage.userClickJobTitle(TEST_DATA.searchTerm);
        await jobPage.userClickEasyApplyButton();
        await jobPage.verifyTheApplyToJobDialogVisible();
    };

    test('Verify that user cannot apply job if missing required fields', { tag: ["@apply_1_001"] }, async () => {
        const platform = locatorManager.getPlatform();
        ActionLogger.info('Testing required field validation', undefined, platform);

        await performJobSearch();
        await jobPage.makeAllRequiredFieldsEmpty();
        await jobPage.verifyTheErrorMessagesForRequiredFields();

        ActionLogger.info('Required field validation completed', undefined, platform);
    });

    test('Verify that user can apply job successfully', { tag: ["@apply_1_002"] }, async ({ page }) => {
        const platform = locatorManager.getPlatform();
        ActionLogger.info('Testing successful job application', undefined, platform);

        await performJobSearch();
        await jobPage.fillInAllRequiredFieldsForApplyJobDialog();
        await jobPage.userClickNextButton();
        
        const filePath = path.resolve(process.cwd(), 'resources', 'sample-files', TEST_DATA.resumeFiles.valid);
        await jobPage.userUploadResume(filePath);
        await jobPage.verifyResumeUploadSuccess(TEST_DATA.resumeFiles.valid);
        await jobPage.userClickReviewApplicationButton();
        await jobPage.verifyJobApplicationSuccess();

        ActionLogger.info('Successful job application completed', undefined, platform);
    });

    test('Verify the error should appear if submit apply that resume is empty', { tag: ["@apply_1_003"] }, async ({ page }) => {
        const platform = locatorManager.getPlatform();
        ActionLogger.info('Testing empty resume validation', undefined, platform);

        await performJobSearch();
        await jobPage.fillInAllRequiredFieldsForApplyJobDialog();
        await jobPage.userClickNextButton();
        await jobPage.userClickReviewApplicationButton();
        await jobPage.verifyRequireResumeMessage(TEST_DATA.errorMessages.requireMessage);

        ActionLogger.info('Empty resume validation completed', undefined, platform);
    });

    test('Verify the error should appear if update resume more than 2MB', { tag: ["@apply_1_004"] }, async ({ page }) => {
        const platform = locatorManager.getPlatform();
        ActionLogger.info('Testing oversized file validation', undefined, platform);

        await performJobSearch();
        await jobPage.fillInAllRequiredFieldsForApplyJobDialog();
        await jobPage.userClickNextButton();
        
        const filePath = path.resolve(process.cwd(), 'resources', 'sample-files', TEST_DATA.resumeFiles.oversized);
        await jobPage.userUploadResume(filePath);
        await jobPage.verifyResumeUploadSuccess(TEST_DATA.resumeFiles.oversized);
        await jobPage.verifyMessageUploadResumeInvalid(TEST_DATA.errorMessages.oversizedFile);
        await jobPage.verifyRemoveDocument();

        ActionLogger.info('Oversized file validation completed', undefined, platform);
    });
});