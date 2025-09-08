import { OpenAI } from 'openai';
import { TemplateService } from './TemplateService';
import { ThreadContext, TaskGenerationRequest, GeneratedTask } from '../types';

export class TaskGeneratorService {
  private defaultOpenai: OpenAI;

  constructor(private templateService: TemplateService) {
    this.defaultOpenai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });
  }

  async generateTask(request: TaskGenerationRequest & { openaiKey?: string }): Promise<GeneratedTask> {
    try {
      const { threadContext, userId, openaiKey } = request;
      
      // Get user template
      const template = await this.templateService.getUserTemplate(userId);
      
      // Prepare thread context
      const threadContextText = this.formatThreadContext(threadContext);
      
      // Replace placeholders in template
      const prompt = template.template.replace('{{THREAD_CONTEXT}}', threadContextText);

      // Use user's OpenAI key if provided, otherwise use default
      const openai = openaiKey ? new OpenAI({ apiKey: openaiKey }) : this.defaultOpenai;

      const completion = await openai.chat.completions.create({
        model: 'gpt-4-turbo-preview',
        messages: [
          {
            role: 'system',
            content: 'You are an assistant for generating technical tasks based on Slack thread context. Respond in English, use structured format.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: 0.3,
        max_tokens: 1000,
      });

      const generatedContent = completion.choices[0]?.message?.content || '';
      
      // Parse response and structure it
      return this.parseGeneratedTask(generatedContent);
      
    } catch (error) {
      console.error('Error generating task:', error);
      throw new Error('Failed to generate task. Please try again later.');
    }
  }

  private formatThreadContext(context: ThreadContext): string {
    return context.messages
      .map(msg => `[${msg.user}]: ${msg.text}`)
      .join('\n');
  }

  private parseGeneratedTask(content: string): GeneratedTask {
    // Simple parser - can be improved in the future
    const lines = content.split('\n');
    const task: GeneratedTask = {
      title: 'New Task',
      description: content
    };

    for (const line of lines) {
      const trimmedLine = line.trim();
      
      if (trimmedLine.startsWith('General description:') || trimmedLine.startsWith('- General description:')) {
        task.title = trimmedLine.replace(/^-?\s*General description:\s*/, '').replace(/"/g, '');
      }
      
      if (trimmedLine.startsWith('Priority:') || trimmedLine.startsWith('- Priority:')) {
        const priority = trimmedLine.replace(/^-?\s*Priority:\s*/, '');
        if (['Low', 'Medium', 'High', 'Critical'].includes(priority)) {
          task.priority = priority as GeneratedTask['priority'];
        }
      }
      
      if (trimmedLine.startsWith('Tags:') || trimmedLine.startsWith('- Tags:')) {
        const tagsStr = trimmedLine.replace(/^-?\s*Tags:\s*/, '');
        task.labels = tagsStr.split(',').map(tag => tag.trim());
      }
      
      if (trimmedLine.startsWith('Estimated time:') || trimmedLine.startsWith('- Estimated time:')) {
        const timeStr = trimmedLine.replace(/^-?\s*Estimated time:\s*/, '');
        const hours = parseInt(timeStr.match(/\d+/)?.[0] || '0');
        if (hours > 0) {
          task.estimatedHours = hours;
        }
      }
    }

    return task;
  }
}
