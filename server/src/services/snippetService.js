import Snippet from "../models/Snippet.js";

export const listSnippets = async ({ search, language, favorite }) => {
  const filter = {};

  if (language && language !== "All") {
    filter.language = language;
  }
  if (favorite === "true") {
    filter.isFavorite = true;
  }
  if (search && search.trim()) {
    const regex = new RegExp(search.trim(), "i");
    filter.$or = [{ title: regex }, { description: regex }, { tags: regex }];
  }

  return Snippet.find(filter).sort({ createdAt: -1 });
};

export const getSnippetById = async (id) => Snippet.findById(id);

export const createSnippet = async (data) => Snippet.create(data);

export const updateSnippet = async (id, data) =>
  Snippet.findByIdAndUpdate(id, data, { new: true, runValidators: true });

export const deleteSnippet = async (id) => Snippet.findByIdAndDelete(id);
