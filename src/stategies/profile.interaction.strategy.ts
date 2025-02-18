import { Page } from "puppeteer";
import { InteractionStrategy } from "./interaction.strategy";
import { ProfileFollowInteraction } from "../interactions/profile.follow.interaction";
import { Profile } from "../models/profile.model";

export class ProfileInteractionStrategy extends InteractionStrategy<Profile> {

    constructor(profile: Profile, page: Page) {
        super([
            {
                interaction: new ProfileFollowInteraction(profile, page),
                probability: 1
            }
        ]);
    }

}