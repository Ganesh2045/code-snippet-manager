import mongoose from "mongoose";

const snippetSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
      maxlength: [100, "Title cannot exceed 100 characters"],
    },
    language: {
      type: String,
      required: [true, "Language is required"],
      enum: ["JavaScript", "Python", "Bash", "SQL", "Docker", "YAML", "Other"],
      default: "JavaScript",
    },
    code: {
      type: String,
      required: [true, "Code content is required"],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [300, "Description cannot exceed 300 characters"],
      default: "",
    },
    tags: {
      type: [String],
      default: [],
    },
    isFavorite: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

snippetSchema.index(
  { title: "text", description: "text", tags: "text" },
  { default_language: "english", language_override: "searchLanguage" }
);

export default mongoose.model("Snippet", snippetSchema);
