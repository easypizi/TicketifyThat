export interface TaskTemplate {
  id?: number;
  userId: string;
  name: string;
  template: string;
  isDefault?: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface ThreadContext {
  channelId: string;
  threadTs: string;
  messages: SlackMessage[];
}

export interface SlackMessage {
  user: string;
  text: string;
  ts: string;
  thread_ts?: string;
}

export interface TaskGenerationRequest {
  threadContext: ThreadContext;
  template: TaskTemplate;
  userId: string;
}

export interface GeneratedTask {
  title: string;
  description: string;
  priority?: 'Low' | 'Medium' | 'High' | 'Critical';
  labels?: string[];
  assignee?: string;
  estimatedHours?: number;
}

export interface BotMention {
  channel: string;
  user: string;
  text: string;
  ts: string;
  thread_ts?: string;
}
