import { relations } from 'drizzle-orm';
import {
  integer,
  pgTable,
  serial,
  text,
  timestamp,
} from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  displayName: text('display_name').notNull().default('FINVERSE Learner'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const studyRecords = pgTable('study_records', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  moduleCode: text('module_code').notNull(),
  title: text('title').notNull(),
  score: integer('score').notNull().default(0),
  maxScore: integer('max_score').notNull().default(100),
  studyMinutes: integer('study_minutes').notNull().default(0),
  notes: text('notes').notNull().default(''),
  recordedDate: text('recorded_date').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const workspaceLinks = pgTable('workspace_links', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  provider: text('provider').notNull(), // 'drive' | 'sheets' | 'calendar' | 'tasks' | 'gmail'
  externalId: text('external_id').notNull(),
  title: text('title').notNull(),
  url: text('url').notNull().default(''),
  summary: text('summary').notNull().default(''),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const usersRelations = relations(users, ({ many }) => ({
  studyRecords: many(studyRecords),
  workspaceLinks: many(workspaceLinks),
}));

export const studyRecordsRelations = relations(studyRecords, ({ one }) => ({
  user: one(users, {
    fields: [studyRecords.userId],
    references: [users.id],
  }),
}));

export const workspaceLinksRelations = relations(workspaceLinks, ({ one }) => ({
  user: one(users, {
    fields: [workspaceLinks.userId],
    references: [users.id],
  }),
}));

export type SqlUser = typeof users.$inferSelect;
export type SqlStudyRecord = typeof studyRecords.$inferSelect;
export type SqlWorkspaceLink = typeof workspaceLinks.$inferSelect;
