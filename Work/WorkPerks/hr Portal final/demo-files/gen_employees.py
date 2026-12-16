#!/usr/bin/env python3
"""Generate the BFHL employee master sheet.

Deterministic (fixed seed) so re-running produces the same sheet and the demo
does not change under anyone's feet.
"""
import csv, os, random, datetime

random.seed(20260923)

FIRST = """Aarav Aditi Akshay Amisha Ananya Aniket Anjali Ankit Anushka Apoorva Arjun Arnav
Ashwin Avani Bhavna Chaitanya Darshan Deepak Devika Dhruv Divya Esha Farhan Gauri Girish
Harsha Hemant Ishaan Ishita Jatin Kavya Keerthi Kiran Kunal Lakshmi Madhav Mahesh Maitri
Manish Meera Mihir Mohit Naina Namita Naveen Neha Nikhil Nisha Nitin Pallavi Parth Payal
Pooja Prakash Pranav Prateek Priya Radhika Raghav Rahul Rajat Rakesh Ramya Rashmi Ravi
Rhea Riddhi Rishi Rohan Rohini Ruchi Sagar Sahil Samir Sanjana Sanjay Sarika Shalini
Shantanu Shreya Shruti Siddharth Simran Sneha Sonal Srinivas Sudhir Suhani Sumit Sunil
Swati Tanvi Tarun Tejas Uday Vaibhav Varun Vidya Vikram Vinay Vishal Yash Zoya Ritika
Karthik Nandini Abhishek Trupti Omkar Sneha2""".split()

LAST = """Agarwal Bhat Bhatia Chandra Chauhan Desai Deshmukh Dhawan Gupta Iyer Jain Joshi
Kamath Kapoor Kaur Khanna Kulkarni Kumar Malhotra Mehta Menon Mishra Nair Nayak Patel
Pillai Rao Reddy Saxena Sethi Shah Sharma Shetty Singh Sinha Subramanian Thakur Trivedi
Varma Verma""".split()

DEPTS = [
    ("Engineering", 38),
    ("Platform", 14),
    ("Data", 9),
    ("Sales", 22),
    ("Operations", 17),
    ("People Ops", 6),
]

LOCATIONS = ["Pune", "Mumbai", "Bengaluru", "Pune", "Mumbai", "Hyderabad", "Pune"]

# Band mix within a department, from the bottom up.
def band_plan(n):
    """One D1 per big dept, then M3/M2/M1, the rest split A2/A1."""
    d1 = 1 if n >= 14 else 0
    m3 = max(1, round(n * 0.06))
    m2 = max(1, round(n * 0.10))
    m1 = max(1, round(n * 0.16))
    rest = n - d1 - m3 - m2 - m1
    a2 = round(rest * 0.45)
    a1 = rest - a2
    return {"D1": d1, "M3": m3, "M2": m2, "M1": m1, "A2": a2, "A1": a1}

# Already in the portal's own seed. Generating one of these again produces a
# duplicate email, which the import correctly refuses — and a demo sheet that
# arrives with a rejected row in it looks like the importer is broken.
SEEDED = {"Rahul Menon", "Sneha Kulkarni", "Vikram Shah", "Kavya Iyer", "Sameer Joshi",
          "Ritu Bansal", "Deepa Menon", "Anil Kumar", "Faiz Ahmed", "Priya Nair",
          "Meera Shah", "Arjun Rao", "Nisha Verma"}

used_names, used_emails, used_ids = set(SEEDED), set(), set()

def new_name():
    while True:
        n = "%s %s" % (random.choice(FIRST).replace("2", ""), random.choice(LAST))
        if n not in used_names:
            used_names.add(n)
            return n

def email_for(name):
    base = name.lower().replace(" ", ".")
    e, i = base + "@bfhl.in", 2
    while e in used_emails:
        e = "%s%d@bfhl.in" % (base, i)
        i += 1
    used_emails.add(e)
    return e

def new_id():
    while True:
        i = "BFHL-%05d" % random.randint(10000, 99999)
        if i not in used_ids:
            used_ids.add(i)
            return i

def joining_date(band):
    """Seniors joined longer ago. Two people cross five years this year, so the
       Long Service award has someone to land on."""
    span = {"D1": (2600, 3600), "M3": (1500, 3000), "M2": (1100, 2400),
            "M1": (700, 2000), "A2": (400, 1400), "A1": (60, 900)}[band]
    days = random.randint(*span)
    return (datetime.date(2026, 4, 1) - datetime.timedelta(days=days)).isoformat()

rows = []
for dept, count in DEPTS:
    plan = band_plan(count)
    people = {b: [] for b in plan}
    for band, n in plan.items():
        for _ in range(n):
            name = new_name()
            people[band].append({
                "employee_id": new_id(),
                "employee_name": name,
                "work_email": email_for(name),
                "department": dept,
                "band": band,
                "manager_email": "",
                "date_of_joining": joining_date(band),
                "employment_status": "active",
                "location": random.choice(LOCATIONS),
                "tax_regime": random.choice(["new", "new", "new", "old"]),
            })
    # Reporting line: each band reports into the one above it in the same
    # department, falling back upward when a band is empty.
    order = ["A1", "A2", "M1", "M2", "M3", "D1"]
    for i, band in enumerate(order[:-1]):
        above = next((b for b in order[i + 1:] if people[b]), None)
        for p in people[band]:
            if above:
                p["manager_email"] = random.choice(people[above])["work_email"]
    for band in order:
        rows.extend(people[band])

# The department heads report to the one director who has nobody above them.
tops = [r for r in rows if not r["manager_email"]]
ceo = tops[0]
for r in tops[1:]:
    r["manager_email"] = ceo["work_email"]

# A handful of non-active people. The policy refuses to award anyone serving
# notice or exited, and that rule needs somebody to refuse.
#
# Only people who manage nobody are eligible for this. An exited employee still
# sitting in someone's manager_email is a broken reporting line, not a demo.
manages = {r["manager_email"] for r in rows}
leaf = [r for r in rows if r["work_email"] not in manages]
for r in random.sample(leaf, 4):
    r["employment_status"] = "notice"
for r in random.sample([x for x in leaf if x["employment_status"] == "active"], 3):
    r["employment_status"] = "exited"

# The two HR accounts. They are fixed rather than generated because somebody
# has to exist in the portal before anybody can sign in and upload this sheet,
# and the sheet a company hands over would contain its own HR people. The
# importer skips a row whose email is already there, so these two arrive as
# "already in the portal" rather than as rejections.
rows.append({"employee_id": "BFHL-15004", "employee_name": "Sarita Prakash",
             "work_email": "sarita.prakash@bfhl.in", "department": "People Ops", "band": "M3",
             "manager_email": ceo["work_email"], "date_of_joining": "2018-06-04",
             "employment_status": "active", "location": "Pune", "tax_regime": "new"})
rows.append({"employee_id": "BFHL-15088", "employee_name": "Amisha Bhatia",
             "work_email": "amisha.bhatia@bfhl.in", "department": "People Ops", "band": "M1",
             "manager_email": "sarita.prakash@bfhl.in", "date_of_joining": "2021-09-13",
             "employment_status": "active", "location": "Mumbai", "tax_regime": "new"})

COLS = ["employee_id", "employee_name", "work_email", "department", "band",
        "manager_email", "date_of_joining", "employment_status", "location", "tax_regime"]

# Beside this script, wherever the folder has been moved or renamed to.
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), "bfhl-employee-master.csv")
with open(out, "w", newline="") as f:
    w = csv.DictWriter(f, fieldnames=COLS)
    w.writeheader()
    w.writerows(rows)

from collections import Counter
print("rows:", len(rows))
print("dept:", Counter(r["department"] for r in rows))
print("band:", Counter(r["band"] for r in rows))
print("status:", Counter(r["employment_status"] for r in rows))
print("no manager:", [r["work_email"] for r in rows if not r["manager_email"]])
print("sample:", rows[0])
