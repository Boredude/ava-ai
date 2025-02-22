import { Page } from "puppeteer";
import { InteractionStrategy } from "./interaction.strategy";
import { SuggestedProfileFollowInteraction } from "../interactions/profile.follow.interaction";
import { SuggestedProfile } from "../models/suggested.profile.model";

export class ProfileInteractionStrategy extends InteractionStrategy<SuggestedProfile> {

    constructor(profile: SuggestedProfile, page: Page) {
        super([
            {
                interaction: new SuggestedProfileFollowInteraction(profile, page),
                probability: 1
            }
        ]);
    }

}