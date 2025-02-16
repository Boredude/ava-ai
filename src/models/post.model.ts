import { ElementHandle, Page } from "puppeteer";
import { v4 as uuid } from 'uuid';
import { IInteractable } from "./interactable.model";

export class Post implements IInteractable {
    
    public readonly id: string = uuid();
    public readonly handle: ElementHandle<HTMLElement>;

    constructor(handle: ElementHandle<HTMLElement>) {
        this.handle = handle;
    }

    public getProfileName = async () => {
        const profileName = await this.handle.$('div > div > div > div:nth-of-type(2) a');
        const innerText = await profileName?.evaluate(el => el.innerText);
        return innerText;
    }

    public getProfileLink = async () => {
        const profileName = await this.handle.$('div > div > div > div:nth-of-type(2) a');
        const href = await profileName?.evaluate(el => el.getAttribute('href'));   
        return `https://www.instagram.com${href}`;
    }
    
    public getDescription = async () => {
        const profileName = await this.handle.$('div > div > div > div:nth-of-type(2) > div > div:nth-of-type(2)');
        const innerText = await profileName?.evaluate(el => el.innerText);
        return innerText;
    }

    public takeScreenshot = async (): Promise<string> => {
        const path = `${this.id}.png`;
        await this.handle.screenshot({ path });
        return path;
    }

    public getCaption = async (): Promise<string> => {
        // Extract and log the post caption
        const captionSelector = `div.x9f619 span._ap3a div span._ap3a`;
        const captionElement = await this.handle.$(captionSelector);

        let caption = "";
        if (captionElement) {
            caption = await captionElement.evaluate((el: HTMLElement) => el.innerText);
            console.log(`Caption for post: ${caption}`);
        } else {
            console.log(`No caption found for post.`);
            return "";
        }

        // Check if there is a '...more' link to expand the caption
        const moreLinkSelector = `div.x9f619 span._ap3a span div span.x1lliihq`;
        const moreLink = await this.handle.$(moreLinkSelector);
        if (moreLink) {
            console.log(`Expanding caption for post ...`);
            await moreLink.click(); // Click the '...more' link to expand the caption
            const expandedCaption = await captionElement.evaluate(
                (el: HTMLElement) => el.innerText
            );
            console.log(
                `Expanded Caption for post: ${expandedCaption}`
            );
            caption = expandedCaption; // Update caption with expanded content
        }

        return caption;
    }

    public getContentElement = async (): Promise<ElementHandle<HTMLElement> | null> => {
        const contentElement = await this.handle.$(`div > div:nth-of-type(2)`);
        return contentElement;
    }

    public shouldInteractWith = async (): Promise<{
        result: boolean;
        reason?: string;
    }> => {
        const description = await this.getDescription();
        if (description === 'Sponsored') {
            return {
                result: false,
                reason: 'Post is sponsored.'
            }
        }

        return {
            result: true
        }
    }

    public markAsInteracted = async (): Promise<void> => {
        // Add class to the post element to mark it as interacted with
        await this.handle.evaluate(el => el.classList.add('interacted-with')); 
    }
}