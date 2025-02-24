import { ElementHandle, Page } from "puppeteer";
import { SuggestedProfile } from "../models";
import { ISingleInteraction } from "./single.interaction";
import logger from "../config/logger";
import { interactionLogger } from "../utils/interaction.logger";

export class SuggestedProfileFollowInteraction implements ISingleInteraction<SuggestedProfile> {
    interactable: SuggestedProfile;
    page: Page;

    constructor(profile: SuggestedProfile, page: Page) {
        this.interactable = profile;
        this.page = page;
    }

    async interact(): Promise<boolean> {
        try {
            logger.info(`Following profile ...`);
            const followButton = await this.getFollowButton();
            if (!followButton) {
                console.error("Follow button not found.");
                return false;
            }
            // click the follow button
            await followButton!.click();
            // wait until the button changes to "Following" or "Requested"
            await this.page.waitForFunction(async (followButton) => {
                // wait until the button changes to "Following" or "Requested"
                return followButton.innerText === "Following" || followButton.innerText === "Requested";
            }, {}, followButton);
            // log interaction
            const profileName = await this.interactable.getProfileName();
            interactionLogger.log('follow', profileName);
            // return interaction successful
            return true;
        } catch (error) {
            console.error("Failed to follow the profile:", error);
            return false;
        }
    }

    async canInteract(): Promise<boolean> {
        // get follow button
        const followButton = await this.getFollowButton();
        if (!followButton) {
            console.error("Follow button not found.");
            return false;
        }

        // read inner text
        const innerText = await followButton?.evaluate((el) => el.innerText);

        // interaction is allowed if the profile is not already followed
        return innerText === "Follow";
    }

    private getFollowButton = async (): Promise<ElementHandle<HTMLElement> | null> => {
            const followButton = await this.interactable.handle.$(`button`);
            return followButton;
    }
}