import Datastore from 'nedb-promises';
import { SuggestedProfile } from '../models';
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

    public findOldestFollowedProfiles = async (numOfProfiles: number): Promise<FollowedProfile[]> => {
        try {
            const threeDaysAgo = Date.now() - 3 * 24 * 60 * 60 * 1000;
            const profiles = await this.db.find({ followedAt: { $lte: threeDaysAgo } })
                                          .sort({ followedAt: 1 })
                                          .limit(numOfProfiles);
            return profiles;
        } catch (err) {
            logger.error("db: failed to find oldest followed profiles:", err);
            return [];
        }
    }

    public delete = async (profileName: string): Promise<void> => {
        try {
            await this.db.remove({ name: profileName }, {});
            logger.info(`db: deleted profile from followed profiles: ${profileName}`);
        } catch (error) {
            console.error("db: failed to delete profile from followed profiles:", error);
        }
    }
}

export const followedProfileRepository = new FollowedProfileRepository();