# 09 — Handoff Summary: Wallet Engine

For a reader who will not go through the rest of this workflow.

## What the wallet engine does

An employer funds a benefits wallet for each employee. The employee books something (a gym class, a health check, a therapy session) and the wallet's balance goes down by that amount. Nobody uploads a bill. Nobody files a claim. Whatever is never spent goes back to the employer, not to us. The wallet engine is the part of the system that tracks all of this correctly: what each employee is allowed to spend, what happens the moment they book something, what happens if a booking falls through, and what happens to money nobody used.

It does not decide what an employee sees or what gets recommended to them. It does not run the booking flow itself. It does not decide what a supplier gets paid or when. It only tracks the money.

## The five biggest decisions taken

1. **A reservation is not the same as a spend.** When an employee books something, the money is set aside but not actually deducted yet. It only gets deducted once the booking is actually delivered. This one choice is what makes almost every tricky case in this design work cleanly, including a booking made right before the financial year ends but delivered just after it.

2. **The system will never let value leave the WorkPerks catalogue.** There is no way, anywhere in this design, to move wallet money to a bank account, a person, or a third party. This is checked at the level of what the system is even capable of doing, not just switched off in a settings screen.

3. **If a booking costs more than the wallet covers, the extra amount is a normal purchase, not wallet money.** The employee pays that part directly, the way they'd pay for anything else online. The wallet's own portion never shows the employee a price to confirm.

4. **Tax questions do not block anything.** Who is legally the seller, and how GST applies, are both still open questions with the tax and legal side of the business. This design was built so the ledger works today regardless of how those questions get answered later; the tax details attach afterward as extra information, not as something the system needs answered up front.

5. **One hard case was found and deliberately left open rather than guessed at.** If a supplier needs to refund a booking after the financial year has already closed and that money has already been reported to payroll as taxable to the employee, the correct fix touches last year's tax reporting, not just this year's ledger. This document proposes a mechanical rule so the system doesn't break, but flags clearly that a real decision from tax and product is still needed here.

## The three biggest risks

1. **The refund-after-year-end case above is unresolved at the policy level**, not just the engineering level. If it happens in practice before someone signs off on a rule, it becomes a real tax correction problem, not a bug.

2. **Nearly every specific number in this design (how long a booking hold lasts, how many days' warning before money expires, how long a leaving employee's confirmed booking is honoured) is an internal placeholder, not a validated figure.** None of these are backed by real supplier contracts or real payroll behaviour yet, because none of that exists yet. Expect these numbers to change once real contracts and real feeds are in place.

3. **This design depends on other parts of the platform that are also still on paper**, particularly the booking system and the payroll and HR data feeds. If those change shape, some of what is designed here will need to change with them.

## What is blocked on whom

- **Tax counsel**: who is the legal seller of a Pool 1 purchase, the GST input-credit question, and the refund-after-year-end policy above.
- **Payroll vendor research**: whether any payroll system actually offers a live feed instead of a monthly file, and which payroll vendors are actually in use at the companies being targeted.
- **Product owner**: sign-off on every placeholder number in this design (hold durations, warning windows, grace periods, cancellation policy).
- **Platform Architecture**: how long records get kept, and how consent and deletion work, given that gym visits, doctor visits and therapy sessions all count as sensitive personal data.
- **Commercial Operations**: how often suppliers actually get paid, and what a cancellation fee looks like once real supplier contracts exist.
