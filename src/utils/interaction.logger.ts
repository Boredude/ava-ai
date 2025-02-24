export type InteractionKey = "post like" | "post comment" | "story view" | "story reply" | "story reaction" | "reel view" | "reel reply" | "reel reaction" | "follow" | "unfollow";

export class InteractionLogger {

    private events: Map<InteractionKey, number> = new Map();
    private additionalInfo: Map<InteractionKey, string[]> = new Map();

    public log = (key: InteractionKey, info?: string): void => {
        // increment the event counter
        this.increment(key);
        // if has additional info
        if (info) {
            if (!this.additionalInfo.has(key)) {
                this.additionalInfo.set(key, []);
            }
            const currentInfo = this.additionalInfo.get(key);
            currentInfo?.push(info);
        }
    }

    private increment = (key: InteractionKey): void => {
        if (!this.events.has(key)) {
            this.events.set(key, 0);
        }
        // get current value and increment it
        const current = this.events.get(key) || 0;
        this.events.set(key, current + 1);
    }

    public get = (key: InteractionKey): {
        count: number;
        additionalInfo: string[];
    } => {
        return {
            count: this.events.get(key) || 0,
            additionalInfo: this.additionalInfo.get(key) || []
        }
    }

    public summary = (): string => {
        let summary = "Interactions summary:\n";
        for (const [key, count] of this.events) {
            summary += `${key}: ${count}\n`;
            const info = this.additionalInfo.get(key);
            if (info) {
                summary += `Additional info:\n${info.join("\n")}\n`;
            }
        }
        return summary;
    }
}

export const interactionLogger = new InteractionLogger();