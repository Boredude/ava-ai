import { ElementHandle } from "puppeteer";
import { v4 as uuid } from 'uuid';
import { IInteractable } from "./interactable.model";
import logger from "../config/logger";

export class Post implements IInteractable {
    
    public readonly id: string = uuid();
    public readonly handle: ElementHandle<HTMLElement>;
    
    private profileName: string | undefined;
    private profileLink: string | undefined;
    private description: string | undefined;
    private caption: string | undefined;

    constructor(handle: ElementHandle<HTMLElement>) {
        this.handle = handle;
    }

    public getProfileName = async (): Promise<string> => {
        // if we have already fetched the profile name, return it
        if (this.profileName) {
            return this.profileName;
        }
        // otherwise, fetch the profile name and return it
        const element = await this.handle.$('div > div > div > div:nth-of-type(2) a');
        this.profileName = await element?.evaluate(el => el.innerText) || '';
        return this.profileName;
    }

    public getProfileLink = async () => {
        // if we have already fetched the profile link, return it
        if (this.profileLink) {
            return this.profileLink;
        }
        // otherwise, fetch the profile link and return it
        const element = await this.handle.$('div > div > div > div:nth-of-type(2) a');
        const href = await element?.evaluate(el => el.getAttribute('href'));   
        this.profileLink = `https://www.instagram.com${href}`;
        return this.profileLink;
    }
    
    public getDescription = async () => {
        // if we have already fetched the description, return it
        if (this.description) {
            return this.description;
        }
        // otherwise, fetch the description and return it
        const elemnet = await this.handle.$('div > div > div > div:nth-of-type(2) > div > div:nth-of-type(2)');
        this.description = await elemnet?.evaluate(el => el.innerText) || '';
        return this.description;
    }

    public takeScreenshot = async (): Promise<string> => {
        const path = `${this.id}.png`;
        await this.handle.screenshot({ path });
        return path;
    }

    public getCaption = async (): Promise<string> => {
        // if we have already fetched the caption, return it
        if (this.caption) {
            return this.caption;
        }
        // Extract and log the post caption
        const captionSelector = `div.x9f619 span._ap3a div span._ap3a`;
        const captionElement = await this.handle.$(captionSelector);

        let caption = "";
        if (captionElement) {
            caption = await captionElement.evaluate((el: HTMLElement) => el.innerText);
            logger.info(`Caption for post: ${caption}`);
        } else {
            logger.info(`No caption found for post.`);
            return "";
        }

        // Check if there is a '...more' link to expand the caption
        const moreLinkSelector = `div.x9f619 span._ap3a span div span.x1lliihq`;
        const moreLink = await this.handle.$(moreLinkSelector);
        if (moreLink) {
            logger.info(`Expanding caption for post ...`);
            await moreLink.click(); // Click the '...more' link to expand the caption
            const expandedCaption = await captionElement.evaluate(
                (el: HTMLElement) => el.innerText
            );
            logger.info(
                `Expanded Caption for post: ${expandedCaption}`
            );
            caption = expandedCaption; // Update caption with expanded content
        }

        // Save the caption
        this.caption = caption;
        // Return the caption
        return this.caption;
    }

    public getContentElement = async (): Promise<ElementHandle<HTMLElement> | null> => {
        const contentElement = await this.handle.$(`div > div:nth-of-type(2)`);
        return contentElement;
    }

    public shouldInteractWith = async (): Promise<boolean> => {
        const description = await this.getDescription();
        return description !== 'Sponsored';
    }

    public markAsInteracted = async (): Promise<void> => {
        // Add class to the post element to mark it as interacted with
        await this.handle.evaluate(el => el.classList.add('interacted-with')); 
    }
}