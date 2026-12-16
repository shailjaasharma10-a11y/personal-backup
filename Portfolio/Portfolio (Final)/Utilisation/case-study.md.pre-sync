# Making health benefits easier to understand — and easier to use

*Redesigning the Utilisation experience at Bajaj Finserv Health*

**My role:** UX / Product Design  
**Product:** Utilisation — New My Plans page & Benefits Summary (formerly Usage Summary)  
**Scope:** Information architecture, plan and member handling, benefits discovery, benefit details, policy and benefit states, service access  
**Platform:** Mobile-first (PWA and partner apps)  
**Project duration:** [Add duration]

---

## 01. The benefits were there. Finding your way through them was the challenge.

Your employer provides health benefits. Your plan might cover doctor consultations, lab tests, preventive checkups, fitness programmes, and wellness services. Your family may be covered, too.

But having access to a benefit and knowing how to use it are two different things.

Which plan am I looking at? Which benefits does it include, and for which family member? How much balance is left? And what happens when a benefit is exhausted, expired, locked, or the policy itself is paused or blocked?

The product brief set the goal plainly: a minimal, intuitive page that makes it easier to access, understand, and use health benefits, with less cognitive load. The Utilisation experience needed to do that while supporting different partners, policies, members, wallet structures, and service journeys.

**The challenge wasn't just to display benefits. It was to connect what a user was entitled to with what they could actually do next.**

## 02. Before redesigning the interface, I looked at what the experience was asking users to navigate.

The existing experience had the necessary building blocks: a health homepage, Plan Overview, a Coverages tab, Usage Summary, and service-booking journeys.

But each served a different purpose.

### The homepage was doing a lot of jobs.

The existing homepage brought together quick actions, bookings, doctors, lab tests, promotional offers, and health content. It worked as a broad health-services destination, but the policy-specific benefits experience was not the sole focus of the page.

### The Plan Overview showed benefits, but not the full picture.

The older Plan Overview listed benefits such as Master Wellness Benefits, Preventive Health Checkup, Ambulance Booking, and Wellness Visits. Users could explore individual benefits, but understanding their limits and conditions required additional navigation.

### Balances and coverage lived on separate screens.

The older Usage Summary displayed credits, vouchers, available amounts, and usage indicators. What a benefit actually covered sat in a separate Coverages tab. Users had to piece together consumption, eligibility, and the rules attached to individual benefits themselves. The requirements for the new version merge the two into a single Benefits Summary.

These screens revealed an important design consideration: benefits discovery, plan information, and benefit utilisation were connected tasks, but they were spread across different parts of the experience.

*The opportunity was to make those relationships easier to understand.*

> **Evidence note:** These observations come from the existing screens and the product requirements. To establish that users struggled with these tasks, I would need supporting usability findings, customer feedback, or analytics.

## 03. The complexity wasn't in the number of benefits. It was in the rules behind them.

The PRD made the underlying complexity clearer. A benefit couldn't always be treated as a simple item with a name and a button.

Whether a benefit can be used depends on the selected plan, the member, the wallet it draws from, its balance, whether it is locked, and the state of the policy. Partners can also rebrand the page and decide which benefits sit in which section.

Three design challenges stood out.

### Challenge 01 — The right benefit for the right person

A user might hold more than one plan and cover several family members. The page opens on the primary member by default, but switching to another member has to change the benefits shown and carry that member into the service page, where the wallet is actually used.

The design needed to make the current plan and member always visible, and make switching between them easy.

### Challenge 02 — Understanding what a benefit actually covers

A remaining balance doesn't tell the whole story. Some benefits don't have a balance at all.

Users may also need to know fair-usage limits, which services are included, what exclusions apply, who is eligible, whether a waiting period exists, and whether a co-payment is required.

The challenge was to present these details without making the main experience unnecessarily difficult to scan.

### Challenge 03 — Knowing what happens when a benefit cannot be used normally

The PRD defines several states beyond "available": exhausted, expired, in a waiting period, paused, blocked, and locked.

These states cannot all lead to the same experience. Some open Pay & Book, some still allow a reimbursement claim, some need documents to be uploaded, and some prevent any action at all.

The interface needed to communicate the current state clearly and present only the actions appropriate to that state.

## 04. I shifted the experience towards the user's plan.

Rather than treating Utilisation as another general health-services homepage, the redesign organised the experience around one plan and its benefits.

The intention was to bring three questions closer together:

- **What do I have?** — The selected plan, its card details, and its benefits.
- **Who can use it?** — The selected member and who is eligible for each benefit.
- **What can I do next?** — Book, Pay & Book, unlock, claim, or understand why not.

This direction shaped the redesign across My Plans, the Benefits Summary, and the booking entry points.

## 05. Making the design decisions

### Decision 01 — Put the plan, and the person, first

The redesigned My Plans screen opens on the plan card: policy number, expiry date, and a View Balance action that leads to the Benefits Summary. Users with one plan land on it directly; users with several get a policy switch drawer at the top, so they always know which plan they are looking at.

Quick actions such as Plan Overview and My Transactions follow. They are built from what the plan includes rather than shown to everyone. Raise Claim and View Claims, for example, appear only when the plan has reimbursement.

Below that, the member row defaults to the primary member. Choosing another member updates every section, and the heading changes to *Policy benefits for {Member name}*.

Compared with the older, content-rich health homepage, this creates a more focused starting point for someone who wants to use their employer-provided benefits.

**Why this matters:** the user can begin with their own policy and family instead of having to navigate a broad catalogue of health services first.

*[Visual: Old homepage vs. plan switch drawer vs. redesigned My Plans screen. Highlight the plan card, quick actions, and member row.]*

### Decision 02 — Group benefits into sections that open one at a time

The redesigned screen organises benefits into sections: Health, Wellness, Fitness, Pay & Book, and Additional Benefits & Cross-sell. Health is expanded by default and the rest are collapsed as accordions, so the first screen stays short.

Instead of presenting the plan as an undifferentiated list, the interface gives benefits a clearer structure and makes each service a more direct entry point. Where a benefit has sub-types, such as online consultation split into instant and scheduled tele-consults, tapping it opens a small drawer to choose one before moving on.

The PRD also made placement configurable per product, with benefit text and icons managed in the CMS. One client could ask for the preventive health checkup to sit under Wellness instead of Health, and both My Plans and the Benefits Summary had to follow. The information architecture had to accommodate that rather than assume every policy would contain the same benefits in the same place.

**The design principle:** create a consistent way to navigate benefits without assuming every user has an identical plan.

*[Visual: Old Plan Overview vs. redesigned sectioned benefits, plus the consultation-type drawer.]*

### Decision 03 — Turn Usage Summary into a Benefits Summary

The old Usage Summary and Coverages tab become one page, renamed Benefits Summary. It lists every benefit, including those without a balance, which carry the same descriptive text they have on My Plans. Real-time balances sit against each benefit. A Rewards section, showing health coins earned and used, appears only when the product includes rewards.

Selecting a benefit opens a bottom sheet with eligible members, balance, fair-usage limits, inclusions, exclusions, and co-pay where applicable. Fair-usage limits sit above inclusions and exclusions because they are the most likely to change a decision. Anything a benefit doesn't have, such as co-pay or a waiting period, is hidden rather than shown empty.

The co-payment example goes a step further by explaining the cost breakdown and showing the amount payable.

The sheet also leads back to action. **Utilize Now** returns the user to the right section of My Plans with that benefit highlighted. If the benefit differs between members, the user is asked to pick one first; if nobody on the plan is eligible, the button is disabled with an explanation.

This is an important distinction: a balance tells someone how much may be available, while the accompanying policy information explains the conditions under which that benefit can be used.

**The design principle:** surface the essential information at the summary level, provide the supporting detail when someone needs to make a decision, and always offer a way back to action.

*[Visual: New Benefits Summary, benefit bottom sheet with eligible members, and co-payment breakdown.]*

### Decision 04 — Give every benefit state its own message and way forward

The redesigned screens include blocked and paused policy states, using distinct banners and explanatory messaging. The PRD defines how each state should behave:

| State | What the user sees | What they can do |
|---|---|---|
| Exhausted | Benefit greyed out, balance-exhausted message | Pay & Book where the service allows it; contract-bound services such as the health checkup stay disabled |
| Expired | Card shows Expired | Pay & Book for selected services such as consultations and labs; raise a reimbursement claim during the grace period |
| Waiting period | Message with the days remaining | Nothing until the period ends |
| Paused | Card shows Paused | Upload pending documents (via Healthpay); Pay & Book for all members |
| Blocked | Card shows Blocked | No benefits and no reimbursement or pre-auth claims until the status changes |
| Locked | Benefit shown locked, with its amount | Opt in, upload documents, or learn the trigger that unlocks it |

That distinction matters. A generic disabled button doesn't explain whether the user has reached a limit, whether their policy is restricted, or whether another route is possible.

**The design principle:** don't just tell users that something is unavailable; explain the relevant reason and provide an appropriate next step when one exists.

*[Visual: Blocked and paused states, alongside the expired and exhausted treatments.]*

### Decision 05 — Show locked benefits, and the way to unlock them

*[Include only if this was part of your scope.]*

Some benefits exist on the plan but only open after something happens. Hiding them would hide value the user already has. Instead, they appear in their section marked as locked, with the amount they are worth, and tapping one explains how to get it: an opt-in purchase, a document upload (for example a discharge summary and invoice after hospitalisation), or the event that triggers the benefit.

For document unlocks, the journey continues after submission: a confirmation, a timeline of milestones, re-upload only if the case is rejected or deficient, and finally the benefit moving to the top of its section as Available. Benefits that need the same document are grouped into one request, so the user uploads once.

**The design principle:** a benefit you can't use yet should still tell you how to use it.

*[Visual: Locked benefit → unlock drawer → request timeline → unlocked benefit.]*

### Decision 06 — Carry the context into the service journey

The doctor-booking flow connects the plan experience with doctor consultation options (in-clinic, tele, and instant). The designs also show contextual selection sheets for consultation types and lab-booking methods (DIY or prescription-based).

The PRD explicitly requires the selected member to carry through from My Plans into the service pages, so the booking draws on the right person's wallet. The same applies to Pay & Book: the member selection drawer opens with the member already chosen on the page, and for some health checkups the user can book for a dependant or add someone not on the plan.

This requirement is critical because a well-designed benefits overview can still lead to a confusing experience if the user has to reselect the member or discovers that the benefit does not apply to them later.

**The design principle:** preserve relevant context between discovery and action, and validate eligibility at the appropriate point in the journey.

*[Visual: My Plans → member selection → consultation or lab option → booking journey.]*

## 06. One experience, many policy configurations

A major constraint was that the experience could not assume every partner, plan, or member had the same benefits.

The PRD describes:

- **Partner branding:** each partner can apply its own colours and logo.
- **Gradual rollout:** the new page is switched on per product and partner, so the old and new My Plans pages had to coexist.
- **Different wallet structures:** a single master wallet, a fungible wallet with vouchers, or an additive wallet capped at a sum insured. A master-wallet-only plan drops the Health / Wellness headers entirely.
- **Configurable content:** benefit placement, CMS-managed text and icons, quick actions based on plan inclusions, cross-sell banners, and partner-specific how-to videos and FAQs.

That creates a product-design trade-off: the experience needs enough consistency to remain understandable, while allowing the underlying benefits and rules to vary.

The design direction was to keep the plan card, member row, section pattern, bottom-sheet order, and placement of states and actions consistent, while allowing the available benefits, details, and actions to depend on the applicable configuration.

This is where the project moves beyond a visual redesign. The interface must communicate a system of rules without forcing users to understand the system itself.

## 07. Following the journey end to end

The redesign makes the most sense when viewed as a connected journey rather than a collection of screens.

**Discover → Understand → Check eligibility → Act**

1. **Discover:** Choose the plan and member on My Plans, and find the benefit in its section.
2. **Understand:** Review balance, fair-usage limits, inclusions, and co-pay in the Benefits Summary.
3. **Check eligibility:** Confirm who is covered and what state the benefit is in.
4. **Act:** Book, Pay & Book, unlock, or claim, with the selected member carried through.

Each step answers a different question. Together, they connect benefit information with service access.

*[Visual: A single annotated journey showing My Plans, Benefits Summary, member eligibility, and the doctor-booking flow.]*

## 08. What changed — and what still needs to be measured

The screens demonstrate a change in the design approach:

| Earlier experience | Redesigned direction |
|---|---|
| Broad health homepage with multiple content types | A plan-first My Plans page with plan switching and member selection |
| Benefits listed in the Plan Overview | Configurable sections, Health open by default, sub-type drawers |
| Usage Summary and Coverages on separate screens | One Benefits Summary with balances, fair usage, coverage, and co-pay together |
| Unavailable benefits shown as greyed out | Defined states, each with its own message and allowed actions |
| Locked benefits with no visible path | Unlock drawer, document upload, and request timeline |
| Member context could drop between screens | Selected member carried into service pages and Pay & Book |

These are observable design changes, not proof of improved usability or business performance.

To establish impact, I would measure or retrieve:

- **Benefit discovery:** whether users can find the right benefit more quickly.
- **Journey completion:** whether more users go from a benefit, or from Utilize Now, to a completed booking.
- **Eligibility errors:** whether member-selection and coverage mismatches decrease.
- **Pay & Book uptake:** how many users with exhausted or expired benefits continue through Pay & Book.
- **Unlock completion:** how many locked benefits get unlocked, and how often uploads are rejected.
- **Support demand:** whether questions about balances, coverage, or unavailable benefits decrease.

I would add actual results only after verifying the relevant analytics, research, or release data.

## 09. What I learned

This project reinforced that benefits UX is not just an information-display problem.

The same benefit can mean different things depending on the plan, the selected member, the wallet, the available balance, and the state of the policy. Showing more information is not automatically the answer; the challenge is showing the right information at the moment it helps someone decide what to do.

The most important design consideration was therefore the relationship between **understanding a benefit and being able to use it**.

A benefits experience should not stop at telling someone what their plan contains. When a benefit can't be used, it should still explain why and guide them towards the appropriate next action.

---

### The takeaway

**A benefits page is only the beginning of the journey. The real experience is everything that happens between discovering a benefit and successfully using it.**

That was the problem this redesign set out to address.
