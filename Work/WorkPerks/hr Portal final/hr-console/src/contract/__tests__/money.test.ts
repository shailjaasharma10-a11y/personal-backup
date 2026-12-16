import { describe, expect, it } from 'vitest'
import {
  addMoney,
  formatMoney,
  moneyField,
  moneyFromRupees,
  moneyToRupees,
  sumMoney,
} from '../money'

describe('Money', () => {
  it('reads a live order row as rupees, not paise', () => {
    // total_price: 250.00 is ₹250. The prototype would have shown ₹2.50.
    expect(formatMoney(moneyFromRupees(250.0))).toBe('₹250')
  })

  it('keeps ₹2,500 as ₹2,500 and not ₹25.00', () => {
    // The single easiest thing in this project to get silently wrong.
    expect(formatMoney(moneyFromRupees(2500))).toBe('₹2,500')
  })

  it('groups in the Indian system', () => {
    expect(formatMoney(moneyFromRupees(600000))).toBe('₹6,00,000')
  })

  it('shows paise only when there are paise', () => {
    expect(formatMoney(moneyFromRupees(1250.5))).toBe('₹1,250.50')
    expect(formatMoney(moneyFromRupees(1250))).toBe('₹1,250')
  })

  it('accepts the string PostgREST sends for numeric', () => {
    expect(formatMoney(moneyFromRupees('47500.00'))).toBe('₹47,500')
  })

  it('treats null as absent, not zero — an uncapped budget is not an empty one', () => {
    expect(moneyFromRupees(null)).toBeNull()
    expect(formatMoney(null)).toBe('—')
    expect(formatMoney(moneyFromRupees(0))).toBe('₹0')
  })

  it('adds without float drift', () => {
    const total = sumMoney([0.1, 0.2, 0.3].map((r) => moneyFromRupees(r)!))
    expect(moneyToRupees(total)).toBe(0.6)
    expect(moneyToRupees(addMoney(moneyFromRupees(0.1)!, moneyFromRupees(0.2)!))).toBe(0.3)
  })

  it('round-trips back to rupees for a request body', () => {
    expect(moneyToRupees(moneyFromRupees(2500)!)).toBe(2500)
  })

  it('refuses a field api_contract() does not call money', () => {
    expect(() => moneyField('hrms.reward_grant.total' as never, 100)).toThrow(/not one of the money-bearing fields/)
  })

  it('accepts every field api_contract() does call money', () => {
    expect(() => moneyField('hrms.reward_grant.amount', 2500)).not.toThrow()
    expect(() => moneyField('hrms.reward_budget.amount', 47500)).not.toThrow()
  })

  it('rejects a non-numeric amount rather than rendering NaN', () => {
    expect(() => moneyFromRupees('not a number')).toThrow(TypeError)
  })
})
