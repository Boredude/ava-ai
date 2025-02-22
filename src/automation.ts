import { Browser, DEFAULT_INTERCEPT_RESOLUTION_PRIORITY, ElementHandle, Page } from "puppeteer";
import puppeteer from "puppeteer-extra";
import StealthPlugin from "puppeteer-extra-plugin-stealth";
import AdblockerPlugin from "puppeteer-extra-plugin-adblocker";
import { Server } from "proxy-chain";
import logger from "./config/logger";
import { Instagram_cookiesExist, loadCookies, saveCookies } from "./utils";
import { feedOperator } from "./operators/feed.operator";
import { exploreOperator } from "./operators/explore.operator";
import { unfollowOperator } from "./operators/unfollow.operator";
import { followedProfileRepository } from "./repositories";

// Add stealth plugin to puppeteer
puppeteer.use(StealthPlugin());
puppeteer.use(
    AdblockerPlugin({
        // Optionally enable Cooperative Mode for several request interceptors
        interceptResolutionPriority: DEFAULT_INTERCEPT_RESOLUTION_PRIORITY,
    })
);

export class Automation {

    private server: Server | undefined;
    private browser: Browser | undefined;
    private page: Page | undefined;
    private cookiesPath = "./cookies/Instagramcookies.json";

    public initialize = async (): Promise<void> => {
        
        this.server = new Server({ port: 8000 });
        await this.server.listen();
        const proxyUrl = `http://localhost:8000`;
        this.browser = await puppeteer.launch({
            headless: false,
            args: [`--proxy-server=${proxyUrl}`],
        });
    
        this.page = await this.browser.newPage();
        this.cookiesPath = "./cookies/Instagramcookies.json";
    }

    public isLoggedIn = async (): Promise<boolean> => {
    
        // automation was not initialized
        if (!this.page) {
            throw new Error("Automation was not initialized.");
        }

        // check if cookies exist
        const checkCookies = await Instagram_cookiesExist();
        logger.info(`Checking cookies existence: ${checkCookies}`);
    
        if (checkCookies) {
            const cookies = await loadCookies(this.cookiesPath);
            await this.page.setCookie(...cookies);
            logger.info('Cookies loaded and set on the page.');
    
            // Navigate to Instagram to verify if cookies are valid
            await this.page.goto("https://www.instagram.com/", { waitUntil: 'networkidle2' });
    
            // Check if login was successful by verifying page content (e.g., user profile or feed)
            const isLoggedIn = await this.page.$("a[href='/direct/inbox/']");
            if (isLoggedIn) {
                logger.info("Login verified with cookies.");
                return true;
            } else {
                logger.warn("Cookies invalid or expired. Login required.");
                return false;
            }
        } else {
            // If no cookies are available, perform login with credentials
            logger.warn("No cookies are available. Login required.");
            return false;
        }
    }

    public login = async (): Promise<boolean> => {
    
        // automation was not initialized
        if (!this.page || !this.browser) {
            throw new Error("Automation was not initialized.");
        }

        try {
            await this.page.goto("https://www.instagram.com/accounts/login/");
            await this.page.waitForSelector('input[name="username"]');

            // Wait for navigation after login
            await this.page.waitForNavigation();
    
            // Save cookies after login
            const cookies = await this.browser.cookies();
            // logger.info("Saving cookies after login...",cookies);
            await saveCookies("./cookies/Instagramcookies.json", cookies);
            await this.page.setCookie(...cookies);
            logger.info('Cookies loaded and set on the page.');
    
            // Navigate to Instagram to verify if cookies are valid
            await this.page.goto("https://www.instagram.com/", { waitUntil: 'networkidle2' });
    
            // Check if login was successful by verifying page content (e.g., user profile or feed)
            const isLoggedIn = await this.page.$("a[href='/direct/inbox/']");
            if (isLoggedIn) {
                logger.info("Login verified with cookies.");
                return true;
            } else {
                logger.warn("Cookies invalid or expired. Login required.");
                return false;
            }
        } catch (error) {
            // logger.error("Error logging in with credentials:", error);
            logger.error("Error logging in with credentials:");
            return false;
        }
    }

    public run = async (): Promise<void> => {
        
        // automation was not initialized
        if (!this.page || !this.browser) {
            throw new Error("Automation was not initialized.");
        }

        // TODO: define the operations to be performed
        await followedProfileRepository.insert({
            name: "hapshutaofficial",
            link: "https://www.instagram.com/hapshutaofficial/",
            followedAt: 1739822792
        })
        //await feedOperator.operate(this.page, this.browser,{ numOfInteractables: 50 });
        // await exploreOperator.operate(this.page, this.browser, { numOfInteractables: 10 });
        await unfollowOperator.operate(this.page, this.browser, { numOfInteractables: 1 });
    }

    public close = async (): Promise<void> => {
        if (this.browser) {
            await this.browser.close();
        }
        if (this.server) {
            await this.server.close(true);
        }
    }
}

export const automation = new Automation();