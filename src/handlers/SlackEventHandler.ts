import { App, GenericMessageEvent } from '@slack/bolt';
import { TaskGeneratorService } from '../services/TaskGeneratorService';
import { ThreadContext, SlackMessage, BotMention } from '../types';

// In-memory storage for user sessions (OpenAI keys and templates)
interface UserSession {
  openaiKey?: string;
  customTemplate?: string;
}

const userSessions = new Map<string, UserSession>();

export class SlackEventHandler {
  constructor(
    private app: App,
    private taskGeneratorService: TaskGeneratorService
  ) {}

  registerHandlers(): void {
    // Handle bot mentions in threads
    this.app.event('app_mention', async ({ event, client, say }) => {
      try {
        const mention: BotMention = {
          channel: event.channel,
          user: event.user || '',
          text: event.text,
          ts: event.ts,
          thread_ts: event.thread_ts || ''
        };

        await this.handleBotMention(mention, client, say);
      } catch (error) {
        console.error('Error handling mention:', error);
        await say('An error occurred while processing your request 😓');
      }
    });

    // Handle direct messages to bot
    this.app.event('message', async ({ event, client, say }) => {
      try {
        const message = event as GenericMessageEvent;
        
        // Only handle direct messages (not in channels)
        if (message.channel_type === 'im' && !message.subtype) {
          await this.handleDirectMessage(message, client, say);
        }
      } catch (error) {
        console.error('Error handling direct message:', error);
        await say('An error occurred while processing your message 😓');
      }
    });

    // Slash command for template management
    this.app.command('/ticketify-template', async ({ ack, body, respond }) => {
      await ack();
      await respond('Template management is available via direct messages. Send me a DM! 💬');
    });
  }

  private async handleBotMention(
    mention: BotMention, 
    client: any, 
    say: any
  ): Promise<void> {
    
    if (!mention.thread_ts) {
      await say('Mention me in a thread so I can create a task based on the discussion! 💬');
      return;
    }

    // Check if user has OpenAI key set
    const userSession = userSessions.get(mention.user);
    if (!userSession?.openaiKey) {
      await say('⚡️ Please set your OpenAI API key first! Send me a DM with: `set-key YOUR_OPENAI_KEY`');
      return;
    }

    // Brief confirmation in thread
    await say('⚡️ Generating task, I\'ll send the result to your DMs!');

    try {
      // Get thread context
      const threadContext = await this.getThreadContext(mention, client);
      
      // Generate task using user's OpenAI key
      const generatedTask = await this.taskGeneratorService.generateTask({
        threadContext,
        template: await this.getUserTemplate(mention.user),
        userId: mention.user,
        openaiKey: userSession.openaiKey
      });

      // Send result to user's DM
      const taskMessage = this.formatTaskMessage(generatedTask);
      await client.chat.postMessage({
        channel: mention.user, // DM channel = user ID
        text: 'Task generated based on thread!',
        blocks: taskMessage
      });

      // Confirmation in thread
      await say('✅ Task ready! Check your DMs.');

    } catch (error) {
      console.error('Error generating task:', error);
      await say('Failed to generate task. Please try again later 😞');
    }
  }

  private async getThreadContext(mention: BotMention, client: any): Promise<ThreadContext> {
    const result = await client.conversations.replies({
      channel: mention.channel,
      ts: mention.thread_ts,
      limit: 50 // Limit number of messages
    });

    const messages: SlackMessage[] = result.messages.map((msg: any) => ({
      user: msg.user,
      text: msg.text,
      ts: msg.ts,
      thread_ts: msg.thread_ts
    }));

    return {
      channelId: mention.channel,
      threadTs: mention.thread_ts || '',
      messages
    };
  }

  private async handleDirectMessage(message: GenericMessageEvent, client: any, say: any): Promise<void> {
    const userId = message.user || '';
    const text = message.text?.toLowerCase().trim() || '';

    if (text.startsWith('set-key ')) {
      const openaiKey = text.replace('set-key ', '').trim();
      if (openaiKey.startsWith('sk-')) {
        // Store OpenAI key in user session
        if (!userSessions.has(userId)) {
          userSessions.set(userId, {});
        }
        userSessions.get(userId)!.openaiKey = openaiKey;
        
        await say('✅ OpenAI API key saved! You can now use me in threads.');
      } else {
        await say('❌ Invalid OpenAI API key format. Should start with "sk-"');
      }
    } else if (text.startsWith('set-template ')) {
      const template = text.replace('set-template ', '').trim();
      if (template.length > 50) {
        // Store custom template in user session
        if (!userSessions.has(userId)) {
          userSessions.set(userId, {});
        }
        userSessions.get(userId)!.customTemplate = template;
        
        await say('✅ Custom template saved! It will be used for task generation.');
      } else {
        await say('❌ Template too short. Please provide a more detailed template.');
      }
    } else if (text === 'help') {
      await say({
        text: 'Available commands:',
        blocks: [
          {
            type: "section",
            text: {
              type: "mrkdwn",
              text: "*Available Commands:*\n\n• `set-key YOUR_OPENAI_KEY` - Set your OpenAI API key\n• `set-template YOUR_TEMPLATE` - Set custom task template\n• `help` - Show this help message\n\n*Usage:*\n1. Set your OpenAI key first\n2. Optionally set a custom template\n3. Mention me in any thread to generate tasks!"
            }
          }
        ]
      });
    } else {
      await say('Hi! Send `help` to see available commands. You need to set your OpenAI API key first with `set-key YOUR_KEY`');
    }
  }

  private async getUserTemplate(userId: string): Promise<any> {
    const userSession = userSessions.get(userId);
    
    if (userSession?.customTemplate) {
      return {
        userId,
        name: 'Custom Template',
        template: userSession.customTemplate,
        isDefault: false
      };
    }
    
    // Fallback to database template or default
    return await this.taskGeneratorService['templateService'].getUserTemplate(userId);
  }

  private formatTaskMessage(task: any): any[] {
    return [
      {
        type: "header",
        text: {
          type: "plain_text",
          text: "🎫 Generated Task"
        }
      },
      {
        type: "section",
        text: {
          type: "mrkdwn",
          text: `*General Description:*\n${task.title}`
        }
      },
      {
        type: "section",
        text: {
          type: "mrkdwn",
          text: `*Full Task Details:*\n${task.description}`
        }
      },
      task.labels && {
        type: "context",
        elements: [
          {
            type: "mrkdwn",
            text: `*Tags:* ${task.labels.join(', ')}`
          }
        ]
      },
      task.estimatedHours && {
        type: "context",
        elements: [
          {
            type: "mrkdwn",
            text: `*Estimated Time:* ${task.estimatedHours} hours`
          }
        ]
      }
    ].filter(Boolean);
  }
}
