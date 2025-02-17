import { Browser, Page } from "puppeteer";

export interface IOperator {
    operate: (page: Page, browser: Browser) => Promise<void>;
}