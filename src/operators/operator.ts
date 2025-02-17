import { Browser, Page } from "puppeteer";

export type OperatorOptions = {
    numOfInteractables: number;
}

export interface IOperator {
    operate: (page: Page, browser: Browser, opts: OperatorOptions) => Promise<void>;
}