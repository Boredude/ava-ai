import { ElementHandle, Page } from "puppeteer";
import { Post } from "../models";
import { ISingleInteraction } from "./single.interaction";
import logger from "../config/logger";
import { interactionLogger } from "../utils/interaction.logger";

export class PostLikeInteraction implements ISingleInteraction<Post> {
    interactable: Post;
    page: Page;

    constructor(post: Post, page: Page) {
        this.interactable = post;
        this.page = page;
    }

    async interact(): Promise<boolean> {
        try {
            logger.info(`Liking post ...`);
            const likeButton = await this.getLikeButton();
            await likeButton!.click();
            await this.page.keyboard.press("Enter");
            logger.info(`Post liked.`);
            // log interaction
            interactionLogger.log('post like');
            return true;
        } catch (error) {
            console.error("Failed to like the post:", error);
            return false;
        }
    }

    async canInteract(): Promise<boolean> {
        // get like button
        const likeButton = await this.getLikeButton();
        if (!likeButton) {
            console.error("Like button not found.");
            return false;
        }

        const ariaLabel = await likeButton?.evaluate((el: Element) =>
            el.getAttribute("aria-label")
        );

        if (ariaLabel === "Unlike") {
            logger.info("Post is already liked.");
            return false;
        }

        return true;
    }

    private getLikeButton = async (): Promise<ElementHandle<SVGSVGElement> | null> => {
            const likeButton = await this.interactable.handle.$(`svg[aria-label="Like"]`);
            return likeButton;
    }
}