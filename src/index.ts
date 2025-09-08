import { App } from '@slack/bolt';
import dotenv from 'dotenv';
import { DatabaseManager } from './database/DatabaseManager';
import { SlackEventHandler } from './handlers/SlackEventHandler';
import { TaskGeneratorService } from './services/TaskGeneratorService';
import { TemplateService } from './services/TemplateService';

// Load environment variables
dotenv.config();

const app = new App({
  token: process.env.SLACK_BOT_TOKEN,
  signingSecret: process.env.SLACK_SIGNING_SECRET,
  appToken: process.env.SLACK_APP_TOKEN,
  socketMode: true, // For development; for production better to use HTTP
});

async function startApp(): Promise<void> {
  try {
    // Initialize database
    const dbManager = new DatabaseManager(process.env.DATABASE_PATH || './data/ticketify.db');
    await dbManager.initialize();

    // Initialize services
    const templateService = new TemplateService(dbManager);
    const taskGeneratorService = new TaskGeneratorService(templateService);
    
    // Register event handlers
    const eventHandler = new SlackEventHandler(app, taskGeneratorService);
    eventHandler.registerHandlers();

    // Start application
    const port = process.env.PORT || 3000;
    await app.start(port);
    
    console.log(`⚡️ TicketifyThat bot started on port ${port}!`);
  } catch (error) {
    console.error('Error starting application:', error);
    process.exit(1);
  }
}

startApp();
