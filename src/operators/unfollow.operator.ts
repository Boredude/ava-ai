import { Page, Browser } from "puppeteer";
import { IOperator, OperatorOptions } from "./operator";
import delay from "delay";
import { blacklistProfileRepository, followedProfileRepository } from "../repositories";
import logger from "../config/logger";
import { FullProfile } from "../models/full.profile.model";
import { FullProfileFollowInteraction } from "../interactions/full.profile.unfollow.interaction";

export class UnfollowOperator implements IOperator {
   
    public operate = async (page: Page, _browser: Browser, opts: OperatorOptions): Promise<void> => {
        // retrieve the list of profiles to unfollow
        const profiles = await followedProfileRepository.findOldestFollowedProfiles(opts.numOfInteractables);
        // Print profiles
        for (const { name, link } of profiles) {
            // Navigate to profile page
            await page.goto(link , { waitUntil: 'networkidle2' });
            // wait 3 seconds before the moving to the next profile
            await delay(3000);
            // is profile following us
            const isFollowingUs = await this.isFollowingUs(page);
            // check if the profile is following us
            if (isFollowingUs) {
                // delete profile from followed profiles
                await followedProfileRepository.delete(name);
            } else {
                // get full profile
                const profile = await this.getFullProfile(page);
                // create interaction
                const interaction = new FullProfileFollowInteraction(profile, page);
                // check if interaction is possible
                if (await interaction.canInteract()) {
                    // interact with the profile
                    const result = await interaction.interact();
                    // delete profile from followed profiles if interaction was successful
                    if (result) {
                        // delete it from followed profile list
                        await followedProfileRepository.delete(name);
                        // add it to blacklist profile list so it wouldn't be followed again
                        await blacklistProfileRepository.insert(name);
                    }
                }
            }

            // wait 3 seconds before the moving to the next profile
            await delay(3000);
        }
    }

    private isFollowingUs = async (page: Page): Promise<boolean> => {
        // find following link
        const followingLink = await page.$('ul.x78zum5 li:nth-child(3) a');
        if (!followingLink) {
            logger.error("Following link not found.");
            throw new Error("Following link not found.");
        }
        // attempt to open dialog of followers
        followingLink.click();

        try {
            // wait until the dialog is opened
            await page.waitForSelector('div[role="dialog"]', { visible: true, timeout: 1200 });
            // Get the name of the first follower
            const firstFollower = await page.$('div[role="dialog"] div.x1dm5mii > div > div > div > div:nth-of-type(2) > div > div > div');
            // extract name from inner text
            const name = await firstFollower?.evaluate((el) => el.innerText);
            // if it's our username, then the profile is following us
            return name === process.env.IGusername;
        } catch (error) {
            // if the dialog is not opened, assume profile is private and not following us
            logger.info("followers dialog doesn't open - assuming profile is private and not following us.");
            return false;
        }
    }

    private getFullProfile = async (page: Page): Promise<FullProfile> => {
        const header = await page.$('header');
        if (!header) {
            logger.error("Header not found.");
            throw new Error("Header not found.");
        }
        return new FullProfile(header);
    }
}

export const unfollowOperator = new UnfollowOperator();