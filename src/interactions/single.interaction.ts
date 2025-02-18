import { Page } from "puppeteer";
import { IInteractable } from "../models";

export interface ISingleInteraction<T extends IInteractable> {
    interactable: T;
    page: Page;
    interact: () => Promise<boolean>;
    canInteract: () => Promise<boolean>;
}

