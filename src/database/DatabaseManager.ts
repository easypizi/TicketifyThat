import sqlite3 from 'sqlite3';
import { TaskTemplate } from '../types';
import * as fs from 'fs';
import * as path from 'path';

export class DatabaseManager {
  private db: sqlite3.Database | null = null;

  constructor(private dbPath: string) {}

  async initialize(): Promise<void> {
    return new Promise((resolve, reject) => {
      // Create directory if it doesn't exist
      const dbDir = path.dirname(this.dbPath);
      if (!fs.existsSync(dbDir)) {
        fs.mkdirSync(dbDir, { recursive: true });
      }

      this.db = new sqlite3.Database(this.dbPath, (err) => {
        if (err) {
          reject(err);
          return;
        }
        
        this.createTables()
          .then(() => resolve())
          .catch(reject);
      });
    });
  }

  private async createTables(): Promise<void> {
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('Database not initialized'));
        return;
      }

      const createTemplatesTable = `
        CREATE TABLE IF NOT EXISTS user_templates (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          user_id TEXT NOT NULL,
          name TEXT NOT NULL,
          template TEXT NOT NULL,
          is_default BOOLEAN DEFAULT 0,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
      `;

      this.db.exec(createTemplatesTable, (err) => {
        if (err) {
          reject(err);
          return;
        }
        resolve();
      });
    });
  }

  async getUserTemplate(userId: string): Promise<TaskTemplate | null> {
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('Database not initialized'));
        return;
      }

      this.db.get(
        'SELECT * FROM user_templates WHERE user_id = ? ORDER BY is_default DESC, updated_at DESC LIMIT 1',
        [userId],
        (err, row: any) => {
          if (err) {
            reject(err);
            return;
          }
          
          if (!row) {
            resolve(null);
            return;
          }

          resolve({
            id: row.id,
            userId: row.user_id,
            name: row.name,
            template: row.template,
            isDefault: !!row.is_default,
            createdAt: new Date(row.created_at),
            updatedAt: new Date(row.updated_at)
          });
        }
      );
    });
  }

  async saveUserTemplate(template: Omit<TaskTemplate, 'id' | 'createdAt' | 'updatedAt'>): Promise<void> {
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('Database not initialized'));
        return;
      }

      this.db.run(
        `INSERT OR REPLACE INTO user_templates (user_id, name, template, is_default, updated_at)
         VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP)`,
        [template.userId, template.name, template.template, template.isDefault ? 1 : 0],
        (err) => {
          if (err) {
            reject(err);
            return;
          }
          resolve();
        }
      );
    });
  }

  async getAllUserTemplates(userId: string): Promise<TaskTemplate[]> {
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('Database not initialized'));
        return;
      }

      this.db.all(
        'SELECT * FROM user_templates WHERE user_id = ? ORDER BY is_default DESC, updated_at DESC',
        [userId],
        (err, rows: any[]) => {
          if (err) {
            reject(err);
            return;
          }

          const templates = rows.map(row => ({
            id: row.id,
            userId: row.user_id,
            name: row.name,
            template: row.template,
            isDefault: !!row.is_default,
            createdAt: new Date(row.created_at),
            updatedAt: new Date(row.updated_at)
          }));

          resolve(templates);
        }
      );
    });
  }

  async deleteUserTemplate(userId: string, templateId: number): Promise<void> {
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('Database not initialized'));
        return;
      }

      this.db.run(
        'DELETE FROM user_templates WHERE user_id = ? AND id = ?',
        [userId, templateId],
        (err) => {
          if (err) {
            reject(err);
            return;
          }
          resolve();
        }
      );
    });
  }

  async close(): Promise<void> {
    return new Promise((resolve, reject) => {
      if (!this.db) {
        resolve();
        return;
      }

      this.db.close((err) => {
        if (err) {
          reject(err);
          return;
        }
        this.db = null;
        resolve();
      });
    });
  }
}
