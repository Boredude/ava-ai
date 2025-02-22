import { ElementHandle } from "puppeteer";
import { IInteractable } from "./interactable.model";
import { blacklistProfileRepository, followedProfileRepository } from "../repositories";

export class FullProfile implements IInteractable {
    
    public readonly handle: ElementHandle<HTMLElement>;

    private profileName: string | undefined;
    private numOfPosts: number | undefined;
    private numOfFollowers: number | undefined;
    private numOfFollowing: number | undefined; 
    private profileDescription: string | undefined;
    private profileExtraInfo: string | undefined;

    constructor(handle: ElementHandle<HTMLElement>) {
        this.handle = handle;
    }

    public getProfileName = async (): Promise<string> => {
        // if we have already fetched the profile name, return it
        if (this.profileName) {
            return this.profileName;
        }
        
        const profileName = await this.handle.$('span.x193iq5w') as ElementHandle<HTMLElement>;
        this.profileName = await profileName?.evaluate(el => el.innerText) || '';
        return this.profileName;
    }

    public getNumOfPosts = async (): Promise<number> => {
        // if we have already fetched the num of posts, return it
        if (this.numOfPosts) {
            return this.numOfPosts;
        }
        
        const numOfPosts = await this.handle.$('ul.x78zum5 li:nth-child(1)') as ElementHandle<HTMLElement>;
        const innerText = await numOfPosts?.evaluate(el => el.innerText) || '';
        this.numOfPosts = this.extractNumberFromDescription(innerText);
        return this.numOfPosts;
    }

    public getNumOfFollowers = async (): Promise<number> => {
        // if we have already fetched the num of followers, return it
        if (this.numOfFollowers) {
            return this.numOfFollowers;
        }
        
        const numOfFollowers = await this.handle.$('ul.x78zum5 li:nth-child(2)') as ElementHandle<HTMLElement>;
        const innerText = await numOfFollowers?.evaluate(el => el.innerText) || '';
        this.numOfFollowers = this.extractNumberFromDescription(innerText);
        return this.numOfFollowers;
    }

    public getNumOfFollowing = async (): Promise<number> => {
        // if we have already fetched the num of following, return it
        if (this.numOfFollowing) {
            return this.numOfFollowing;
        }
        
        const numOfFollowing = await this.handle.$('ul.x78zum5 li:nth-child(3)') as ElementHandle<HTMLElement>;
        const innerText = await numOfFollowing?.evaluate(el => el.innerText) || '';
        this.numOfFollowing = this.extractNumberFromDescription(innerText);
        return this.numOfFollowing;
    }

    public getProfileDescription = async (): Promise<string> => {
        // if we have already fetched the profile description, return it
        if (this.profileDescription) {
            return this.profileDescription;
        }
        const element = await this.handle.$('section:nth-of-type(4) > div > div') as ElementHandle<HTMLElement>;
        this.profileDescription = await element?.evaluate(el => el.innerText) || '';
        return this.profileDescription;
    }

    private extractNumberFromDescription(text: string): number {
        const match = text.match(/[\d,]+/); // Matches numbers with commas (e.g., "1,324")
        return match ? parseInt(match[0].replace(/,/g, ""), 10) : 0; // Remove commas and convert to number
      }

    public shouldInteractWith = async (): Promise<boolean> => {
        // get profile name
        const profileName = await this.getProfileName();
        // verify he is not blacklisted
        return !await blacklistProfileRepository.isBlacklisted(profileName);
    }

    public markAsInteracted = async (): Promise<void> => {
        // TODO: implement
    }
}