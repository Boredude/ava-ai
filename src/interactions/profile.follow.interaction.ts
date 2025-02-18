import { ElementHandle, Page } from "puppeteer";
import { Profile } from "../models";
import { ISingleInteraction } from "./single.interaction";
import logger from "../config/logger";

export class ProfileFollowInteraction implements ISingleInteraction<Profile> {
    interactable: Profile;
    page: Page;

    constructor(profile: Profile, page: Page) {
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