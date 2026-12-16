-- WorkPerks · read-only verification for the HR portal build
-- Every statement is a SELECT. Nothing writes, nothing locks.
-- Run them one at a time and paste the results back.

-- 1 ─ Does any flexi machinery exist yet, or is it still "to be built"?
select table_schema, table_name
from information_schema.tables
where table_name ~* 'flexi|pocket|wallet|allocation|enrol|declar|claim|reimburse'
order by table_schema, table_name;

-- 2 ─ What the employee row actually carries.
--     I have assumed band_id, department_id, status, grade, and added
--     tax_regime and city myself. Which of those are real?
select column_name, data_type, is_nullable
from information_schema.columns
where table_schema = 'hrms' and table_name = 'employee'
order by ordinal_position;

-- 3 ─ Money units. The API reference says paise, the frontend contract
--     says numeric rupees. This settles it.
select column_name, data_type, numeric_precision, numeric_scale
from information_schema.columns
where column_name ~* 'amount|price|value|total|balance|mrp|cost'
  and table_schema in ('public','hrms')
order by table_schema, table_name, column_name;

-- 4 ─ The seven flexi benefit codes, and whether the nine I need exist.
--     Expecting SUB-GYM, SUB-STU, SUB-BOO, SUB-MOB, SUB-COW, SUB-CAF, SUB-PER
--     and NOT expecting SUB-FUE, SUB-CAR, SUB-DRV, SUB-EDU, SUB-HOS,
--     SUB-LTA, SUB-NPS, SUB-DEV, SUB-HLT.
select code, name, funded_by, level
from public.taxonomy
where funded_by = 'flexi' or code like 'SUB-%'
order by code;

-- 5 ─ Is location modelled anywhere? The employee app requires it and
--     I have just built coverage on top of it.
select table_schema, table_name, column_name
from information_schema.columns
where column_name ~* 'city|location|pincode|region|geo'
  and table_schema in ('public','hrms')
order by table_schema, table_name;

-- 6 ─ The ledger shape, if it exists. I rely on ref_type to tell
--     app-usage from claims from allocations.
select column_name, data_type
from information_schema.columns
where table_schema = 'hrms' and table_name = 'wallet_ledger'
order by ordinal_position;

-- 7 ─ What ref_type values are actually in use.
select ref_type, count(*), min(created_at), max(created_at)
from hrms.wallet_ledger
group by ref_type
order by 2 desc;

-- 8 ─ The error catalogue the frontend contract says exists.
--     Checking my three flexi codes are in it.
select code, title, retryable
from public.error_catalogue
where code in ('validation_failed','stage_conflict','insufficient_balance',
               'budget_exhausted','module_disabled','not_found')
order by code;

-- 9 ─ The machine-readable contract, including the money-field list
--     I claimed goes from 22 to 29.
select public.api_contract();

-- 10 ─ Sanity counts, to see how stale SCHEMA 2.md has become.
select
  (select count(*) from public.listing)                        as listings,
  (select count(*) from hrms.employee)                         as employees,
  (select count(*) from public.storefront_order)               as orders,
  (select count(*) from public.taxonomy where funded_by='flexi') as flexi_benefits;
