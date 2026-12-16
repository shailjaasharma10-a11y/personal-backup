#!/usr/bin/env python3
"""Generate the awards BFHL has given so far this quarter: 1 Jul to 20 Aug 2026.

The portal's clock stands at 21 August 2026, so the file ends the day before.

Built from bfhl-employee-master.csv and the recognition policy, so every row
is one the policy allows -- except three, which are wrong on purpose so the
importer has something to refuse:

  - a Kudos Voucher to someone serving notice   (policy 4: no leavers/notice)
  - a Spot Award a manager gives themselves       (policy 4: no self-award)
  - a Spot Award written down as Rs 3,000         (policy 2: a Spot Award is Rs 2,500)

Deterministic (fixed seed), like the employee sheet.
"""
import csv, os, random, datetime

random.seed(20260701)
HERE = os.path.dirname(os.path.abspath(__file__))
TODAY = datetime.date(2026, 8, 20)      # the day before the portal's 21 August
Q_START = datetime.date(2026, 7, 1)

# From the policy, section 2. Above Rs 5,000 needs HR sign-off (section 4).
AWARDS = {'Kudos Voucher': 500, 'Spot Award': 2500, 'Star Performer Award': 10000, 'Long Service Award': 25000}
THRESHOLD = 5000

people = list(csv.DictReader(open(os.path.join(HERE, 'bfhl-employee-master.csv'))))
by_email = {p['work_email']: p for p in people}
awardable = [p for p in people if p['employment_status'] == 'active']
managers = {p['manager_email'] for p in people if p['manager_email']}
RANK = {'A1': 1, 'A2': 2, 'M1': 3, 'M2': 4, 'M3': 5, 'D1': 6}

def day(lo=Q_START, hi=TODAY):
    return lo + datetime.timedelta(days=random.randint(0, (hi - lo).days))

def giver_for(p):
    """The recipient's own manager when they can give; else a manager in the department."""
    m = by_email.get(p['manager_email'])
    if m and m['employment_status'] == 'active' and m['work_email'] != p['work_email']:
        return m['work_email']
    pool = [x for x in awardable if x['department'] == p['department'] and x['work_email'] in managers
            and x['work_email'] != p['work_email']]
    return random.choice(pool)['work_email']

def head_of(dept):
    return max((x for x in awardable if x['department'] == dept), key=lambda x: RANK.get(x['band'], 0))

SPOT = ['Stayed late to fix the claims outage', 'Closed the quarter\'s biggest renewal', 'Rebuilt the onboarding deck',
        'Covered two roles during the audit', 'Caught a pricing error before it shipped', 'Mentored the new analysts',
        'Turned round a difficult escalation', 'Automated the weekly MIS report', 'Led the vendor migration']
KUDOS = ['Thanks for the quick review', 'Great demo today', 'Helped me unblock the release', 'Always first to help',
         'Clear write-up of the incident', 'Made the offsite happen', 'Patient walk-through of the dashboard']

rows = []
def add(date, award, rec, giver, status='issued', citation='', amount=None):
    rows.append({'award_date': date.isoformat(), 'award': award, 'recipient_email': rec,
                 'given_by_email': giver, 'amount': AWARDS.get(award, 0) if amount is None else amount,
                 'status': status, 'citation': citation})

# Kudos: often and without ceremony.
for _ in range(72):
    p = random.choice(awardable)
    add(day(), 'Kudos Voucher', p['work_email'], giver_for(p), citation=random.choice(KUDOS))

# Spot awards.
for _ in range(38):
    p = random.choice(awardable)
    add(day(), 'Spot Award', p['work_email'], giver_for(p), citation=random.choice(SPOT))

# Star Performer: quarterly, one per department, decided by the department head.
# Two departments have decided early; above the threshold, so both wait for HR.
# The other four are still to decide by 30 September.
for d in ['Sales', 'Platform']:
    head = head_of(d)
    p = random.choice([x for x in awardable if x['department'] == d and x['work_email'] != head['work_email']])
    add(TODAY - datetime.timedelta(days=random.randint(0, 3)), 'Star Performer Award', p['work_email'],
        head['work_email'], status='pending_approval', citation='Star performer of the quarter, ' + d)

# Long service: five full years, from the joining dates in the sheet.
for p in awardable:
    j = datetime.date.fromisoformat(p['date_of_joining'])
    five = j.replace(year=j.year + 5)
    if Q_START <= five <= TODAY:
        add(five, 'Long Service Award', p['work_email'], giver_for(p),
            status='pending_approval' if (TODAY - five).days < 5 else 'issued',
            citation='Five years at Bajaj Finserv Health')

rows.sort(key=lambda r: r['award_date'])

# The three the policy refuses.
notice = next(p for p in people if p['employment_status'] == 'notice')
add(day(datetime.date(2026, 8, 1)), 'Kudos Voucher', notice['work_email'], giver_for(notice), citation='Thanks for the handover notes')
selfie = next(x for x in awardable if x['work_email'] in managers)
add(day(datetime.date(2026, 7, 15)), 'Spot Award', selfie['work_email'], selfie['work_email'], citation='Closed the backlog')
p = random.choice(awardable)
add(day(datetime.date(2026, 7, 15)), 'Spot Award', p['work_email'], giver_for(p), amount=3000, citation='Went the extra mile')

out = os.path.join(HERE, 'bfhl-awards-given-Q2.csv')
with open(out, 'w', newline='') as f:
    w = csv.DictWriter(f, fieldnames=list(rows[0].keys()))
    w.writeheader(); w.writerows(rows)

total = sum(r['amount'] for r in rows[:-3])
print(f'{len(rows)} rows ({len(rows) - 3} valid, 3 refused on purpose) · Rs {total:,} · '
      f'{len({r["recipient_email"] for r in rows[:-3]})} people recognised · '
      f'{sum(r["status"] == "pending_approval" for r in rows)} waiting for HR  →  {out}')
