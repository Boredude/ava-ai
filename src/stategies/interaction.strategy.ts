import { ISingleInteraction } from "../interactions/single.interaction";
import { IInteractable } from "../models/interactable.model";

export type WeightedInteraction<T extends IInteractable> = {
    interaction: ISingleInteraction<T>;
    probability: number;
}

export abstract class InteractionStrategy<T extends IInteractable> {

    protected interactions: WeightedInteraction<T>[];

    constructor(interactions: WeightedInteraction<T>[]) {
        const totalProbability = interactions.reduce((acc, curr) => acc + curr.probability, 0);
        if (totalProbability !== 1) {
            throw new Error("Total probability must be 1.");
        }
        this.interactions = interactions;
    }

    private getPossibleInteractions = async (): Promise<ISingleInteraction<T>[]> => {
        const possibleInteractions = [];
        for (const { interaction } of this.interactions) {
            const canInteract = await interaction.canInteract();
            if (canInteract.result) {
                possibleInteractions.push(interaction);
            }
        }
        return possibleInteractions;
    }



    public execute = async (): Promise<boolean> => {
        const possibleInteractions = await this.getPossibleInteractions();
        if (possibleInteractions.length === 0) {
            console.log("No possible interactions found.");
            return false;
        }

        if (possibleInteractions.length === 1) {
            // perform the interaction
            const [interaction] = possibleInteractions;
            return await interaction.interact();
        }

        // create probability ranges
        const ranges = this.interactions.map(({ probability }, index) => {
            const start = index === 0 ? 0 : this.interactions[index - 1].probability;
            const end = start + probability;
            return { start, end };
        });

        // get random number
        const randomNumber = Math.random();
        // find the range that the random number falls into
        const randomIndex = ranges.findIndex(({ start, end }) => randomNumber >= start && randomNumber <= end);
        // choose the interaction based on the random index
        const { interaction } = this.interactions[randomIndex];
        // perform the interaction
        return await interaction.interact();
    }
}