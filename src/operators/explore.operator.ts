import { Page, Browser } from "puppeteer";
import { IOperator, OperatorOptions } from "./operator";
import { Profile } from "../models";

export class ExploreOperator implements IOperator {
   
    public operate = async (page: Page, _browser: Browser, opts: OperatorOptions): Promise<void> => {
        // Navigate to explore page
        await page.goto("https://www.instagram.com/explore/people/", { waitUntil: 'networkidle2' });
    
        // Get all profiles
        const profiles = await this.getProfiles(page);

        // Print profiles
        for (const profile of profiles) {
            const name = await profile.getProfileName();
            const link = await profile.getProfileLink();
            const description = await profile.getProfileDescription();
            const extraInfo = await profile.getProfileExtraInfo();
            console.log(`Profile: ${name}`);
            console.log(`Link: ${link}`);
            console.log(`Description: ${description}`);
            console.log(`Extra Info: ${extraInfo}`);
            console.log('---');
        }
    }

    private getProfiles = async (page: Page): Promise<Profile[]> => {
        // Get all profiles
        const profiles = await page.$$('div.x1dm5mii');
        return profiles.map(profile => new Profile(profile));
    }
}

export const exploreOperator = new ExploreOperator();