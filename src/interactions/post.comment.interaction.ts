import { Page } from "puppeteer";
import { Post } from "../models/post.model";
import { ISingleInteraction } from "./single.interaction";
import { getInstagramCommentSchema } from "../Agent/schema";
import { runAgent } from "../Agent";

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
            const comment = await this.generateComment();
            const commentBox = await this.interactable.handle.$('textarea');
            if (commentBox) {
                console.log(`Commenting on post ...`);
                await commentBox.type(comment); 
                // New selector approach for the post button
                const postButton = await this.page.evaluateHandle(() => {
                    const buttons = Array.from(document.querySelectorAll('div[role="button"]'));
                    return buttons.find(button => button.textContent === 'Post' && !button.hasAttribute('disabled'));
                });

                if (postButton) {
                    console.log(`Posting comment on post ...`);
                    await this.page.keyboard.press("Enter");
                    console.log(`Comment posted on post.`);
                } else {
                    console.log("Post button not found.");
                }
            } else {
                console.log("Comment box not found.");
            }
            return true;
        } catch (error) {
            console.error("Interaction failed:", error);
            return false;
        }
    }

    async canInteract(): Promise<{ result: boolean; reason?: string }> {
        const caption = await this.interactable.getCaption();
        if (!caption) {
            return {
                result: false,
                reason: "Post has no caption."
            };
        }

        if (caption.length < 50) {
            return {
                result: false,
                reason: "Caption is too short."
            };
        }

        return {
            result: true
        };
    }

    private generateComment = async (): Promise<string> => {
        const caption = await this.interactable.getCaption();
        console.log(`Commenting on post ...`);
        const prompt = `Craft an short, engaging, and mature reply to the following post: "${caption}". 
Ensure the reply is relevant and adds value to the conversation. 
avoid sounding too casual or superficial. 
also it should be 50 characters or less. 
It should not go against instagram Community Standards on spam, 
so you will have to try your best to humanize the reply.
Always remember to be respectful and considerate in your comments.
Always reply in a gender neutral manner.`;
        const schema = getInstagramCommentSchema();
        const result = await runAgent(schema, prompt); // Pass the updated caption
        const comment = result[0]?.comment;
        return comment;       
    }
}