import { Page } from "puppeteer";
import { Post } from "../models/post.model";
import { PostLikeInteraction } from "./post.like.interaction";
import { PostCommentInteraction } from "./post.comment.interaction";
import { MultipleInteraction } from "./multiple.interaction";

export class PostLikeAndCommentInteraction extends MultipleInteraction<Post> {
    
    constructor(interactable: Post, page: Page) {
        super(interactable, page, [
            new PostLikeInteraction(interactable, page),
            new PostCommentInteraction(interactable, page)
        ]);
    }
}