import { Page, Browser } from "puppeteer";
import { IOperator, OperatorOptions } from "./operator";
import { Profile } from "../models";
import { ProfileInteractionStrategy } from "../stategies";
import delay from "delay";

export class ExploreOperator implements IOperator {
   
    public operate = async (page: Page, _browser: Browser, opts: OperatorOptions): Promise<void> => {
        // Navigate to explore page
        await page.goto("https://www.instagram.com/explore/people/", { waitUntil: 'networkidle2' });
        // Get all profiles
        const profiles = await this.getProfiles(page);
        // Sort profiles by mutual followers
        const sortedProfiles = await this.sortByMutualFollowers(profiles, opts.numOfInteractables);
        // Print profiles
        for (const profile of sortedProfiles) {
            // check if the profile should be interacted with
            if (await profile.shouldInteractWith()) {
                // create interaction strategy for the post
                const strategy = new ProfileInteractionStrategy(profile, page);
                // interact with the post
                const result = await strategy.execute();
                // mark post as interacted with if interaction was successful
                if (result) {
                    await profile.markAsInteracted();
                }
                // wait 3 seconds before the moving to the next post
                await delay(3000);
            }
        }
    }

    private getProfiles = async (page: Page): Promise<Profile[]> => {
        // Get all profiles
        const profiles = await page.$$('div.x1dm5mii');
        return profiles.map(profile => new Profile(profile));
    }

    private sortByMutualFollowers = async (profiles: Profile[], numOfProfiles: number): Promise<Profile[]> => {
        // If the number of profiles requested is greater than the number of profiles available, return all profiles
        if (numOfProfiles >= profiles.length) {
            return profiles;
        }
        // Fetch mutual followers count for each profile concurrently
        const profileWithMutuals = await Promise.all(
          profiles.map(async (profile) => ({
            profile,
            mutualFollowers: await profile.getMutualFollowers(),
          }))
        );
        // Sort profiles by mutual followers in descending order
        profileWithMutuals.sort((a, b) => b.mutualFollowers - a.mutualFollowers);
        // Return the top 5 profiles
        return profileWithMutuals.slice(0, numOfProfiles).map((entry) => entry.profile);
      }
}

export const exploreOperator = new ExploreOperator();