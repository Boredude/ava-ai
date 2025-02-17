import { ElementHandle } from "puppeteer";
import { IInteractable } from "./interactable.model";

export class Profile implements IInteractable {
    
    public readonly handle: ElementHandle<HTMLElement>;

    private profileName: string | undefined;
    private profileLink: string | undefined;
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
        
        const profileName = await this.handle.$('div > div > div > div:nth-of-type(2) > div > div :nth-child(1) > div > div > div:nth-child(2) a') as ElementHandle<HTMLElement>;
        this.profileName = await profileName?.evaluate(el => el.innerText) || '';
        return this.profileName;
    }

    public getProfileLink = async (): Promise<string> => {
        // if we have already fetched the profile link, return it
        if (this.profileLink) {
            return this.profileLink;
        }
        const element = await this.handle.$('div > div > div > div:nth-of-type(2) > div > div :nth-child(1) > div > div > div:nth-child(2) a') as ElementHandle<HTMLElement>;
        const href = await element?.evaluate(el => el.getAttribute('href'));
        this.profileLink = `https://www.instagram.com${href}`;   
        return this.profileLink;
    }

    public getProfileDescription = async (): Promise<string> => {
        // if we have already fetched the profile description, return it
        if (this.profileDescription) {
            return this.profileDescription;
        }
        const element = await this.handle.$('span.x1lliihq') as ElementHandle<HTMLElement>;
        this.profileDescription = await element?.evaluate(el => el.innerText) || '';
        return this.profileDescription;
    }

    public getProfileExtraInfo = async (): Promise<string> => {
        // if we have already fetched the profile extra info, return it
        if (this.profileExtraInfo) {
            return this.profileExtraInfo;
        }
        
        const element = await this.handle.$('div > div > div > div:nth-of-type(2) > div > div :nth-child(3)') as ElementHandle<HTMLElement>;
        this.profileExtraInfo = await element?.evaluate(el => el.innerText);
        return this.profileExtraInfo;
    }

    public shouldInteractWith = async (): Promise<boolean> => {
        // TODO: verify he is not in a blacklist
        throw new Error("Method not implemented.");
    }

    public markAsInteracted = async (): Promise<void> => {
        // TODO: save to database
        throw new Error("Method not implemented.");
    }
}