import { ElementHandle } from "puppeteer";

export interface IInteractable {

    handle: ElementHandle<HTMLElement>
    shouldInteractWith: () => Promise<{
        result: boolean;
        reason?: string;
    }>
    markAsInteracted: () => Promise<void>
}