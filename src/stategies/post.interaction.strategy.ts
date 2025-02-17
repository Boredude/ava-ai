import { Page } from "puppeteer";
import { PostLikeAndCommentInteraction } from "../interactions";
import { PostLikeInteraction } from "../interactions";
import { Post } from "../models";
import { InteractionStrategy } from "./interaction.strategy";

export class PostInteractionStrategy extends InteractionStrategy<Post> {

    constructor(post: Post, page: Page) {
        super([
            {
                interaction: new PostLikeAndCommentInteraction(post, page),
                probability: 0.15
            },
            {
                interaction: new PostLikeInteraction(post, page),
                probability: 0.85
            },
        ]);
    }

}