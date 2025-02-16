import { Page } from "puppeteer";
import { IInteractable } from "../models/interactable.model";
import { ISingleInteraction } from "./single.interaction";

export abstract class MultipleInteraction<T extends IInteractable> implements ISingleInteraction<T> {
   
    private interactions: ISingleInteraction<T>[];
    public interactable: T;
    public page: Page;

    constructor(interactable: T, page: Page, interactions: ISingleInteraction<T>[]) {
        this.interactions = interactions;
        this.interactable = interactable;
        this.page = page;
    }

    async interact(): Promise<boolean> {
        try {
            for (const interaction of this.interactions) {
                const result = await interaction.interact();
                if (!result) {
                    return false;
                }
            }
            return true;
        } catch (error) {
            console.error("Failed to interact using multiple interactions:", error);
            return false;
        }
    }

    async canInteract(): Promise<{ result: boolean; reason?: string }> {
        for (const interaction of this.interactions) {
            const canInteract = await interaction.canInteract();
            if (!canInteract.result) {
                return canInteract;
            }
        }
        return {
            result: true
        };
    }
}

