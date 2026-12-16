/**
 * Certificates and templates.
 *
 * Merge tokens are the BACKEND's names. The prototype's name/award/reason/given_by/date/
 * logo/number are migrated to recipient_name/award_label/citation/grantor_name/issued_on/
 * client_logo/serial. A token outside that list would print exactly as written, so unknown
 * ones are called out rather than silently rendered.
 *
 * There is no update route. The backend creates via POST /api/certificates/templates and
 * documents no PUT, so "Change the wording" makes a NEW version rather than editing in
 * place — and issued certificates are frozen anyway, carrying their own template_version,
 * rendered_values and serial, so a rebrand cannot reach back into one already given.
 */
import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useCan, useClient } from '@/app/ClientProvider'
import { MERGE_TOKENS, type CertificateTemplate } from '@/contract/types'
import { Async } from '@/ui/Screen'
import { Empty } from '@/ui/Empty'
import { PageHead, Pill, Section } from '@/ui/Page'
import { SkeletonCard } from '@/ui/Loading'

const TOKEN_RE = /\{\{(\w+)\}\}/g

/** Tokens in the body that the backend does not merge. They would print as written. */
function unknownTokens(html: string): readonly string[] {
  const found = [...html.matchAll(TOKEN_RE)].map((m) => m[1]!)
  return [...new Set(found.filter((t) => !(MERGE_TOKENS as readonly string[]).includes(t)))]
}

export function Certificates() {
  const client = useClient()
  const can = useCan()
  const [selectedId, setSelectedId] = useState<string | null>(null)

  const templates = useQuery({
    queryKey: ['certificates', 'templates'],
    queryFn: () => client.listCertificateTemplates({ limit: 100 }),
    retry: false,
  })

  return (
    <>
      <PageHead
        title="Certificates"
        sub="What people actually receive. A certificate never changes once it has been given out."
      />

      <Async
        query={templates}
        loading={<SkeletonCard rows={4} />}
        isEmpty={(p) => p.items.length === 0}
        empty={
          <div className="card">
            <Empty
              title="No designs yet"
              {...(can('hr.config.write') ? { action: { label: 'Create a design', onClick: () => {} } } : {})}
            >
              A design decides what a certificate says and how it looks. Ready-made ones are
              shared by every company and cannot be changed — copy one if you want your own.
            </Empty>
          </div>
        }
      >
        {(page) => {
          const selected = page.items.find((t) => t.id === selectedId) ?? page.items[0]!
          const bad = unknownTokens(selected.bodyHtml)
          return (
            <div className="two" style={{ display: 'grid', gridTemplateColumns: 'minmax(240px, 300px) 1fr', gap: 24 }}>
              <div style={{ border: '1px solid var(--outline-var)', borderRadius: 12, overflow: 'hidden', background: 'var(--surface)' }}>
                {page.items.map((t: CertificateTemplate) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setSelectedId(t.id)}
                    style={{
                      display: 'flex',
                      width: '100%',
                      gap: 12,
                      alignItems: 'center',
                      padding: '14px 16px',
                      border: 0,
                      borderBottom: '1px solid var(--outline-var)',
                      background: t.id === selected.id ? 'var(--secondary-container)' : 'transparent',
                      cursor: 'pointer',
                      textAlign: 'left',
                    }}
                  >
                    <span style={{ flex: 1, minWidth: 0 }}>
                      <span style={{ display: 'block', fontWeight: 500 }}>{t.name}</span>
                      <span className="dim" style={{ fontSize: 12.5 }}>
                        {t.orientation === 'portrait' ? 'Portrait' : 'Landscape'}
                        {t.active ? '' : ' · not in use'}
                      </span>
                    </span>
                    {/* client_id null is the global library — stock and custom share a table. */}
                    {t.clientId ? <Pill tone="blue">Yours</Pill> : <Pill tone="gray">Ready-made</Pill>}
                  </button>
                ))}
              </div>

              <div>
                {bad.length > 0 && (
                  <div className="msg m-bad" style={{ marginBottom: 16 }}>
                    <span className="ic" aria-hidden="true">!</span>
                    <div>
                      <div className="t">
                        {bad.length === 1 ? 'One word in this design isn’t recognised' : `${bad.length} words in this design aren’t recognised`}
                      </div>
                      <div className="s">
                        {bad.map((b) => `{{${b}}}`).join(' and ')} would print exactly as written.
                      </div>
                    </div>
                  </div>
                )}

                <div className="card">
                  <div className="dim" style={{ fontSize: 11, letterSpacing: 0.6, marginBottom: 12 }}>WORDING</div>
                  <pre
                    style={{
                      margin: 0,
                      whiteSpace: 'pre-wrap',
                      wordBreak: 'break-word',
                      fontFamily: "'Roboto Mono', ui-monospace, monospace",
                      fontSize: 12.5,
                      lineHeight: '20px',
                    }}
                  >
                    {selected.bodyHtml}
                  </pre>
                </div>

                <Section title="Words you can use" note="anything else prints as written">
                  <div className="row">
                    {MERGE_TOKENS.map((t) => (
                      <span key={t} className="mono" style={{ fontSize: 12, background: 'var(--sc-high)', padding: '4px 8px', borderRadius: 6 }}>
                        {`{{${t}}}`}
                      </span>
                    ))}
                  </div>
                </Section>

                {!selected.clientId && (
                  <p className="dim" style={{ marginTop: 16, lineHeight: '20px' }}>
                    This is one of our ready-made designs. Every company can use it and nobody
                    can change it — copy it if you want your own.
                  </p>
                )}
              </div>
            </div>
          )
        }}
      </Async>
    </>
  )
}
