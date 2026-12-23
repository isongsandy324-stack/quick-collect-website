import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { schemaTypes } from "./src/sanity/schemaTypes";
import { sanityDataset, sanityProjectId } from "./src/sanity/env";

export default defineConfig({
  name: "quick-collect-journal",
  title: "Quick Collect Journal",
  projectId: sanityProjectId || "placeholder",
  dataset: sanityDataset,
  basePath: "/studio",
  plugins: [
    structureTool({
      structure: (S) =>
        S.list()
          .title("Quick Collect Journal")
          .items([
            S.documentTypeListItem("post").title("Journal Articles"),
            S.documentTypeListItem("category").title("Categories"),
            S.documentTypeListItem("author").title("Authors"),
          ]),
    }),
  ],
  schema: {
    types: schemaTypes,
  },
});
