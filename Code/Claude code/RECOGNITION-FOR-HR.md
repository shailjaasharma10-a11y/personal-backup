# Recognition — a note to send with the link

Here's the Recognition portal to try out. It runs in the browser, there's nothing to
install, and you can't break it.

**Link:** _(paste your Netlify URL here)_

---

**Signing in.** Press **"Skip and go straight in"** and you're in as Anita Rao, an HR
admin. If you'd rather see the sign-in flow, these accounts behave differently on
purpose — the password for all of them is `acme1234`:

| Email | What it shows |
|---|---|
| `anita@acme.com` | HR admin — the normal view |
| `meera@acme.com` | HR owner — can approve requests, write things off, go live |
| `newjoiner@acme.com` | Someone signed in with nothing assigned yet |
| `dan@globex.com` | A different company, signing in through SSO |

**Your work is saved.** Approve things, change budgets, give awards — it's all still
there when you come back tomorrow. It's saved in *this browser on this machine*, so it
won't follow you to another computer, and nobody else can see what you've done. There's
a **Reset demo** button in the top bar to put everything back to the start.

**Two things worth trying:**

- **Settings → Upload your policy.** Drop a recognition policy PDF in and it reads the
  award values, budgets, approval limits and eligibility out of it and fills the
  programme in. It shows you the exact sentence each figure came from, and nothing
  changes until you say so. There's a sample policy to download if you haven't got one
  to hand.
- The **HR admin / HR owner** switch in the top bar — the same screens change depending
  on which one you are.

**A fair warning.** About thirty of the seventy screens are designed but not built yet
— the tax screens, the recognition wall, reversing an award, scheduled sends. They'll
tell you "not built yet" when you land on them. That's the honest state of it, not a
bug. Everything else works properly.

**What it isn't, yet.** It's single-player. What you do is only visible to you, and you
can't send someone a link to what you're looking at. That needs a real backend, which
is a separate piece of work.

Tell me what feels wrong and what's missing.
