import fs from "node:fs";
import path from "node:path";
import type {
  LegalRouteSlug,
  LegalSection,
  ParsedLegalDocument,
} from "@/lib/legal-types";

export * from "@/lib/legal-types";

function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function buildTocLabel(heading: string): string {
  // Keep long parenthetical subtitles concise in the sticky sidebar TOC (matching Figma 738:1919)
  const clean = heading.replace(/\s+[—–-]\s+.*$/, "").trim();
  const withoutParens = clean.replace(/\s*\([^)]*\)\s*/g, " ").replace(/\s+/g, " ").trim();
  if (heading.includes("Enhanced Due Diligence")) {
    const match = heading.match(/^(\d+\.)/);
    return match ? `${match[1]} Enhanced Due Diligence` : "Enhanced Due Diligence";
  }
  return withoutParens.length > 38 ? clean : withoutParens;
}

function parseMarkdownTable(lines: string[]): { headers: string[]; rows: string[][] } | null {
  if (lines.length < 2) return null;
  const splitRow = (row: string) =>
    row
      .trim()
      .replace(/^\|/, "")
      .replace(/\|$/, "")
      .split("|")
      .map((cell) => cell.trim());

  const headers = splitRow(lines[0]);
  // Skip separator row (`| :--- | :--- |`)
  const rows = lines
    .slice(2)
    .filter((l) => l.trim().startsWith("|"))
    .map(splitRow);

  return { headers, rows };
}

export function loadLegalDocument(slug: LegalRouteSlug): ParsedLegalDocument {
  const filePath = path.join(process.cwd(), "content", "legal", `${slug}.md`);
  const raw = fs.readFileSync(filePath, "utf8");
  const lines = raw.replace(/\r\n/g, "\n").split("\n");

  let title = "";
  let effectiveDate: string | undefined;
  let lastUpdated: string | undefined;

  // Locate body start after metadata header / `---` separator
  let bodyStartIdx = 0;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!title && line.startsWith("# ")) {
      title = line.slice(2).trim();
      continue;
    }
    const effMatch = line.match(/^\-\s+\*\*Effective Date:\*\*\s*(.+)$/);
    if (effMatch) {
      effectiveDate = effMatch[1].trim();
      continue;
    }
    const updMatch = line.match(/^\-\s+\*\*Last Updated:\*\*\s*(.+)$/);
    if (updMatch) {
      lastUpdated = updMatch[1].trim();
      continue;
    }
    if (line === "---") {
      bodyStartIdx = i + 1;
      break;
    }
    if (line.startsWith("## ")) {
      bodyStartIdx = i;
      break;
    }
  }

  const sections: LegalSection[] = [];
  let currentSection: LegalSection | null = null;
  let i = bodyStartIdx;

  while (i < lines.length) {
    const rawLine = lines[i];
    const trimmed = rawLine.trim();

    if (!trimmed || trimmed === "---") {
      i++;
      continue;
    }

    // Section heading (##)
    if (trimmed.startsWith("## ")) {
      const heading = trimmed.slice(3).trim();
      currentSection = {
        id: slugifyHeading(heading),
        title: heading,
        tocLabel: buildTocLabel(heading),
        blocks: [],
      };
      sections.push(currentSection);
      i++;
      continue;
    }

    // Ensure there is always a section container
    if (!currentSection) {
      currentSection = {
        id: "overview",
        title: "Overview",
        tocLabel: "Overview",
        blocks: [],
      };
      sections.push(currentSection);
    }

    // Subsection heading (###)
    if (trimmed.startsWith("### ")) {
      currentSection.blocks.push({
        type: "h3",
        text: trimmed.slice(4).trim(),
      });
      i++;
      continue;
    }

    // Markdown Table
    if (trimmed.startsWith("|")) {
      const tableLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith("|")) {
        tableLines.push(lines[i]);
        i++;
      }
      const parsedTable = parseMarkdownTable(tableLines);
      if (parsedTable) {
        currentSection.blocks.push({
          type: "table",
          headers: parsedTable.headers,
          rows: parsedTable.rows,
        });
      }
      continue;
    }

    // Blockquote Callout (> **Title:** Body or > "Example quote")
    if (trimmed.startsWith("> ")) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith("> ")) {
        quoteLines.push(lines[i].trim().slice(2).trim());
        i++;
      }
      const fullQuote = quoteLines.join(" ");
      const titleMatch = fullQuote.match(/^\*\*(.+?):\*\*\s*(.*)$/);
      const prevBlock = currentSection.blocks[currentSection.blocks.length - 1];
      const followsExampleHeading =
        prevBlock?.type === "h3" &&
        prevBlock.text.trim().toLowerCase() === "example";

      if (titleMatch) {
        currentSection.blocks.push({
          type: "callout",
          variant: "ember",
          title: titleMatch[1].trim(),
          lines: [titleMatch[2].trim()],
        });
      } else if (followsExampleHeading) {
        currentSection.blocks.pop();
        currentSection.blocks.push({
          type: "callout",
          variant: "ember",
          title: "Real-World Scam Example",
          lines: [fullQuote],
        });
      } else {
        currentSection.blocks.push({
          type: "callout",
          variant: "ember",
          title: "Important Notice",
          lines: [fullQuote],
        });
      }
      continue;
    }

    // Unordered list (- item)
    if (trimmed.startsWith("- ")) {
      const items: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith("- ")) {
        items.push(lines[i].trim().slice(2).trim());
        i++;
      }

      // Render Contact Us address/email/phone blocks inside Figma's dark obsidian contact card (738:2522)
      const isComplianceContactBlock =
        currentSection.title.toLowerCase().includes("contact") &&
        items.some((item) => item.includes("Chief Compliance Officer"));

      const isPrivacyContactBlock =
        currentSection.title.toLowerCase().includes("complaints") &&
        items.some((item) => item.includes("privacy@quickcollects.com"));

      const isGeneralContactBlock =
        currentSection.title.toLowerCase().includes("contact") &&
        items.some(
          (item) =>
            item.includes("info@quickcollects.com") ||
            item.includes("support@quickcollects.com") ||
            item.includes("Mailing Address"),
        );

      if (isComplianceContactBlock) {
        currentSection.blocks.push({
          type: "callout",
          variant: "obsidian",
          title: "Office of the Chief Compliance Officer",
          lines: [
            "Quick Collect · North York, Ontario, Canada",
            "Email: compliance@quickcollects.com",
          ],
        });
      } else if (isPrivacyContactBlock) {
        currentSection.blocks.push({
          type: "callout",
          variant: "obsidian",
          title: "Privacy Officer · Quick Collect Inc.",
          lines: [
            "Address: 3080 Yonge St, Suite 6060, Toronto, ON M4N 3N1",
            "Phone: 1 (800) 902-7554",
            "Email: privacy@quickcollects.com",
          ],
        });
      } else if (isGeneralContactBlock) {
        currentSection.blocks.push({
          type: "callout",
          variant: "obsidian",
          title: "Quick Collect Legal & Support",
          lines: items.map((item) => item.replace(/\*\*/g, "").replace(/`/g, "")),
        });
      } else {
        const prevBlock = currentSection.blocks[currentSection.blocks.length - 1];
        const followsPreventionHeading =
          prevBlock?.type === "h3" &&
          prevBlock.text.trim().toLowerCase() === "prevention";
        const allKeyValueBold =
          items.length > 0 &&
          items.every((item) => /^\*\*[^*]+:\*\*/.test(item));
        currentSection.blocks.push({
          type: "list",
          style: allKeyValueBold || followsPreventionHeading ? "check" : "bullet",
          items,
        });
      }
      continue;
    }

    // Highlighted standalone privacy promise ("**We Never Share Your Data for Marketing Purposes.** ...")
    const emberHighlightMatch = trimmed.match(
      /^\*\*(We Never Share Your Data[^*]+?)\.\*\*\s*(.+)$/,
    );
    if (emberHighlightMatch) {
      currentSection.blocks.push({
        type: "callout",
        variant: "ember",
        title: emberHighlightMatch[1].trim(),
        lines: [emberHighlightMatch[2].trim()],
      });
      i++;
      continue;
    }

    // Standard Paragraph (collect consecutive non-special lines)
    const paraLines: string[] = [trimmed];
    i++;
    while (
      i < lines.length &&
      lines[i].trim() !== "" &&
      !lines[i].trim().startsWith("#") &&
      !lines[i].trim().startsWith("- ") &&
      !lines[i].trim().startsWith("|") &&
      !lines[i].trim().startsWith("> ") &&
      lines[i].trim() !== "---"
    ) {
      paraLines.push(lines[i].trim());
      i++;
    }
    currentSection.blocks.push({
      type: "paragraph",
      text: paraLines.join(" "),
    });
  }

  return {
    slug,
    title: title || "Legal Policy",
    effectiveDate,
    lastUpdated,
    sections,
  };
}
