import { Browser, ElementHandle, Page } from "puppeteer";
import { Post } from "../models";
import { getClosestToTop } from "../utils/html";
import { PostInteractionStrategy } from "../stategies/post.interaction.strategy";
import { IOperator, OperatorOptions } from "./operator";
import delay from "delay";
import logger from "../config/logger";

export class FeedOperator implements IOperator {
    
    public operate = async (page: Page, _browser: Browser, opts: OperatorOptions): Promise<void> => {
        // work on 50 feed items
        for (let i = 0; i < opts.numOfInteractables; i++) {
            // Scroll with human-like behavior
            await this.scrollNaturally(page); 
            // get the most visible article
            const article = await this.getMostVisibleArticle(page);
            if (!article) {
                break;
            }
            // scroll the article into view
            await article.evaluate(el => {
                el.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'nearest' });
            });
            // Create a post model to interact with
            const post = new Post(article);

            // check if the post should be interacted with
            if (await post.shouldInteractWith()) {
                // create interaction strategy for the post
                const strategy = new PostInteractionStrategy(post, page);
                // interact with the post
                const result = await strategy.execute();
                // mark post as interacted with if interaction was successful
                if (result) {
                    await post.markAsInteracted();
                }
                // wait 3 seconds before the moving to the next post
                await delay(3000);
            }
        }
    }

    private scrollNaturally = async (page: Page): Promise<void> => {
        logger.info("Starting smooth scrolling...");
        
        await page.evaluate(async () => {
            await new Promise<void>((resolve) => {
                const distance = Math.floor(Math.random() * (700 - 300) + 300); // Scroll distance (300-700px)
                const intervalTime = Math.floor(Math.random() * (1200 - 600) + 600); // Time (600-1200ms)
                const timesToScroll = Math.floor(Math.random() * (10 - 5) + 5); // Times to scroll (5-10)
                let srolledTimes = 0;
    
                const scroll = () => {
                    window.scrollBy({ top: distance, behavior: "smooth" });
                    srolledTimes++;
                    if (window.innerHeight + window.scrollY >= document.body.scrollHeight) {
                        resolve(); // Stop if at bottom
                    } else {
                        if (srolledTimes < timesToScroll) {
                            setTimeout(scroll, intervalTime);
                        } else {
                            resolve();
                        }
                    }
                };
    
                scroll();
            });
        });
    
        logger.info("Finished smooth scrolling.");
    }

    private getMostVisibleArticle = async (page: Page): Promise<ElementHandle<HTMLElement> | null> => {
        // Check if the post exists
        const articles = await page.$$('article:not(.interacted-with)');
        // Return the closest element to the top of the viewport
        return getClosestToTop(articles)
    }
}

export const feedOperator = new FeedOperator();