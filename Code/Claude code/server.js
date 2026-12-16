require('dotenv').config();
const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const Anthropic = require('@anthropic-ai/sdk');
const puppeteer = require('puppeteer');

const app = express();
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.static('public'));

// Load blueprint at startup
const BLUEPRINT_PATH = '/Users/shailja.sharma/Downloads/Bajaj-Design-System-Blueprint.md';
let blueprintText = '';
try {
  blueprintText = fs.readFileSync(BLUEPRINT_PATH, 'utf8');
  console.log(`Blueprint loaded: ${blueprintText.length} characters`);
} catch (err) {
  console.error('Failed to load blueprint:', err.message);
  process.exit(1);
}

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

const MODEL = 'claude-sonnet-4-5-20251001'; // claude-haiku-4-5-20251001 for faster/cheaper

// Extract screen list from PRD
async function extractScreens(prd) {
  const response = await anthropic.messages.create({
    model: MODEL,
    max_tokens: 2048,
    messages: [
      {
        role: 'user',
        content: `You are a product analyst. Extract the list of screens/pages from the following PRD.

Return ONLY a valid JSON array of objects with these fields:
- name: string (short screen name, e.g. "Login Screen")
- description: string (one sentence describing what this screen does)
- format: string (one of: "mobile", "modal", "bottom-sheet", "onboarding")

Return ONLY the JSON array, no markdown fences, no explanation.

PRD:
${prd}`,
      },
    ],
  });

  const text = response.content[0].text.trim();
  // Strip any accidental markdown fences
  const cleaned = text.replace(/^```[a-z]*\n?/i, '').replace(/\n?```$/i, '').trim();
  return JSON.parse(cleaned);
}

// Generate screen HTML
async function generateScreenHTML(screen, prd) {
  const response = await anthropic.messages.create({
    model: MODEL,
    max_tokens: 4096,
    system: `You are an expert UI engineer specializing in the Bajaj Finance design system.
You have deep knowledge of the Bajaj Design System and must follow it precisely.

BAJAJ DESIGN SYSTEM BLUEPRINT:
${blueprintText}

RULES:
1. Generate complete, self-contained HTML with ALL styles inline or in a <style> tag
2. Import Rubik from Google Fonts: <link href="https://fonts.googleapis.com/css2?family=Rubik:wght@400;500;600;700&display=swap" rel="stylesheet">
3. Mobile-first, exactly 390px wide
4. Follow ALL Bajaj DS rules from the blueprint precisely
5. Use the exact color tokens: primary blue #005DAC, text #2B2B2B, secondary text #575756, etc.
6. Return ONLY the HTML document, no markdown fences, no explanation
7. Make it look production-quality and pixel-perfect
8. Include realistic placeholder data/content
9. No external dependencies except Google Fonts`,
    messages: [
      {
        role: 'user',
        content: `Generate a complete mobile screen for: "${screen.name}"

Description: ${screen.description}
Format: ${screen.format}

Context from PRD:
${prd}

Generate a complete, self-contained HTML file for this screen. Return ONLY the HTML, starting with <!DOCTYPE html>.`,
      },
    ],
  });

  let html = response.content[0].text.trim();
  // Remove any accidental markdown fences
  html = html.replace(/^```html\n?/i, '').replace(/^```\n?/i, '').replace(/\n?```$/i, '').trim();
  return html;
}

// Generate PRD section
async function generatePRDSection(screen, prd) {
  const response = await anthropic.messages.create({
    model: MODEL,
    max_tokens: 4096,
    messages: [
      {
        role: 'user',
        content: `You are a senior technical product manager writing a technical PRD section for the screen: "${screen.name}"

Screen description: ${screen.description}

Original PRD context:
${prd}

Write a detailed technical PRD section in Markdown format covering ALL of the following:

## ${screen.name}

### API Endpoints
For each endpoint:
- Method, path, purpose
- Request body (JSON schema)
- Response body (JSON schema)
- Error codes

### Data Models
JSON schemas for all data entities used in this screen.

### Component Architecture
Component tree showing parent-child relationships, with props and state for each component.

### State Management
Document all UI states:
- Loading state
- Error state
- Success state
- Empty state
- Edge cases

### Analytics Events
For each event:
- Event name
- Trigger condition
- Properties (key-value pairs)

### Acceptance Criteria
Numbered list of testable acceptance criteria.

### Performance Requirements
- Load time targets
- Bundle size considerations
- API response time requirements
- Image optimization requirements

### Accessibility Notes
- Screen reader requirements
- Keyboard navigation
- Color contrast requirements
- Touch target sizes
- ARIA labels needed

Return ONLY the markdown content, starting with ## ${screen.name}`,
      },
    ],
  });

  return response.content[0].text.trim();
}

// SSE Generate endpoint
app.post('/api/generate', async (req, res) => {
  const { prd } = req.body;
  if (!prd || typeof prd !== 'string' || prd.trim().length === 0) {
    return res.status(400).json({ error: 'PRD text is required' });
  }

  // Set up SSE
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');
  res.flushHeaders();

  const sendEvent = (event, data) => {
    res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
    if (res.flush) res.flush();
  };

  try {
    // Step 1: Extract screens
    let screens;
    try {
      screens = await extractScreens(prd);
      if (!Array.isArray(screens) || screens.length === 0) {
        throw new Error('No screens extracted from PRD');
      }
    } catch (err) {
      sendEvent('error', { message: `Failed to extract screens: ${err.message}` });
      res.end();
      return;
    }

    const total = screens.length;
    const prdSections = [];

    // Step 2: Generate each screen + PRD section sequentially
    for (let i = 0; i < screens.length; i++) {
      const screen = screens[i];

      try {
        // Two concurrent Claude calls: screen HTML + PRD section
        const [html, prdSection] = await Promise.all([
          generateScreenHTML(screen, prd),
          generatePRDSection(screen, prd),
        ]);

        // Emit screen event
        sendEvent('screen', {
          index: i,
          total,
          name: screen.name,
          format: screen.format,
          html,
        });

        // Emit PRD section event
        sendEvent('prd_section', {
          index: i,
          name: screen.name,
          markdown: prdSection,
        });

        prdSections.push({ name: screen.name, markdown: prdSection });
      } catch (err) {
        sendEvent('error', { message: `Error generating screen "${screen.name}": ${err.message}` });
        // Continue with next screen
      }
    }

    // Step 3: Compile full PRD
    const prdMarkdown = `# Technical PRD

## Overview
${prd}

---

${prdSections.map((s) => s.markdown).join('\n\n---\n\n')}
`;

    sendEvent('complete', { prdMarkdown });
    res.end();
  } catch (err) {
    sendEvent('error', { message: `Unexpected error: ${err.message}` });
    res.end();
  }
});

// PDF Export endpoint
app.post('/api/export-pdf', async (req, res) => {
  const { prdMarkdown, screens } = req.body;

  if (!prdMarkdown) {
    return res.status(400).json({ error: 'prdMarkdown is required' });
  }

  let browser;
  try {
    // Convert markdown to HTML sections
    const { marked } = require('marked');

    // Extract title from PRD
    const titleMatch = prdMarkdown.match(/^#\s+(.+)$/m);
    const prdTitle = titleMatch ? titleMatch[1] : 'Technical PRD';
    const generationDate = new Date().toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });

    // Build screens HTML for PDF (small thumbnails)
    let screensHTML = '';
    if (screens && screens.length > 0) {
      screensHTML = `
        <div class="screens-section">
          <h2 class="section-title">Screen Designs</h2>
          <div class="screens-grid">
            ${screens
              .map(
                (s) => `
              <div class="screen-thumb">
                <div class="screen-label">${s.name}</div>
                <div class="screen-badge">${s.format}</div>
                <iframe src="about:blank" class="screen-iframe" data-html="${encodeURIComponent(s.html)}"></iframe>
              </div>
            `
              )
              .join('')}
          </div>
        </div>
      `;
    }

    const fullHTML = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${prdTitle}</title>
  <link href="https://fonts.googleapis.com/css2?family=Rubik:wght@400;500;600;700&display=swap" rel="stylesheet">
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: 'Rubik', sans-serif; color: #2B2B2B; background: #fff; }

    /* Cover Page */
    .cover {
      width: 100%;
      min-height: 100vh;
      background: #005DAC;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 60px 40px;
      page-break-after: always;
    }
    .cover-logo {
      font-size: 14px;
      font-weight: 700;
      color: rgba(255,255,255,0.6);
      letter-spacing: 0.1em;
      text-transform: uppercase;
      margin-bottom: 48px;
    }
    .cover-badge {
      background: rgba(255,255,255,0.15);
      color: #C9E2F8;
      font-size: 12px;
      font-weight: 500;
      padding: 6px 16px;
      border-radius: 4px;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      margin-bottom: 24px;
    }
    .cover-title {
      font-size: 44px;
      font-weight: 700;
      color: #FFFFFF;
      text-align: center;
      line-height: 1.2;
      margin-bottom: 16px;
      max-width: 640px;
    }
    .cover-subtitle {
      font-size: 18px;
      font-weight: 400;
      color: #C9E2F8;
      text-align: center;
      margin-bottom: 64px;
    }
    .cover-meta {
      display: flex;
      gap: 48px;
      margin-top: 48px;
      border-top: 1px solid rgba(255,255,255,0.2);
      padding-top: 32px;
      width: 100%;
      max-width: 600px;
    }
    .cover-meta-item {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    .cover-meta-label {
      font-size: 12px;
      font-weight: 500;
      color: rgba(255,255,255,0.5);
      text-transform: uppercase;
      letter-spacing: 0.08em;
    }
    .cover-meta-value {
      font-size: 14px;
      font-weight: 500;
      color: #FFFFFF;
    }

    /* TOC */
    .toc {
      padding: 60px 60px;
      page-break-after: always;
    }
    .toc-title {
      font-size: 32px;
      font-weight: 700;
      color: #005DAC;
      margin-bottom: 8px;
    }
    .toc-divider {
      height: 3px;
      background: #005DAC;
      width: 48px;
      margin-bottom: 40px;
      border-radius: 9999px;
    }
    .toc-item {
      display: flex;
      align-items: baseline;
      gap: 8px;
      padding: 12px 0;
      border-bottom: 1px solid #F2F2F2;
    }
    .toc-num {
      font-size: 12px;
      font-weight: 600;
      color: #005DAC;
      min-width: 28px;
    }
    .toc-name {
      font-size: 15px;
      font-weight: 500;
      color: #2B2B2B;
      flex: 1;
    }
    .toc-dots {
      flex: 1;
      border-bottom: 1px dotted #DADADA;
      margin: 0 8px;
      margin-bottom: 4px;
    }

    /* Content sections */
    .section {
      padding: 60px 60px;
      page-break-before: always;
    }
    .section:first-of-type {
      page-break-before: auto;
    }
    .section-header {
      display: flex;
      align-items: center;
      gap: 16px;
      margin-bottom: 32px;
      padding-bottom: 16px;
      border-bottom: 2px solid #005DAC;
    }
    .section-num {
      width: 40px;
      height: 40px;
      background: #005DAC;
      color: #fff;
      font-size: 16px;
      font-weight: 700;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 8px;
      flex-shrink: 0;
    }
    .section-title {
      font-size: 28px;
      font-weight: 700;
      color: #2B2B2B;
    }

    /* Markdown content */
    .md-content h1 { font-size: 28px; font-weight: 700; color: #005DAC; margin: 32px 0 16px; }
    .md-content h2 { font-size: 22px; font-weight: 700; color: #2B2B2B; margin: 28px 0 14px; border-bottom: 1px solid #F2F2F2; padding-bottom: 8px; }
    .md-content h3 { font-size: 18px; font-weight: 600; color: #005DAC; margin: 24px 0 12px; }
    .md-content h4 { font-size: 15px; font-weight: 600; color: #2B2B2B; margin: 16px 0 8px; }
    .md-content p { font-size: 14px; line-height: 1.7; color: #575756; margin: 0 0 12px; }
    .md-content ul, .md-content ol { padding-left: 24px; margin: 0 0 16px; }
    .md-content li { font-size: 14px; line-height: 1.7; color: #575756; margin-bottom: 6px; }
    .md-content code { font-family: 'Courier New', monospace; font-size: 12px; background: #F0F9FF; color: #005DAC; padding: 2px 6px; border-radius: 4px; }
    .md-content pre { background: #F2F2F2; border-radius: 8px; padding: 16px; overflow-x: auto; margin: 16px 0; }
    .md-content pre code { background: none; padding: 0; color: #2B2B2B; }
    .md-content table { width: 100%; border-collapse: collapse; margin: 16px 0; font-size: 13px; }
    .md-content th { background: #005DAC; color: #fff; padding: 10px 14px; text-align: left; font-weight: 600; }
    .md-content td { padding: 10px 14px; border-bottom: 1px solid #F2F2F2; color: #575756; }
    .md-content tr:nth-child(even) td { background: #F0F9FF; }
    .md-content blockquote { border-left: 4px solid #005DAC; padding: 12px 16px; margin: 16px 0; background: #F0F9FF; color: #575756; font-style: italic; border-radius: 0 8px 8px 0; }
    .md-content strong { font-weight: 600; color: #2B2B2B; }

    /* Screens section */
    .screens-section {
      padding: 60px 60px;
      page-break-before: always;
    }
    .screens-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 24px;
      margin-top: 24px;
    }
    .screen-thumb {
      border: 1px solid #EFF2F4;
      border-radius: 12px;
      overflow: hidden;
    }
    .screen-label {
      background: #005DAC;
      color: #fff;
      font-size: 11px;
      font-weight: 600;
      padding: 6px 12px;
    }
    .screen-badge {
      background: #F0F9FF;
      color: #005DAC;
      font-size: 10px;
      font-weight: 500;
      padding: 3px 10px;
      text-transform: uppercase;
    }
    .screen-iframe {
      width: 100%;
      height: 200px;
      border: none;
      display: block;
    }

    /* Footer */
    @page {
      margin: 0;
      size: A4;
    }
    @media print {
      .page-break { page-break-before: always; }
    }
  </style>
</head>
<body>

  <!-- Cover Page -->
  <div class="cover">
    <div class="cover-logo">Bajaj Finance Limited</div>
    <div class="cover-badge">Technical Documentation</div>
    <div class="cover-title">${prdTitle}</div>
    <div class="cover-subtitle">Complete Technical Specification & Design Reference</div>
    <div class="cover-meta">
      <div class="cover-meta-item">
        <div class="cover-meta-label">Generated On</div>
        <div class="cover-meta-value">${generationDate}</div>
      </div>
      <div class="cover-meta-item">
        <div class="cover-meta-label">Document Type</div>
        <div class="cover-meta-value">Technical PRD</div>
      </div>
      <div class="cover-meta-item">
        <div class="cover-meta-label">Design System</div>
        <div class="cover-meta-value">Bajaj DS v2.0</div>
      </div>
      ${screens ? `<div class="cover-meta-item">
        <div class="cover-meta-label">Screens</div>
        <div class="cover-meta-value">${screens.length} Screens</div>
      </div>` : ''}
    </div>
  </div>

  <!-- Table of Contents -->
  <div class="toc">
    <div class="toc-title">Table of Contents</div>
    <div class="toc-divider"></div>
    ${
      screens
        ? screens
            .map(
              (s, i) => `
      <div class="toc-item">
        <span class="toc-num">${String(i + 1).padStart(2, '0')}</span>
        <span class="toc-name">${s.name}</span>
        <span class="toc-dots"></span>
      </div>
    `
            )
            .join('')
        : ''
    }
  </div>

  <!-- PRD Content Sections -->
  ${
    screens
      ? screens
          .map((s, i) => {
            // Find the section in markdown
            const sectionRegex = new RegExp(`## ${s.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}[\\s\\S]*?(?=\\n## |$)`, 'i');
            const match = prdMarkdown.match(sectionRegex);
            const sectionMd = match ? match[0] : `## ${s.name}\n\nNo content generated.`;
            const { marked: markedFn } = require('marked');
            const sectionHTML = markedFn(sectionMd);
            return `
          <div class="section">
            <div class="section-header">
              <div class="section-num">${String(i + 1).padStart(2, '0')}</div>
              <div class="section-title">${s.name}</div>
            </div>
            <div class="md-content">${sectionHTML}</div>
          </div>
        `;
          })
          .join('')
      : `<div class="section"><div class="md-content">${require('marked').marked(prdMarkdown)}</div></div>`
  }

</body>
</html>`;

    browser = await puppeteer.launch({
      headless: 'new',
      args: ['--no-sandbox', '--disable-setuid-sandbox'],
    });
    const page = await browser.newPage();
    await page.setContent(fullHTML, { waitUntil: 'networkidle0', timeout: 60000 });

    const pdfBuffer = await page.pdf({
      format: 'A4',
      printBackground: true,
      margin: { top: '0', right: '0', bottom: '0', left: '0' },
    });

    await browser.close();

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename="bajaj-technical-prd.pdf"');
    res.setHeader('Content-Length', pdfBuffer.length);
    res.send(pdfBuffer);
  } catch (err) {
    if (browser) await browser.close().catch(() => {});
    console.error('PDF generation error:', err);
    res.status(500).json({ error: `PDF generation failed: ${err.message}` });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Bajaj Design Platform running at http://localhost:${PORT}`);
  console.log(`Blueprint loaded: ${blueprintText.length} characters`);
  if (!process.env.ANTHROPIC_API_KEY) {
    console.warn('WARNING: ANTHROPIC_API_KEY not set in environment');
  }
});
