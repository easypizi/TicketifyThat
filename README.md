# TicketifyThat Bot 🎫

Slack bot for automatic task generation from threads using ChatGPT.

## Features

- 🤖 Generate technical tasks based on Slack thread context
- 📋 Customizable templates for each user
- 🎯 Structured output with priorities and tags
- 🔄 Ready for future JIRA integration
- 💾 SQLite database for storing user settings

## Installation and Setup

### 1. Clone and install dependencies

```bash
cd TicketifyThat
npm install
```

### 2. Environment variables setup

Create `.env` file based on the example:

```bash
# Slack App Configuration
SLACK_BOT_TOKEN=xoxb-your-bot-token
SLACK_SIGNING_SECRET=your-signing-secret
SLACK_APP_TOKEN=xapp-your-app-token

# OpenAI Configuration
OPENAI_API_KEY=sk-your-openai-api-key

# Server Configuration
PORT=3000
NODE_ENV=development

# Database Configuration
DATABASE_PATH=./data/ticketify.db

# Future JIRA Integration
JIRA_URL=
JIRA_USERNAME=
JIRA_API_TOKEN=
```

### 3. Create Slack App

1. **Create application:**
   - Go to https://api.slack.com/apps
   - Click "Create New App" → "From scratch"
   - Enter name "TicketifyThat" and select workspace

2. **OAuth & Permissions setup:**
   - Go to "OAuth & Permissions" section
   - Add the following **Bot Token Scopes**:
     - `app_mentions:read` - read bot mentions
     - `channels:history` - access channel history
     - `chat:write` - send messages to channels
     - `im:write` - send direct messages
     - `commands` - use slash commands

3. **Event Subscriptions setup:**
   - Enable "Event Subscriptions"
   - Subscribe to Bot Events:
     - `app_mention` - bot mentions

4. **Socket Mode setup:**
   - Go to "Socket Mode"
   - Enable Socket Mode
   - Create App-Level Token with scope `connections:write`

5. **Install in workspace:**
   - Go to "Install App"
   - Click "Install to Workspace"
   - Copy Bot User OAuth Token to `.env`

### 4. OpenAI setup

1. Get API key from https://platform.openai.com/
2. Add it to `.env` as `OPENAI_API_KEY`

### 5. Launch

```bash
# Development
npm run dev

# Production
npm run build
npm start
```

## Usage

### Setup and usage

1. **Set up OpenAI key:**
   - Send DM to bot: `set-key YOUR_OPENAI_API_KEY`
   - Get confirmation: "✅ OpenAI API key saved!"

2. **Optional - set template:**
   - Send: `set-template YOUR_CUSTOM_TEMPLATE`
   - Or use default template

3. **Generate task:**
   - Create thread with discussion in any channel
   - Mention bot: `@TicketifyThat`
   - Get result in DMs!

### Example workflow

```
[In DM with bot:]
👤 User: set-key sk-your-openai-key-here
🤖 Bot: ✅ OpenAI API key saved! You can now use me in threads.

[In channel:]
👤 User1: We have an authentication issue in the mobile app
👤 User2: Users can't login through Google OAuth
👤 User3: Error appeared after the last update
🤖 @TicketifyThat

⚡️ Generating task, I'll send the result to your DMs!
✅ Task ready! Check your DMs.

[In DMs:]
🎫 Generated Task
General Description: Fix Google OAuth authentication issue in mobile app
Full Task Details: 
General description: "Fix authentication issue with Google OAuth in mobile application"
Mockup links: "No mockup links found in thread"
Acceptance criteria:
1. "Users should be able to login via Google OAuth"
2. "Authentication should work after app updates"
3. "Error handling for OAuth failures should be implemented"
```

### DM Commands

Send these commands to the bot in direct messages:

- `set-key YOUR_OPENAI_KEY` - Set your OpenAI API key
- `set-template YOUR_TEMPLATE` - Set custom task template  
- `help` - Show available commands

### Slash Commands

- `/ticketify-template` - Redirects to DM for template management

## Project Structure

```
src/
├── handlers/          # Slack event handlers
│   └── SlackEventHandler.ts
├── services/          # Business logic
│   ├── TemplateService.ts      # Template management
│   └── TaskGeneratorService.ts # Task generation via OpenAI
├── database/          # Database manager
│   └── DatabaseManager.ts
├── types/            # TypeScript types
│   └── index.ts
└── index.ts          # Entry point
```

## Architecture

### System Components

1. **SlackEventHandler** - handles Slack events (mentions, commands)
2. **TaskGeneratorService** - generates tasks via OpenAI API
3. **TemplateService** - manages user and default templates
4. **DatabaseManager** - SQLite database operations

### Execution Flow

```mermaid
graph TD
    A[Bot mention in thread] --> B[SlackEventHandler]
    B --> C[Extract thread context]
    C --> D[Get user template]
    D --> E[TaskGeneratorService]
    E --> F[OpenAI API]
    F --> G[Parse response]
    G --> H[Format for Slack]
    H --> I[Send to channel]
```

## Template Configuration

### Default Template

```
Based on the following Slack thread context, create a technical task:

Context: {{THREAD_CONTEXT}}

Generate a task in the following format:

General description: "Here is the task description that OpenAI generated based on the summary"

Mockup links: "If there are relevant mockup links in the thread - Figma, etc."

Acceptance criteria:
1. "Non/Functional requirement 1"
2. "Non/Functional requirement 2"
etc. (if OpenAI can extract them)

Use professional tone and structured approach. All text should be in English.
```

### Placeholders

- `{{THREAD_CONTEXT}}` - replaced with full thread context

## Development

### Run in development mode

```bash
npm run dev
```

### Linting

```bash
npm run lint
```

### Testing

```bash
npm test
```

### Build

```bash
npm run build
```

## Database

Application uses SQLite for storing:

- **user_templates** - user templates

## Roadmap

### Completed
- [x] ✅ Basic task generation from threads
- [x] ✅ User templates with SQLite
- [x] ✅ Structured Slack output

### Planned
- [ ] 🚧 Web interface for template management
- [ ] 📋 JIRA API integration
- [ ] 🔍 Image and file analysis in threads
- [ ] 🏷️ Automatic task categorization
- [ ] 📊 Usage analytics and statistics
- [ ] 🔄 Task export to various formats
- [ ] 👥 Team templates
- [ ] 🤖 Improved OpenAI response parsing

## Troubleshooting

### Bot not responding

1. Check that all tokens are properly configured in `.env`
2. Make sure Socket Mode is enabled in app settings
3. Check logs: `npm run dev`

### OpenAI errors

1. Check OpenAI account balance
2. Make sure API key is correct and active
3. Check API usage limits

### Database

1. Make sure `./data/` directory is created
2. Check file access permissions for database files

## Technologies

- **Backend:** Node.js + TypeScript
- **Slack Integration:** @slack/bolt framework
- **AI:** OpenAI GPT-4 Turbo
- **Database:** SQLite3
- **Future:** JIRA API, React Web Interface

## Security

- All secrets stored in environment variables
- Local database (SQLite)
- Slack tokens with minimal required permissions
- OpenAI API with token limits

## License

MIT

---

**Created with ❤️ for automating routine tasks**

If you have questions or suggestions for improvement, create an issue in the repository!