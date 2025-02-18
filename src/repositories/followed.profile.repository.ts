import Datastore from 'nedb-promises';
import { Profile } from '../models';
import logger from '../config/logger';

export type FollowedProfile = {
    name: string;
    link: string;
    followedAt: number;
}

export class FollowedProfileRepository {

    private readonly db: Datastore<FollowedProfile>;

    constructor() {
        this.db = Datastore.create({ filename: 'db/followed-profiles.json', autoload: true });
    }

    public insert = async (profile: FollowedProfile): Promise<void> => {
        try {
            await this.db.insert(profile);
            logger.info(`db: saving followed profile: ${profile.name}`);
        } catch (error) {
            console.error("db: failed to insert followed profile:", error);
        }
    }
}

export const followedProfileRepository = new FollowedProfileRepository();