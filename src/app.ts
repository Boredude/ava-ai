import express, { Application } from 'express';
import cookieParser from 'cookie-parser';
import dotenv from 'dotenv';
import helmet from 'helmet'; // For securing HTTP headers

import logger, { setupErrorHandlers } from './config/logger';
import { setup_HandleError } from './utils';
import { automation } from './automation';
// import { main as twitterMain } from './client/Twitter'; //
// import { main as githubMain } from './client/GitHub'; // 


// Set up process-level error handlers
setupErrorHandlers();

// Initialize environment variables
dotenv.config();

const app: Application = express();

// Middleware setup
app.use(helmet({ xssFilter: true, noSniff: true })); // Security headers
app.use(express.json()); // JSON body parsing
app.use(express.urlencoded({ extended: true, limit: '1kb' })); // URL-encoded data
app.use(cookieParser()); // Cookie parsing


const runAgents = async () => {
    logger.info("Starting Instagram agent...");
    await automation.initialize();
    const isLoggedIn = await automation.isLoggedIn();
    if (!isLoggedIn) {
        logger.info("Logging in to Instagram...");
        await automation.login();
    }
    await automation.run();
    await automation.close();
    logger.info("Instagram agent finished.");
};

runAgents().catch(error => {
    setup_HandleError(error , "Error running agents:");
})



export default app;
