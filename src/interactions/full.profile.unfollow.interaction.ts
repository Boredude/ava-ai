import { ElementHandle, Page } from "puppeteer";
import { ISingleInteraction } from "./single.interaction";
import logger from "../config/logger";
import { FullProfile } from "../models/full.profile.model";
import delay from "delay";
import { del } from "request";
import { interactionLogger } from "../utils/interaction.logger";

export class FullProfileFollowInteraction implements ISingleInteraction<FullProfile> {
    interactable: FullProfile;
    page: Page;

    constructor(profile: FullProfile, page: Page) {
        this.interactable = profile;
        this.page = page;
    }

    async interact(): Promise<boolean> {
        try {
            logger.info(`Unfollowing profile ...`);
            // get the main follow button
            const followButton = await this.getProfileFollowButton();
            if (!followButton) {
                console.error("Follow button not found.");
                return false;
            }
            // wait 2 seconds
            await delay(2100);
            // attempt to use plain js to click the button
            await followButton.evaluate((el) => el.click());
            // wait 2 seconds
            await delay(2100);
            // await for the proper buttons dialog to appear
            await this.page.waitForFunction((unfollowButton) => {
                return !!unfollowButton
            }, {}, await this.getDialogUnfollowButton());
            // debug
            logger.debug(`Dialog unfollow button loaded.`);
            // find the unfollow button
            const unfollowDialogButton = await this.getDialogUnfollowButton();
            // make sure the button inner text is "Unfollow"
            if (!unfollowDialogButton) {
                console.error("Unfollow button not found.");
                return false;
            }
            // read inner text
             const innerText = await unfollowDialogButton?.evaluate((el) => el.innerText);
             if (innerText !== "Unfollow") {
                console.error("Dialog unfollow button not found.");
                return false;
            }
            // click the unfollow button
            await unfollowDialogButton!.click();
            // delay
            await delay(1200);
            // try to close the dialog
            try {
                // wait for the dialog to disappear by its own
                await this.page.waitForFunction(
                    (selector) => !document.querySelector(selector),
                    { timeout: 2000 },
                    'div[role="dialog"]' // Selector passed separately
                );
                // log
                logger.debug(`Dialog closed on it's own.`);
            } catch {
                // get the close button
                const closeButton = await this.getDialogCloseButton();
                 // click parent element using plain js
                await closeButton?.click();
                // log
                logger.debug(`Dialog closed by clicking the close button.`);
            }
            logger.info(`Profile unfollowed.`);
            // log interaction
            const profileName = await this.interactable.getProfileName();
            interactionLogger.log('unfollow', profileName);

            return true;
        } catch (error) {
            logger.error("Failed to unfollow the profile:", error);
            return false;
        }
    }

    async canInteract(): Promise<boolean> {
        // get follow button
        const followButton = await this.getProfileFollowButton();
        if (!followButton) {
            console.error("Follow button not found.");
            return false;
        }

        // read inner text
        const innerText = await followButton?.evaluate((el) => el.innerText);

        // interaction is allowed if the profile is not already unfollowed
        return innerText !== "Follow";
    }

    private getProfileFollowButton = async (): Promise<ElementHandle<HTMLElement> | null> => {
            const followButton = await this.interactable.handle.$(`button`);
            return followButton;
    }

    private getDialogUnfollowButton = async (): Promise<ElementHandle<HTMLElement> | null> => {
        // get all buttons in the dialog
        const buttons = await this.page.$$(`div[role="dialog"] div[role="button"]`);
        // get the last button
        const [unfollowButton] = buttons.reverse();
        // return it
        return unfollowButton;
    }

    private getDialogCloseButton = async (): Promise<ElementHandle<HTMLElement> | null> => {
        // get the 'X' button
        const closeButton = await this.page.$(`div[role="dialog"] button`);
        // return it
        return closeButton;
    }
}