import { Page } from "puppeteer";
import { IInteractable } from "../models/interactable.model";

export interface ISingleInteraction<T extends IInteractable> {
    interactable: T;
    page: Page;
    interact: () => Promise<boolean>;
    canInteract: () => Promise<{
        result: boolean;
        reason?: string;
    }>;
}

