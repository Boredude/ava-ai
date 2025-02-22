import { Page, Browser } from "puppeteer";
import { IOperator, OperatorOptions } from "./operator";
import { SuggestedProfile } from "../models";
import { ProfileInteractionStrategy } from "../stategies";
import delay from "delay";

export class ExploreOperator implements IOperator {
   
    public operate = async (page: Page, _browser: Browser, opts: OperatorOptions): Promise<void> => {
        // Navigate to explore page
        await page.goto("https://www.instagram.com/explore/people/", { waitUntil: 'networkidle2' });
        // Get all profiles
        const suggestedProfiles = await this.getSuggestedProfiles(page);
        // Sort profiles by mutual followers
        const profiles = await this.sortByMutualFollowers(suggestedProfiles, opts.numOfInteractables);
        // Print profiles
        for (const profile of profiles) {
            // check if the profile should be interacted with
            if (await profile.shouldInteractWith()) {
                // create interaction strategy for the profile
                const strategy = new ProfileInteractionStrategy(profile, page);
                // interact with the profile
                const result = await strategy.execute();
                // mark profile as interacted with if interaction was successful
                if (result) {
                    await profile.markAsInteracted();
                }
                // wait 3 seconds before the moving to the next profile
                await delay(3000);
            }
        }
    }

    private getSuggestedProfiles = async (page: Page): Promise<SuggestedProfile[]> => {
        // Get all profiles
        const profiles = await page.$$('div.x1dm5mii');
        return profiles.map(profile => new SuggestedProfile(profile));
    }

    private sortByMutualFollowers = async (profiles: SuggestedProfile[], numOfProfiles: number): Promise<SuggestedProfile[]> => {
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