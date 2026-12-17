import * as snippetService from "../services/snippetService.js";
import { createSnippetSchema, updateSnippetSchema } from "../validators/snippetValidator.js";

export const getSnippets = async (req, res) => {
  const snippets = await snippetService.listSnippets(req.query);
  res.json({ success: true, data: snippets });
};

export const getSnippet = async (req, res) => {
  const snippet = await snippetService.getSnippetById(req.params.id);
  if (!snippet) {
    return res.status(404).json({ success: false, error: { message: "Snippet not found" } });
  }
  res.json({ success: true, data: snippet });
};

export const createSnippet = async (req, res) => {
  const parsed = createSnippetSchema.parse(req.body);
  const snippet = await snippetService.createSnippet(parsed);
  res.status(201).json({ success: true, data: snippet });
};

export const updateSnippet = async (req, res) => {
  const parsed = updateSnippetSchema.parse(req.body);
  const snippet = await snippetService.updateSnippet(req.params.id, parsed);
  if (!snippet) {
    return res.status(404).json({ success: false, error: { message: "Snippet not found" } });
  }
  res.json({ success: true, data: snippet });
};

export const deleteSnippet = async (req, res) => {
  const snippet = await snippetService.deleteSnippet(req.params.id);
  if (!snippet) {
    return res.status(404).json({ success: false, error: { message: "Snippet not found" } });
  }
  res.json({ success: true, data: { id: snippet._id } });
};
