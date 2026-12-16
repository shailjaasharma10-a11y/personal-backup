---
description: How to install and manage agent skills using Git in Antigravity
---

// turbo-all
# Installing and Managing Skills

This workflow explains how to manage your Antigravity skills using the Git-based system setup.

## 1. Import a New Skill
To download a skill from the [Awesome Agent Skills](https://github.com/VoltAgent/awesome-agent-skills) list:

1. Copy the GitHub URL of the skill.
2. Run the following command:
```bash
git clone <GITHUB_URL> ~/.gemini/antigravity/skills/<SKILL_NAME>
```

## 2. Update Existing Skills
To update all your installed skills:

```bash
cd ~/.gemini/antigravity/skills/
git submodule update --remote --recursive || find . -maxdepth 2 -name ".git" -execdir git pull \;
```

## 3. Registering the CLI Tool (Virtual)
Since you are using Antigravity, you do not need to install `@google/antigravity`. But if you want a local command for it, you can add this to your `.zshrc`:

```bash
alias antigravity-import='git clone $1 ~/.gemini/antigravity/skills/'
```

---
**Note:** Your global skills are stored at `~/.gemini/antigravity/skills/`.
Current installed skills:
- `git-skill` (Skill Manager)
- `google-labs/design-md` (Design Analysis for Stitch)
