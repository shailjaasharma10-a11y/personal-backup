import base64
import os
from pathlib import Path
from fastapi import FastAPI, File, UploadFile, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
from typing import Optional
from groq import Groq

load_dotenv(dotenv_path=Path(__file__).parent / ".env", override=True)

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

client = Groq(api_key=os.getenv("GROQ_API_KEY"))
MODEL = "meta-llama/llama-4-scout-17b-16e-instruct"


def make_image_url(image_bytes: bytes, media_type: str) -> str:
    b64 = base64.standard_b64encode(image_bytes).decode("utf-8")
    return f"data:{media_type};base64,{b64}"


@app.post("/detect")
async def detect_viewport(file: UploadFile = File(...)):
    image_bytes = await file.read()
    media_type = file.content_type or "image/png"
    image_url = make_image_url(image_bytes, media_type)

    try:
        response = client.chat.completions.create(
            model=MODEL,
            max_tokens=10,
            messages=[
                {
                    "role": "user",
                    "content": [
                        {"type": "image_url", "image_url": {"url": image_url}},
                        {
                            "type": "text",
                            "text": "Is this UI screenshot a mobile web (~375px), tablet (~768px), or desktop web (~1280px) screen? Reply with exactly one word: mweb, tablet, or dweb.",
                        },
                    ],
                }
            ],
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"AI error: {str(e)[:300]}")

    raw = response.choices[0].message.content.strip().lower()
    if raw not in ("mweb", "tablet", "dweb"):
        for word in ["mweb", "mobile", "tablet", "dweb", "desktop"]:
            if word in raw:
                raw = {"mobile": "mweb", "desktop": "dweb"}.get(word, word)
                break
        else:
            raw = "dweb"

    return {"type": raw}


@app.post("/convert")
async def convert_viewport(
    file: UploadFile = File(...),
    detected_type: str = Form(...),
    target_type: str = Form(...),
    target_width: int = Form(...),
    design_spec: str = Form(None),
):
    image_bytes = await file.read()
    media_type = file.content_type or "image/png"
    image_url = make_image_url(image_bytes, media_type)

    type_labels = {"mweb": "mobile web", "tablet": "tablet", "dweb": "desktop web"}
    detected_label = type_labels.get(detected_type, detected_type)
    target_label = type_labels.get(target_type, target_type)

    design_spec_block = ""
    if design_spec and design_spec.strip():
        design_spec_block = f"""

Design system specification (follow these exactly for typography, spacing, colors, and tokens):
---
{design_spec.strip()}
---
"""

    convert_prompt = f"""You are a senior UI engineer and product designer. This is a {detected_label} screen. Recreate it faithfully adapted for {target_label} at {target_width}px viewport width.{design_spec_block}

Rules:
- Output ONLY a complete HTML file with inline CSS. No markdown, no code fences, no explanation.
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

    try:
        html_response = client.chat.completions.create(
            model=MODEL,
            max_tokens=8000,
            messages=[
                {
                    "role": "user",
                    "content": [
                        {"type": "image_url", "image_url": {"url": image_url}},
                        {"type": "text", "text": convert_prompt},
                    ],
                }
            ],
        )

        html_output = html_response.choices[0].message.content.strip()

        # Clean up if model wraps in code fences
        if html_output.startswith("```html"):
            html_output = html_output[7:]
        elif html_output.startswith("```"):
            html_output = html_output[3:]
        if html_output.endswith("```"):
            html_output = html_output[:-3]
        html_output = html_output.strip()

        analysis_response = client.chat.completions.create(
            model=MODEL,
            max_tokens=512,
            messages=[
                {
                    "role": "user",
                    "content": [
                        {"type": "image_url", "image_url": {"url": image_url}},
                        {
                            "type": "text",
                            "text": f"In exactly 4 bullet points (start each with •), describe the specific layout adaptation decisions made when converting this {detected_label} screen to {target_label} at {target_width}px. Be specific about what changed and why.",
                        },
                    ],
                }
            ],
        )

        analysis_output = analysis_response.choices[0].message.content.strip()

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"AI error: {str(e)[:300]}")

    return {"html": html_output, "analysis": analysis_output}
