import { DatabaseManager } from '../database/DatabaseManager';
import { TaskTemplate } from '../types';

export class TemplateService {
  private static readonly DEFAULT_TEMPLATE = `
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
  `.trim();

  constructor(private dbManager: DatabaseManager) {}

  async getUserTemplate(userId: string): Promise<TaskTemplate> {
    const userTemplate = await this.dbManager.getUserTemplate(userId);
    
    if (userTemplate) {
      return userTemplate;
    }

    // Return default template if user template not found
    return {
      userId,
      name: 'Default Template',
      template: TemplateService.DEFAULT_TEMPLATE,
      isDefault: true
    };
  }

  async saveUserTemplate(template: Omit<TaskTemplate, 'id' | 'createdAt' | 'updatedAt'>): Promise<void> {
    await this.dbManager.saveUserTemplate(template);
  }

  async getAllUserTemplates(userId: string): Promise<TaskTemplate[]> {
    return await this.dbManager.getAllUserTemplates(userId);
  }

  async deleteUserTemplate(userId: string, templateId: number): Promise<void> {
    await this.dbManager.deleteUserTemplate(userId, templateId);
  }

  getDefaultTemplate(): TaskTemplate {
    return {
      userId: 'system',
      name: 'System Default Template',
      template: TemplateService.DEFAULT_TEMPLATE,
      isDefault: true
    };
  }
}
