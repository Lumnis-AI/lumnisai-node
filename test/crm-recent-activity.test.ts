/**
 * CRM recent activity and person-presence dates, through the real client
 * with a fake fetch, so camelCase ↔ snake_case conversion is exercised.
 */

import { afterEach, describe, expect, it, vi } from 'vitest'
import { LumnisClient } from '../src/index'

const fetchMock = vi.fn()

function client(): LumnisClient {
  vi.stubGlobal('fetch', fetchMock)
  return new LumnisClient({ apiKey: 'test-api-key', baseUrl: 'https://api.test.com', maxRetries: 0 })
}

function respondWith(payload: unknown): void {
  fetchMock.mockResolvedValueOnce({
    ok: true,
    status: 200,
    headers: new Headers({ 'content-type': 'application/json' }),
    json: async () => payload,
  } as Response)
}

function sent(): { url: string, method: string, body: any } {
  const [url, init] = fetchMock.mock.calls[0]
  return { url: String(url), method: init.method, body: JSON.parse(init.body) }
}

afterEach(() => {
  fetchMock.mockReset()
  vi.unstubAllGlobals()
})

describe('crm.recentActivity', () => {
  it('sends every field snake-cased and reads items back camel-cased', async () => {
    respondWith({
      status: 'ready',
      items: [
        { provider: 'hubspot', kind: 'meeting', at: '2026-12-10T15:00:00Z', who: 'Sam Lee' },
        { provider: 'attio', kind: 'note', at: '2026-12-01T09:00:00Z', who: null },
      ],
    })

    const result = await client().crm.recentActivity({
      userId: 'owner@example.com',
      linkedinUrl: 'https://www.linkedin.com/in/jane-doe/',
      crmRecordIds: { hubspot: ['101', '102'], attio: ['rec_a'] },
      limit: 3,
    })

    expect(sent()).toEqual({
      url: 'https://api.test.com/v1/crm/activity/recent',
      method: 'POST',
      body: {
        user_id: 'owner@example.com',
        linkedin_url: 'https://www.linkedin.com/in/jane-doe/',
        crm_record_ids: { hubspot: ['101', '102'], attio: ['rec_a'] },
        limit: 3,
      },
    })
    expect(result).toEqual({
      status: 'ready',
      items: [
        { provider: 'hubspot', kind: 'meeting', at: '2026-12-10T15:00:00Z', who: 'Sam Lee' },
        { provider: 'attio', kind: 'note', at: '2026-12-01T09:00:00Z', who: null },
      ],
    })
  })

  it('sends only record ids when there is no LinkedIn URL and no limit', async () => {
    respondWith({ status: 'ready', items: [] })

    const result = await client().crm.recentActivity({
      userId: 'owner',
      crmRecordIds: { attio: ['rec_a'] },
    })

    expect(sent().body).toEqual({ user_id: 'owner', crm_record_ids: { attio: ['rec_a'] } })
    expect(result).toEqual({ status: 'ready', items: [] })
  })

  it.each(['not_in_crm', 'no_crm', 'unavailable'] as const)(
    'returns %s with empty items when only a LinkedIn URL is sent',
    async (status) => {
      respondWith({ status, items: [] })

      const result = await client().crm.recentActivity({
        userId: 'owner',
        linkedinUrl: 'https://www.linkedin.com/in/jane-doe/',
      })

      expect(sent().body).toEqual({
        user_id: 'owner',
        linkedin_url: 'https://www.linkedin.com/in/jane-doe/',
      })
      expect(result).toEqual({ status, items: [] })
    },
  )
})

describe('crm.accountContextBatch person presence dates', () => {
  const presence = {
    provider: 'hubspot',
    person_id: 'contact-1',
    display_name: 'Jane Doe',
    relationship_class: 'customer',
  }

  function contextWith(personPresence: unknown[]): unknown {
    return {
      results: [{
        input_key: 'candidate-1',
        sales_state: 'customer',
        providers: [{
          provider: 'hubspot',
          person_presence: personPresence,
          match_method: 'domain',
          match_confidence: 'high',
          sales_state: 'customer',
          reason_code: 'ok',
          coverage_status: 'fresh',
        }],
      }],
      accounts: [],
      provider_coverage: [],
    }
  }

  async function presenceFrom(personPresence: unknown[]): Promise<any> {
    respondWith(contextWith(personPresence))
    const result = await client().crm.accountContextBatch({
      userId: 'owner',
      candidates: [{ inputKey: 'candidate-1', companyDomain: 'acme.example' }],
    })
    return result.results[0].providers[0].personPresence[0]
  }

  it('reads the four activity dates, keeping nulls', async () => {
    const person = await presenceFrom([{
      ...presence,
      last_replied_at: '2026-12-09T10:00:00Z',
      last_meeting_at: '2026-12-08T10:00:00Z',
      last_contacted_at: null,
      last_sales_activity_at: '2026-12-09T10:00:00Z',
    }])

    expect(person).toMatchObject({
      personId: 'contact-1',
      lastRepliedAt: '2026-12-09T10:00:00Z',
      lastMeetingAt: '2026-12-08T10:00:00Z',
      lastContactedAt: null,
      lastSalesActivityAt: '2026-12-09T10:00:00Z',
    })
  })

  it('leaves the dates undefined when an older backend omits them', async () => {
    const person = await presenceFrom([presence])

    expect(person.lastRepliedAt).toBeUndefined()
    expect(person.lastMeetingAt).toBeUndefined()
    expect(person.lastContactedAt).toBeUndefined()
    expect(person.lastSalesActivityAt).toBeUndefined()
  })
})
