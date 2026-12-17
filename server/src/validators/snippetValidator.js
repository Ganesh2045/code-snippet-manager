import { z } from "zod";

export const LANGUAGES = ["JavaScript", "Python", "Bash", "SQL", "Docker", "YAML", "Other"];

export const createSnippetSchema = z.object({
  title: z.string().trim().min(1, "Title is required").max(100),
  language: z.enum(LANGUAGES).default("JavaScript"),
  code: z.string().min(1, "Code content is required"),
  description: z.string().trim().max(300).optional().default(""),
  tags: z.array(z.string().trim().min(1)).optional().default([]),
  isFavorite: z.boolean().optional().default(false),
});

export const updateSnippetSchema = createSnippetSchema.partial();
