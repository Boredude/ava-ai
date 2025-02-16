import { ElementHandle } from "puppeteer";

export const getClosestToTop = async (elements: ElementHandle<HTMLElement>[]): Promise<ElementHandle<HTMLElement> | null> => {
    if (elements.length === 0) return null;

    let closestElement = null;
    let minDistance = Infinity;

    for (const element of elements) {
        const yPosition = await element.evaluate(el => Math.abs(el.getBoundingClientRect().y));

        if (yPosition < minDistance) {
            minDistance = yPosition;
            closestElement = element;
        }
    }

    return closestElement;
}