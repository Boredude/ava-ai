import { Page } from "puppeteer";
import { Post } from "../models";
import { ISingleInteraction } from "./single.interaction";
import { getInstagramCommentSchema } from "../agent/schema";
import { run } from "../agent";
import logger from "../config/logger";
import { interactionLogger } from "../utils/interaction.logger";

export class PostCommentInteraction implements ISingleInteraction<Post> {
    interactable: Post;
    page: Page;

    constructor(interactable: Post, page: Page) {
        this.interactable = interactable;
        this.page = page;
    }

    async interact(): Promise<boolean> {
        try {
            // Comment on the post
            const caption = await this.interactable.getCaption();
            const comment = await this.generateComment(caption);
            const commentBox = await this.interactable.handle.$('textarea');
            if (commentBox) {
                logger.info(`Commenting on post ...`);
                await commentBox.type(comment); 
                // New selector approach for the post button
                const postButton = await this.page.evaluateHandle(() => {
                    const buttons = Array.from(document.querySelectorAll('div[role="button"]'));
                    return buttons.find(button => button.textContent === 'Post' && !button.hasAttribute('disabled'));
                });

                if (postButton) {
                    logger.info(`Posting comment on post ...`);
                    await this.page.keyboard.press("Enter");
                    logger.info(`Comment posted on post.`);
                } else {
                    logger.info("Post button not found.");
                }
            } else {
                logger.info("Comment box not found.");
            }

            // log interaction
            interactionLogger.log('post comment', `Caption: ${caption}\nComment: ${comment}`);

            return true;
        } catch (error) {
            console.error("Interaction failed:", error);
            return false;
        }
    }

    async canInteract(): Promise<boolean> {
        const caption = await this.interactable.getCaption();
        if (!caption) {
            console.error("Caption not found.");
            return false;
        }

        if (caption.length < 50) {
            console.error("Caption is too short.");
            return false;
        }

        return true;
    }

    private generateComment = async (caption: string): Promise<string> => {
        logger.info(`Commenting on post ...`);
        const prompt = `Craft an short, engaging, and mature reply to the following post: "${caption}". 
Ensure the reply is relevant and adds value to the conversation. 
avoid sounding too casual or superficial. 
also it should be 50 characters or less. 
It should not go against instagram Community Standards on spam, 
so you will have to try your best to humanize the reply.
Always remember to be respectful and considerate in your comments.
Always reply in a gender neutral manner.`;
        const schema = getInstagramCommentSchema();
        const result = await run(schema, prompt);
        const comment = result[0]?.comment;
        return comment;       
    }
}