#!/usr/bin/env python3
"""Generate BFHL's flexi spend so far this year: 1 Apr to 20 Aug 2026.

The band grid (BFHL-Flexi-Allowance-Bands-FY2026-27) says benefits are bought
through the WorkPerks storefront and spent as the purchase is made -- "there is
no separate reimbursement process and no expense form". So this is spend, not
claims: every row settled at the moment it was made, either in the app or on
the benefits card.

Built from bfhl-employee-master.csv and the grid. Every row keeps each person
inside their band's amount for that category -- except three, which are wrong
on purpose so the importer has something to refuse:

  - spend by someone who has left                    (not on the plan)
  - spend on "Fuel & commute"                        (not a category in the grid)
  - a handset that would take someone past their band's Mobile handset amount

Deterministic (fixed seed), like the other sheets.
"""
import csv, os, random, datetime

random.seed(20260401)
HERE = os.path.dirname(os.path.abspath(__file__))
FY_START = datetime.date(2026, 4, 1)
TODAY = datetime.date(2026, 8, 20)          # the day before the portal's 21 August

# The grid, in rupees: band -> category -> annual amount.
HEADS = ['Mobile handset', 'Gym & fitness memberships', 'Coworking & flexible desks', 'Work cafes & day passes',
         'Studios & group classes', 'Personal & family travel', 'Books & periodicals']
GRID = {
    'A1': [20000, 13000, 7000, 4500, 6500, 9000, 6000],
    'A2': [22000, 15000, 8000, 5000, 7500, 11000, 6500],
    'M1': [26000, 18000, 10000, 6000, 9500, 13500, 8000],
    'M2': [30000, 22000, 12000, 7000, 12000, 18000, 9000],
    'M3': [35000, 26000, 14000, 9000, 14000, 22000, 10000],
    'D1': [44000, 33000, 18000, 11000, 18000, 30000, 11000],
}

# What people actually buy under each category, with a typical ticket and route.
SHOPS = {
    'Mobile handset': [('Apple Store — iPhone 15', 0.85, 'app'), ('Samsung Shop — Galaxy S24', 0.8, 'app'),
                       ('OnePlus — OnePlus 12', 0.65, 'app'), ('Croma — Pixel 8a', 0.7, 'card')],
    'Gym & fitness memberships': [('cult.fit — quarterly pass', 0.3, 'app'), ('Gold\'s Gym — 3 months', 0.28, 'card'),
                                  ('Anytime Fitness — monthly', 0.1, 'card'), ('cult.fit — monthly', 0.12, 'app')],
    'Coworking & flexible desks': [('WeWork — day passes', 0.12, 'app'), ('91springboard — 10-day pack', 0.2, 'app'),
                                   ('Awfis — hot desk', 0.15, 'card')],
    'Work cafes & day passes': [('Third Wave Coffee — work pass', 0.08, 'card'), ('Blue Tokai — day pass', 0.06, 'card'),
                                ('Café Coffee Day — work lounge', 0.05, 'app')],
    'Studios & group classes': [('Yoga studio — 8 classes', 0.2, 'app'), ('Dance studio — monthly', 0.15, 'card'),
                                ('Pilates — 5 sessions', 0.22, 'app')],
    'Personal & family travel': [('MakeMyTrip — flights', 0.35, 'app'), ('IRCTC — rail', 0.1, 'card'),
                                 ('Goibibo — hotel', 0.25, 'app'), ('Cleartrip — flights', 0.3, 'app')],
    'Books & periodicals': [('Amazon — books', 0.06, 'app'), ('Kindle Unlimited — 6 months', 0.05, 'app'),
                            ('The Hindu — digital subscription', 0.04, 'card'), ('Crossword — books', 0.07, 'card')],
}

people = list(csv.DictReader(open(os.path.join(HERE, 'bfhl-employee-master.csv'))))
# Notice on 1 April means not funded for the year; leavers are off the plan.
on_plan = [p for p in people if p['employment_status'] == 'active' and p['band'] in GRID]

def day(lo, hi=TODAY):
    return lo + datetime.timedelta(days=random.randint(0, max(0, (hi - lo).days)))

rows, used = [], {}
def add(date, p, head, shop, route, amount):
    rows.append({'txn_date': date.isoformat(), 'employee_email': p['work_email'], 'category': head,
                 'route': route, 'merchant': shop, 'amount': int(amount)})

for p in on_plan:
    joined = max(FY_START, datetime.date.fromisoformat(p['date_of_joining']))
    if joined > TODAY:
        continue
    # Some people have barely started; most have used a fair share by August.
    appetite = random.choice([0.0, 0.15, 0.3, 0.4, 0.5, 0.6])
    for i, head in enumerate(HEADS):
        cap = GRID[p['band']][i]
        if random.random() > appetite * 1.4:
            continue
        spent = 0
        for _ in range(random.randint(1, 3)):
            shop, share, route = random.choice(SHOPS[head])
            amount = round(cap * share * random.uniform(0.8, 1.1) / 50) * 50
            if amount <= 0 or spent + amount > cap:
                break
            spent += amount
            add(day(joined), p, head, shop, route, amount)
        used[(p['work_email'], head)] = spent

rows.sort(key=lambda r: r['txn_date'])

# The three the grid refuses.
leaver = next(p for p in people if p['employment_status'] == 'exited')
add(datetime.date(2026, 6, 12), leaver, 'Books & periodicals', 'Amazon — books', 'app', 1200)
p = random.choice(on_plan)
add(datetime.date(2026, 7, 3), p, 'Fuel & commute', 'Indian Oil — fuel card', 'card', 3000)
big = max(on_plan, key=lambda x: used.get((x['work_email'], 'Mobile handset'), 0))
add(datetime.date(2026, 8, 18), big, 'Mobile handset', 'Apple Store — iPad Air', 'app', GRID[big['band']][0])

out = os.path.join(HERE, 'bfhl-flexi-usage-FY2026-27.csv')
with open(out, 'w', newline='') as f:
    w = csv.DictWriter(f, fieldnames=list(rows[0].keys()))
    w.writeheader(); w.writerows(rows)

good = rows[:-3]
print(f'{len(rows)} rows ({len(good)} valid, 3 refused on purpose) · Rs {sum(r["amount"] for r in good):,} · '
      f'{len({r["employee_email"] for r in good})} people · in the app Rs {sum(r["amount"] for r in good if r["route"] == "app"):,}'
      f' · on a card Rs {sum(r["amount"] for r in good if r["route"] == "card"):,}  →  {out}')
