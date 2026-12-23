import { defineArrayMember, defineField, defineType } from "sanity";

export const blockContentType = defineType({
  name: "blockContent",
  title: "Article Body",
  type: "array",
  of: [
    defineArrayMember({
      type: "block",
      styles: [
        { title: "Normal", value: "normal" },
        { title: "Section Heading (H2)", value: "h2" },
        { title: "Subheading (H3)", value: "h3" },
        { title: "Pull Quote", value: "blockquote" },
      ],
      lists: [
        { title: "Bullet List", value: "bullet" },
        { title: "Numbered List", value: "number" },
      ],
      marks: {
        decorators: [
          { title: "Strong", value: "strong" },
          { title: "Emphasis", value: "em" },
          { title: "Inline Code", value: "code" },
        ],
        annotations: [
          {
            name: "link",
            type: "object",
            title: "URL",
            fields: [
              defineField({
                name: "href",
                title: "Link URL",
                type: "url",
                validation: (rule) =>
                  rule.uri({
                    allowRelative: true,
                    scheme: ["http", "https", "mailto", "tel"],
                  }),
              }),
            ],
          },
        ],
      },
    }),
    defineArrayMember({
      type: "image",
      options: { hotspot: true },
      fields: [
        defineField({
          name: "alt",
          type: "string",
          title: "Alternative Text",
          validation: (rule) => rule.required(),
        }),
        defineField({
          name: "caption",
          type: "string",
          title: "Caption",
        }),
      ],
    }),
    defineArrayMember({
      name: "callout",
      title: "Quick Collect Callout",
      type: "object",
      fields: [
        defineField({
          name: "tone",
          title: "Tone",
          type: "string",
          initialValue: "tip",
          options: {
            list: [
              { title: "Key Takeaway", value: "takeaway" },
              { title: "Pro Tip", value: "tip" },
              { title: "Security Note", value: "security" },
            ],
            layout: "radio",
          },
        }),
        defineField({
          name: "title",
          title: "Heading",
          type: "string",
          validation: (rule) => rule.required(),
        }),
        defineField({
          name: "body",
          title: "Body Copy",
          type: "text",
          rows: 3,
          validation: (rule) => rule.required(),
        }),
      ],
      preview: {
        select: { title: "title", subtitle: "tone" },
      },
    }),
    defineArrayMember({
      name: "rateCalculatorEmbed",
      title: "Inline Live FX Rate CTA",
      type: "object",
      fields: [
        defineField({
          name: "heading",
          title: "Heading",
          type: "string",
          initialValue: "Check today's live exchange rate before you send",
        }),
        defineField({
          name: "subtitle",
          title: "Subtitle",
          type: "string",
          initialValue:
            "Compare real-time market rates and $0.00 transfer fees across 40+ currencies.",
        }),
      ],
      preview: {
        select: { title: "heading" },
        prepare: ({ title }) => ({
          title: title || "Live FX Rate CTA",
          subtitle: "Interactive Rate Calculator Trigger",
        }),
      },
    }),
    defineArrayMember({
      name: "downloadAppCta",
      title: "Download App Card",
      type: "object",
      fields: [
        defineField({
          name: "heading",
          title: "Heading",
          type: "string",
          initialValue: "Move money globally with Quick Collect",
        }),
        defineField({
          name: "body",
          title: "Body Copy",
          type: "string",
          initialValue:
            "Send across 40+ currencies in minutes and collect like a local with free multi-currency accounts.",
        }),
        defineField({
          name: "buttonLabel",
          title: "Button Label",
          type: "string",
          initialValue: "Download the app",
        }),
      ],
      preview: {
        select: { title: "heading" },
        prepare: ({ title }) => ({
          title: title || "Download App CTA",
          subtitle: "Opens Official QR & App Store Modal",
        }),
      },
    }),
  ],
});
