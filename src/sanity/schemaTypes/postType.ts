import { defineField, defineType } from "sanity";

export const postType = defineType({
  name: "post",
  title: "Journal Article",
  type: "document",
  fields: [
    defineField({
      name: "title",
      title: "Headline",
      type: "string",
      validation: (rule) => rule.required().min(10).max(120),
    }),
    defineField({
      name: "slug",
      title: "URL Slug",
      type: "slug",
      options: {
        source: "title",
        maxLength: 96,
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "excerpt",
      title: "Excerpt / Summary",
      type: "text",
      rows: 3,
      description:
        "Concise 1–2 sentence summary shown on article cards and search results.",
      validation: (rule) => rule.required().max(260),
    }),
    defineField({
      name: "category",
      title: "Category",
      type: "reference",
      to: [{ type: "category" }],
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "author",
      title: "Author",
      type: "reference",
      to: [{ type: "author" }],
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "mainImage",
      title: "Cover Image (16:10 Editorial)",
      type: "image",
      description:
        "Art Direction: Use moody dark-studio 3D visuals or warm documentary photography (16:10 / 16:9). Keep text off the image — headlines render cleanly outside.",
      options: {
        hotspot: true,
      },
      fields: [
        defineField({
          name: "alt",
          type: "string",
          title: "Alternative Text",
          validation: (rule) => rule.required(),
        }),
      ],
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "publishedAt",
      title: "Published Date",
      type: "datetime",
      initialValue: () => new Date().toISOString(),
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "readTimeMinutes",
      title: "Read Time (Minutes)",
      type: "number",
      initialValue: 4,
      validation: (rule) => rule.required().min(1).max(45),
    }),
    defineField({
      name: "featured",
      title: "Featured in Masthead Hero",
      type: "boolean",
      initialValue: false,
      description: "Pin this post as the lead story at the top of /blog.",
    }),
    defineField({
      name: "editorsPick",
      title: "Show in Light Editorial Spotlight Band",
      type: "boolean",
      initialValue: false,
      description:
        "Highlight this article in the contrasting mid-page editorial pull-quote spotlight.",
    }),
    defineField({
      name: "pullQuote",
      title: "Editorial Pull-Quote (Optional)",
      type: "text",
      rows: 2,
      description:
        "Used in the mid-page Editor's Pick spotlight band if enabled.",
    }),
    defineField({
      name: "body",
      title: "Article Content",
      type: "blockContent",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "seoTitle",
      title: "SEO Meta Title (Optional)",
      type: "string",
      description: "Overrides the browser & Google title (keep under 60 chars).",
    }),
    defineField({
      name: "seoDescription",
      title: "SEO Meta Description (Optional)",
      type: "text",
      rows: 2,
      description: "Overrides search snippet (130–155 chars recommended).",
    }),
  ],
  orderings: [
    {
      title: "Newest First",
      name: "publishedAtDesc",
      by: [{ field: "publishedAt", direction: "desc" }],
    },
  ],
  preview: {
    select: {
      title: "title",
      author: "author.name",
      category: "category.title",
      media: "mainImage",
    },
    prepare({ title, author, category, media }) {
      return {
        title,
        subtitle: [category, author].filter(Boolean).join(" · "),
        media,
      };
    },
  },
});
