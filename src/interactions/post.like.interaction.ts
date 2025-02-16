import { ElementHandle, Page } from "puppeteer";
import { Post } from "../models/post.model";
import { ISingleInteraction } from "./single.interaction";

export class PostLikeInteraction implements ISingleInteraction<Post> {
    interactable: Post;
    page: Page;

    constructor(post: Post, page: Page) {
        this.interactable = post;
        this.page = page;
    }

    async interact(): Promise<boolean> {
        try {
            console.log(`Liking post ...`);
            const likeButton = await this.getLikeButton();
            await likeButton!.click();
            await this.page.keyboard.press("Enter");
            console.log(`Post liked.`);
            return true;
        } catch (error) {
            console.error("Failed to like the post:", error);
            return false;
        }
    }

    async canInteract(): Promise<{ result: boolean; reason?: string }> {
        // get like button
        const likeButton = await this.getLikeButton();
        if (!likeButton) {
            return {
                result: false,
                reason: "Like button not found."
            };
        }

        const ariaLabel = await likeButton?.evaluate((el: Element) =>
            el.getAttribute("aria-label")
        );

        if (ariaLabel === "Unlike") {
            return  {
                result: false,
                reason: "Post is already liked."
            }
        }

        return {
            result: true
        }
    }

    private getLikeButton = async (): Promise<ElementHandle<SVGSVGElement> | null> => {
            const likeButton = await this.interactable.handle.$(`svg[aria-label="Like"]`);
            return likeButton;
    }
}