# STE Automation Project
A comprehensive test automation framework built with **Playwright** and **TypeScript** for cross-platform testing (Web & Mobile). This project follows the **Page Object Model (POM)** pattern and provides robust, maintainable test automation solutions.
## Table of Contents
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Configuration](#configuration)
- [Understanding the Code Structure](#understanding-the-code-structure)
- [Running Tests](#running-tests)
- [Common Operations](#common-operations)
- [Understanding Logs](#understanding-logs)
- [Debugging](#debugging)

## Project Structure
```
ste-automation-project/
├── pages/                          # Page Object Model files
│   ├── authentication/
│   ├── authentication/
│   │   └── login/
│   │       ├── page.ts             # Login page class
│   │       └── actions.ts          # Login actions
│   └── jobs/
│       ├── pages.ts                # Job pages class
│       └── actions.ts              # Job actions
├── tests/                          # Test files
│   └── jobs/
│       └── apply.spec.ts           # Job application tests
├── utils/                          # Utility classes
│   ├── locatorWrapper.ts           # Locator handler
│   ├── platformDetector.ts         # Platform detector handler
│   └── actionWrapper.ts            # Safe actions & logging
├── resources/                      # Test data & files
│   └── sample-files/
│       └── sample-resume.pdf       # Test files
├── .env                            # Environment variables
├── playwright.config.ts            # Playwright configuration
├── package.json                    # Dependencies
└── README.md                       # This file
```
## Prerequisites
Before you start, make sure you have:
- **Node.js** (version 16 or higher) - [Download here](https://nodejs.org/)
- **npm** or **yarn** package manager
- **Git** - [Download here](https://git-scm.com/)
- **VS Code** (recommended) - [Download here](https://code.visualstudio.com/)
## Installation
1. **Clone the repository**
```bash
git clone <repository-url>
cd ste-automation-project
```
2. **Install dependencies**
```bash
npm install
```
3. **Install Playwright browsers**
```bash
npx playwright install
```
4. **Create environment file**
```bash
cp .env.example .env
```
## Configuration
### **Environment Variables**
Create a `.env` file in the root directory:
```env
# Login credentials
UI_LOGIN_USERNAME=your_email@example.com
UI_LOGIN_PASSWORD=your_password
# Base URLs
BASE_URL_WEB=https://your-web-app.com
BASE_URL_MOBILE=https://your-mobile-app.com
# Test configuration
TEST_TIMEOUT=30000
RETRY_COUNT=3
```
### **Playwright Configuration**
The `playwright.config.ts` file contains browser and test configurations:
```typescript
// Example configuration for different platforms
projects: [
{
name: 'chromium-web',
use: { ...devices['Desktop Chrome'] }
},
{
name: 'chromium-mobile', 
use: { ...devices['iPhone 12'] }
}
]
```
## Understanding the Code Structure
### **Page Objects**
Page objects represent web pages and contain methods to interact with page elements.
```typescript
// pages/authentication/login/page.ts
export class LoginPage {
readonly page: Page;
readonly loginActions: LoginActions;
constructor(page: Page) {
this.page = page;
this.loginActions = new LoginActions(page);
}
async userLoginByEmail(email: string, password: string): Promise<void> {
// Login implementation
}
}
```
### **Actions**
Action classes contain the actual element interactions and locators.
```typescript
// pages/authentication/login/actions.ts
export class LoginActions {
private page: Page;
async enterEmail(email: string): Promise<void> {
await this.page.locator('#email-input').fill(email);
}
}
```
### **Utils**
Utility classes provide reusable functionality across the project.
```typescript
// utils/actionWrapper.ts
class SafeActions {
static async click(locator: Locator, description: string): Promise<void> {
// Safe click with retry logic and logging
}
}
```
### **Tests**
Test files contain the actual test cases using Playwright's test framework.
```typescript
// tests/jobs/apply.spec.ts
test('Verify that user can apply job successfully', async ({ page }) => {
const jobPage = new JobPage(page);
await jobPage.userSearchJob('Software Engineer');
// Test implementation
});
```
## Running Tests
### **Basic Commands**
```bash
# Run all tests
npm test
# Open default report
npm run report:open
```
### **Running Specific Tests**
```bash
# Run specific test file
npx playwright test tests/jobs/apply.spec.ts
# Run tests with specific tag
npx playwright test --grep "@apply_1_001"
# Run tests for specific browser
npx playwright test --project=chromium-web
```
### **Cross-Platform Testing**
```bash
# Run on web browsers
npx playwright test --project=chromium-web
# Run on mobile browsers
npx playwright test --project=chromium-mobile
# Run on all platforms
npx playwright test
```
## Common Operations
### **Login Operations**
```typescript
// Basic login
const loginPage = new LoginPage(page);
await loginPage.userSelectLoginWithEmailOption();
await loginPage.userLoginByEmail(email, password);
// Check if login form is visible
const isVisible = await loginPage.loginActions.checkLoginFormVisible();
```
### **Job Application Operations**
```typescript
// Search and apply for a job
const jobPage = new JobPage(page);
await jobPage.userSearchJob('Software Engineer');
await jobPage.userSelectEasyApplyFilter();
await jobPage.userClickEasyApplyButton();
// Upload resume
await jobPage.userUploadResume('/path/to/resume.pdf');
await jobPage.verifyResumeUploadSuccess('resume.pdf');
```
## Understanding Logs
The framework provides detailed logging for debugging:
```
[2024-01-15T10:30:00.000Z] [INFO] Starting test: Verify that user can apply job successfully
[2024-01-15T10:30:01.000Z] [INFO] Attempting to click: Apply job button | {"retries":3}
[2024-01-15T10:30:02.000Z] [INFO] Successfully clicked: Apply job button
[2024-01-15T10:30:03.000Z] [INFO] Attempting to fill: Email input | {"value":"test@example.com"}
[2024-01-15T10:30:04.000Z] [ERROR] All click attempts failed: Submit button | {"error":"Element not found"}
```
**Log Levels:**
- `WEB`: General information and operations
- `MOBILE`: General information and operations
- `INFO`: General information and successful operations
- `WARN`: Warnings and retry attempts
- `ERROR`: Failures and errors
## Debugging
### **Debug Mode**
```bash
# Run in debug mode
npx playwright test --debug
# Run specific test in debug mode
npx playwright test tests/jobs/apply.spec.ts --debug
```
### **Screenshots and Videos**
```bash
# Take screenshot on failure
npx playwright test --screenshot=only-on-failure
# Record video
npx playwright test --video=retain-on-failure
```
### **Console Logs**
Check the detailed logs in the console output to understand what's happening during test execution.