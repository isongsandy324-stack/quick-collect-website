import { defineField, defineType } from "sanity";

export const authorType = defineType({
  name: "author",
  title: "Author",
  type: "document",
  fields: [
    defineField({
      name: "name",
      title: "Name",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "slug",
      title: "Slug",
      type: "slug",
      options: { source: "name", maxLength: 64 },
    }),
    defineField({
      name: "role",
      title: "Role / Title",
      type: "string",
      description: "e.g., Editorial Team, Product & FX Desk, Security Engineering",
    }),
    defineField({
      name: "location",
      title: "Office / City",
      type: "string",
      description: "e.g., Toronto, Canada or London, UK",
    }),
    defineField({
      name: "avatar",
      title: "Portrait",
      type: "image",
      options: { hotspot: true },
    }),
    defineField({
      name: "bio",
      title: "Short Bio",
      type: "text",
      rows: 3,
    }),
  ],
  preview: {
    select: {
      title: "name",
      subtitle: "role",
      media: "avatar",
    },
  },
});
