import { ElementHandle } from "puppeteer";

export interface IInteractable {

    handle: ElementHandle<HTMLElement>
    shouldInteractWith: () => Promise<boolean>
    markAsInteracted: () => Promise<void>
}