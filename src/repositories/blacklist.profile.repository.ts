import Datastore from 'nedb-promises';
import { SuggestedProfile } from '../models';
import logger from '../config/logger';

export class BlacklistProfileRepository {

    private readonly db: Datastore<string>;

    constructor() {
        this.db = Datastore.create({ filename: 'db/blacklist-profiles.json', autoload: true });
    }

    public insert = async (profileName: string): Promise<void> => {
        try {
            await this.db.insert({ profileName });
            logger.info(`db: saved profile in blacklist: ${profileName}`);
        } catch (error) {
            logger.error(`db: failed save profile in blacklist: ${profileName}`, error);
        }
    }

    public isBlacklisted = async (profileName: string): Promise<boolean> => {
        const blacklisted = await this.db.findOne({ profileName });
        return !!blacklisted;
    }
}

export const blacklistProfileRepository = new BlacklistProfileRepository();