"use strict";

const fs = require("node:fs");
const path = require("node:path");

const projectRoot = path.resolve(__dirname, "..");

const requiredEvidence = [
  "README.md",
  "CHANGELOG.md",
  "CONTRIBUTING.md",
  "docs/project-report.md",
  "docs/rubric-evidence.md",
  "docs/design.md",
  "docs/testing.md",
  "docs/delivered-solution.md",
  "docs/deployment.md",
  "docs/development-tools.md",
  "docs/engineering-process.md",
];

const readmeEvidenceLinks = [
  "docs/project-report.md",
  "docs/rubric-evidence.md",
  "CHANGELOG.md",
];

function projectPath(relativePath) {
  return path.join(projectRoot, ...relativePath.split("/"));
}

// Walks a directory so every maintained Markdown page participates in link checks.
function collectMarkdownFiles(targetPath) {
  const stat = fs.statSync(targetPath);
  if (stat.isFile()) {
    return targetPath.endsWith(".md") ? [targetPath] : [];
  }

  return fs.readdirSync(targetPath, { withFileTypes: true }).flatMap((entry) => {
    return collectMarkdownFiles(path.join(targetPath, entry.name));
  });
}

// Extracts inline Markdown links and images without treating web URLs as local files.
function extractLocalTargets(markdown) {
  const targets = [];
  const linkPattern = /!?\[[^\]]*\]\(([^)]+)\)/g;
  let match = linkPattern.exec(markdown);

  while (match) {
    let target = match[1].trim();
    if (target.startsWith("<") && target.endsWith(">")) {
      target = target.slice(1, -1);
    }

    const lowerTarget = target.toLowerCase();
    const isExternal = /^(https?:|mailto:)/.test(lowerTarget);
    const isSamePageAnchor = target.startsWith("#");
    if (!isExternal && !isSamePageAnchor) {
      targets.push(target);
    }

    match = linkPattern.exec(markdown);
  }

  return targets;
}

// Resolves a Markdown target relative to its page and ignores optional anchors.
function resolveLocalTarget(markdownPath, rawTarget) {
  const targetWithoutAnchor = rawTarget.split("#", 1)[0];
  const decodedTarget = decodeURIComponent(targetWithoutAnchor);
  return path.resolve(path.dirname(markdownPath), decodedTarget);
}

function verifyRequiredEvidence(errors) {
  requiredEvidence.forEach((relativePath) => {
    if (!fs.existsSync(projectPath(relativePath))) {
      errors.push(`Missing required evidence: ${relativePath}`);
    }
  });
}

function verifyReadmeNavigation(errors) {
  const readme = fs.readFileSync(projectPath("README.md"), "utf8");
  readmeEvidenceLinks.forEach((target) => {
    if (!readme.includes(`](${target})`)) {
      errors.push(`README does not link to: ${target}`);
    }
  });
}

function verifyLocalLinks(markdownFiles, errors) {
  let checkedLinks = 0;

  markdownFiles.forEach((markdownPath) => {
    const markdown = fs.readFileSync(markdownPath, "utf8");
    extractLocalTargets(markdown).forEach((target) => {
      const resolvedTarget = resolveLocalTarget(markdownPath, target);
      checkedLinks += 1;
      if (!fs.existsSync(resolvedTarget)) {
        const page = path.relative(projectRoot, markdownPath);
        errors.push(`${page} contains a broken local link: ${target}`);
      }
    });
  });

  return checkedLinks;
}

function main() {
  const errors = [];
  verifyRequiredEvidence(errors);
  verifyReadmeNavigation(errors);

  const markdownFiles = [
    projectPath("README.md"),
    projectPath("CONTRIBUTING.md"),
    projectPath("CHANGELOG.md"),
    ...collectMarkdownFiles(projectPath("docs")),
  ];
  const uniqueMarkdownFiles = [...new Set(markdownFiles)];
  const checkedLinks = verifyLocalLinks(uniqueMarkdownFiles, errors);

  if (errors.length > 0) {
    console.error("Documentation verification failed:");
    errors.forEach((error) => console.error(`- ${error}`));
    process.exitCode = 1;
    return;
  }

  console.log(
    `Documentation verification passed: ${requiredEvidence.length} required files, ` +
      `${uniqueMarkdownFiles.length} Markdown pages, and ${checkedLinks} local links.`,
  );
}

main();
