import { Page } from "puppeteer";
import { PostLikeAndCommentInteraction } from "../interactions/post.like.comment.interaction";
import { PostLikeInteraction } from "../interactions/post.like.interaction";
import { Post } from "../models/post.model";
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