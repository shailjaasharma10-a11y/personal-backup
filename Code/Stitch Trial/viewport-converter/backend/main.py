import base64
import os
from fastapi import FastAPI, File, Form, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import anthropic
from dotenv import load_dotenv

load_dotenv()

ANTHROPIC_API_KEY = os.getenv("ANTHROPIC_API_KEY", "")
if not ANTHROPIC_API_KEY or ANTHROPIC_API_KEY == "your_api_key_here":
    raise RuntimeError("ANTHROPIC_API_KEY is not set in backend/.env")

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

client = anthropic.Anthropic(api_key=ANTHROPIC_API_KEY)

ALLOWED_MEDIA_TYPES = {"image/jpeg", "image/png", "image/gif", "image/webp"}
MEDIA_TYPE_ALIASES = {"image/jpg": "image/jpeg"}


def normalize_media_type(raw: str) -> str:
    t = (raw or "image/png").lower().split(";")[0].strip()
    t = MEDIA_TYPE_ALIASES.get(t, t)
    return t if t in ALLOWED_MEDIA_TYPES else "image/png"


def image_to_base64(data: bytes, media_type: str) -> str:
    return base64.standard_b64encode(data).decode("utf-8")


@app.post("/detect")
async def detect_viewport(file: UploadFile = File(...)):
    data = await file.read()
    media_type = normalize_media_type(file.content_type or "image/png")

    message = client.messages.create(
        model="claude-sonnet-4-6",
        max_tokens=10,
        messages=[
            {
                "role": "user",
                "content": [
                    {
                        "type": "image",
                        "source": {
                            "type": "base64",
                            "media_type": media_type,
                            "data": image_to_base64(data, media_type),
                        },
                    },
                    {
                        "type": "text",
                        "text": "Is this UI screenshot a mobile web (~375px), tablet (~768px), or desktop web (~1280px) screen? Reply with exactly one word: mweb, tablet, or dweb.",
                    },
                ],
            }
        ],
    )

    raw = message.content[0].text.strip().lower()
    if raw not in ("mweb", "tablet", "dweb"):
        raw = "mweb"

    return {"type": raw}


@app.post("/convert")
async def convert_viewport(
    file: UploadFile = File(...),
    detected_type: str = Form(...),
    target_type: str = Form(...),
    target_width: int = Form(...),
):
    data = await file.read()
    media_type = normalize_media_type(file.content_type or "image/png")
    b64 = image_to_base64(data, media_type)

    type_labels = {"mweb": "mobile web", "tablet": "tablet", "dweb": "desktop web"}
    detected_label = type_labels.get(detected_type, detected_type)
    target_label = type_labels.get(target_type, target_type)

    convert_prompt = f"""You are a senior UI engineer and product designer. This is a {detected_label} screen. Recreate it faithfully adapted for {target_label} at {target_width}px viewport width.

Rules:
- Output ONLY a complete HTML file with inline CSS. No markdown, no fences.
- Reproduce ALL visible UI: text, labels, colors, components, hierarchy, iconography, spacing rationale — nothing invented, nothing omitted.
- Match the original color scheme, visual language, and brand tone exactly.
- Use system-ui font. No external dependencies.

Layout rules by target:

→ If target is dweb (1280px+):
  Multi-column grid, persistent sidebar or top nav, inline labels visible, hover states, denser information layout, wider content containers, data tables instead of cards where applicable.

→ If target is tablet (768px):
  2-column grid where applicable, collapsible sidebar or tab bar, medium touch targets (40px), moderate density, cards preferred over tables, navigation condensed but still visible (not hamburger unless necessary).

→ If target is mweb (375px):
  Single column stack, bottom nav or hamburger menu, 44px minimum touch targets, full-width CTAs, ultra-reduced density, progressive disclosure (hide secondary info behind taps).

The output must look like a real {target_label} screen of the same product.
Start output directly with <!DOCTYPE html>"""

    html_message = client.messages.create(
        model="claude-sonnet-4-6",
        max_tokens=8000,
        messages=[
            {
                "role": "user",
                "content": [
                    {
                        "type": "image",
                        "source": {
                            "type": "base64",
                            "media_type": media_type,
                            "data": b64,
                        },
                    },
                    {"type": "text", "text": convert_prompt},
                ],
            }
        ],
    )

    html = html_message.content[0].text.strip()
    if html.startswith("```"):
        lines = html.split("\n")
        html = "\n".join(lines[1:])
        if html.endswith("```"):
            html = html[:-3].strip()

    analysis_prompt = f"In exactly 4 bullet points (start each with •), describe the specific layout adaptation decisions made when converting this {detected_label} screen to {target_label} at {target_width}px. Be specific about what changed and why."

    analysis_message = client.messages.create(
        model="claude-sonnet-4-6",
        max_tokens=500,
        messages=[
            {
                "role": "user",
                "content": [
                    {
                        "type": "image",
                        "source": {
                            "type": "base64",
                            "media_type": media_type,
                            "data": b64,
                        },
                    },
                    {"type": "text", "text": analysis_prompt},
                ],
            }
        ],
    )

    analysis = analysis_message.content[0].text.strip()

    return {"html": html, "analysis": analysis}
