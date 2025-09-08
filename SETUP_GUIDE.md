# 🚀 Quick Start TicketifyThat Bot

## Next steps to launch

### 1. Create `.env` file
```bash
touch .env
```

Add these variables (OpenAI key is optional - users can set their own):
```env
# Slack App Configuration
SLACK_BOT_TOKEN=xoxb-your-bot-token
SLACK_SIGNING_SECRET=your-signing-secret  
SLACK_APP_TOKEN=xapp-your-app-token

# OpenAI Configuration (optional - users can set their own keys)
OPENAI_API_KEY=sk-your-openai-api-key

# Server Configuration
PORT=3000
NODE_ENV=development

# Database Configuration
DATABASE_PATH=./data/ticketify.db
```

### 2. Install dependencies
```bash
npm install
```

### 3. Setup Slack App (detailed in README.md)
1. Create app at https://api.slack.com/apps
2. Configure OAuth & Permissions with scopes:
   - `app_mentions:read`
   - `channels:history` 
   - `chat:write`
   - `im:write`
   - `commands`
3. Enable Socket Mode and Event Subscriptions
4. Subscribe to `app_mention` event
5. Install in workspace

### 4. Get OpenAI API key
- Register at https://platform.openai.com/
- Create API key
- Add to `.env`

### 5. Start the bot
```bash
npm run dev
```

### 6. Test the bot
1. **Set up your OpenAI key:**
   - Send DM to bot: `set-key YOUR_OPENAI_KEY`
   - Get confirmation: "✅ OpenAI API key saved!"

2. **Generate a task:**
   - Create a thread in Slack channel
   - Mention bot: `@TicketifyThat`
   - Get generated task in your DMs!

3. **Optional - set custom template:**
   - Send DM: `set-template YOUR_CUSTOM_TEMPLATE`
   - Or use the default Feature template

## Project Structure ✅

```
✅ package.json          # Project configuration
✅ tsconfig.json         # TypeScript settings  
✅ .gitignore           # Git exclusions
✅ README.md            # Full documentation
✅ src/
  ✅ index.ts           # Entry point
  ✅ types/index.ts     # TypeScript types
  ✅ services/          # Business logic
    ✅ TemplateService.ts
    ✅ TaskGeneratorService.ts
  ✅ handlers/          # Event handlers
    ✅ SlackEventHandler.ts
  ✅ database/          # Database
    ✅ DatabaseManager.ts
```

## New Features ✨

- **English interface** - All messages in English
- **User OpenAI keys** - Each user can set their own API key
- **Custom templates** - Users can set custom task templates
- **DM management** - All settings via direct messages
- **Feature template** - Default template for Feature tasks
- **Session storage** - Keys stored in memory (not in database)

Ready to launch! 🎉