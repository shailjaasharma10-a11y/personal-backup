/**
 * Generated from `select * from public.error_catalogue` — do not edit by hand.
 * Refresh with `npm run contract:pull && node scripts/gen-catalogue.mjs`.
 *
 * 25 domain codes. Copy lives in the database so the browser and the
 * server cannot drift about what a failure means.
 */
export type CatalogueEntry = {
  title: string
  message: string
  detailKeys: readonly string[]
  retryable: boolean
  httpStatus: number
}

export const ERROR_CATALOGUE: Readonly<Record<string, CatalogueEntry>> = {
  "approval_required": {"title":"Sent for approval","message":"This needs approval before it is issued.","detailKeys":["approval_request_id"],"retryable":false,"httpStatus":202},
  "award_type_not_found": {"title":"Unknown award","message":"That award type does not exist.","detailKeys":["code"],"retryable":false,"httpStatus":404},
  "budget_exhausted": {"title":"Budget exhausted","message":"This budget has {remaining} left, and this award needs {required}.","detailKeys":["budget_id","remaining","required","awards_remaining"],"retryable":false,"httpStatus":422},
  "cannot_self_award": {"title":"Cannot self-award","message":"You cannot give an award to yourself.","detailKeys":[],"retryable":false,"httpStatus":422},
  "department_not_empty": {"title":"Department in use","message":"Move or remove the {employee_count} people in it first.","detailKeys":["employee_count","child_count"],"retryable":false,"httpStatus":409},
  "expired": {"title":"Expired","message":"This voucher expired on {end_date}.","detailKeys":["end_date"],"retryable":false,"httpStatus":410},
  "insufficient_balance": {"title":"Not enough balance","message":"You are short by {shortfall}.","detailKeys":["required","available","shortfall","pocket"],"retryable":false,"httpStatus":422},
  "internal": {"title":"Something went wrong","message":"Something went wrong at our end. Quote {ref} if you contact support.","detailKeys":["ref"],"retryable":true,"httpStatus":500},
  "module_disabled": {"title":"Not available","message":"This feature is not enabled for your organisation.","detailKeys":["module"],"retryable":false,"httpStatus":403},
  "no_budget": {"title":"No budget available","message":"No budget is configured for this award.","detailKeys":["budget_source"],"retryable":false,"httpStatus":422},
  "no_employment": {"title":"Not linked to an employer","message":"Your account is not linked to an employer yet. Contact your HR admin.","detailKeys":[],"retryable":false,"httpStatus":422},
  "not_authenticated": {"title":"Signed out","message":"Your session expired. Sign in again.","detailKeys":[],"retryable":false,"httpStatus":401},
  "not_cancellable": {"title":"Cannot cancel","message":"This order can no longer be cancelled.","detailKeys":["status"],"retryable":false,"httpStatus":409},
  "not_found": {"title":"Not found","message":"That item could not be found.","detailKeys":[],"retryable":false,"httpStatus":404},
  "not_permitted": {"title":"Not allowed","message":"You do not have permission to give this award.","detailKeys":[],"retryable":false,"httpStatus":403},
  "not_revealable": {"title":"Not available","message":"This voucher cannot be revealed.","detailKeys":["status"],"retryable":false,"httpStatus":409},
  "not_your_department": {"title":"Outside your department","message":"This award can only be given within your department.","detailKeys":[],"retryable":false,"httpStatus":422},
  "not_your_report": {"title":"Not your report","message":"This award can only be given to your direct reports.","detailKeys":[],"retryable":false,"httpStatus":422},
  "permission_denied": {"title":"Not allowed","message":"You do not have permission to do this.","detailKeys":["permission"],"retryable":false,"httpStatus":403},
  "rate_limited": {"title":"Too many attempts","message":"Wait a moment and try again.","detailKeys":["retry_after"],"retryable":true,"httpStatus":429},
  "recipient_band_too_senior": {"title":"Band not eligible","message":"This award cannot be given to someone at that band.","detailKeys":[],"retryable":false,"httpStatus":422},
  "recipient_not_found": {"title":"Employee not found","message":"That employee could not be found in your organisation.","detailKeys":[],"retryable":false,"httpStatus":404},
  "slot_taken": {"title":"Slot taken","message":"Someone just booked that slot. Pick another.","detailKeys":[],"retryable":true,"httpStatus":409},
  "stage_conflict": {"title":"Already changed","message":"This record changed since you loaded it. Refresh and try again.","detailKeys":["current_stage","submitted_at"],"retryable":true,"httpStatus":409},
  "validation_failed": {"title":"Check the form","message":"Some fields need attention.","detailKeys":["fields","missing"],"retryable":false,"httpStatus":400},
}

export type CatalogueCode = keyof typeof ERROR_CATALOGUE
