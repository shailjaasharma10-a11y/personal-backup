import {
  Tabs,
  TabList,
  Tab,
  TabPanels,
  TabPanel,
  Tile,
  Tag,
  Button,
  FileUploader,
  InlineNotification,
  StructuredListWrapper,
  StructuredListHead,
  StructuredListBody,
  StructuredListRow,
  StructuredListCell,
} from '@carbon/react';
import PageHead from '../components/PageHead';
import { RECENT_AWARDS, MILESTONES_THIS_WEEK, inr } from '../mock/data';

/**
 * Recognition holds awards as events: giving on someone's behalf, the bulk
 * file, the week's automatic milestones, nomination rounds, and the history.
 *
 * The rules that govern all of it — thresholds, caps, who may give — live in
 * Setup. A setting has exactly one home; this screen links to it, never
 * duplicates it.
 */
export default function Recognition() {
  return (
    <>
      <PageHead
        title="Recognition"
        lede="Awards as events — given on someone's behalf, in bulk, automatically from the people feed, or through a nomination round."
        cadence="Opened weekly"
      />

      <Tabs>
        <TabList aria-label="Recognition sections" contained>
          <Tab>This week's milestones</Tab>
          <Tab>Bulk rewards</Tab>
          <Tab>Nominations</Tab>
          <Tab>History</Tab>
        </TabList>
        <TabPanels>
          <TabPanel>
            <div style={{ paddingTop: '1.5rem' }}>
              <InlineNotification
                kind="info"
                lowContrast
                hideCloseButton
                title={`${MILESTONES_THIS_WEEK} milestones this week`}
                subtitle="Read from the people feed — work anniversaries and confirmations. No giver and no note. This is the highest-volume path in year one."
              />
              <Tile style={{ marginTop: '1.5rem', maxWidth: '34rem' }}>
                <p className="cds--type-body-long-01">
                  Confirming these is one action, not fourteen. The list shows
                  who, which award type, and what it will cost against which
                  budget — before anything commits.
                </p>
                <Button style={{ marginTop: '1rem' }}>
                  Review and confirm all {MILESTONES_THIS_WEEK}
                </Button>
              </Tile>
            </div>
          </TabPanel>

          <TabPanel>
            <div style={{ paddingTop: '1.5rem', maxWidth: '34rem' }}>
              <FileUploader
                labelTitle="Bulk file"
                labelDescription="CSV with employee ID, award type and amount. Nothing commits until the full cost preview is accepted."
                buttonLabel="Choose file"
                accept={['.csv']}
                filenameStatus="edit"
              />
              <InlineNotification
                kind="info"
                lowContrast
                hideCloseButton
                style={{ marginTop: '1.5rem' }}
                title="Full cost preview first"
                subtitle="Every row is checked against eligibility, caps, count limits, budget and the tax line before a single award is created."
              />
            </div>
          </TabPanel>

          <TabPanel>
            <div style={{ paddingTop: '1.5rem' }}>
              <Tile style={{ maxWidth: '34rem' }}>
                <Tag type="cool-gray" size="sm">
                  Enterprise package
                </Tag>
                <p
                  className="cds--type-body-long-01"
                  style={{ marginTop: '0.75rem' }}
                >
                  Rounds with entries, a shortlist and a jury. Opens and closes
                  on the dates set against the award type in Setup.
                </p>
              </Tile>
            </div>
          </TabPanel>

          <TabPanel>
            <div style={{ paddingTop: '1.5rem' }}>
              <StructuredListWrapper aria-label="Recent awards">
                <StructuredListHead>
                  <StructuredListRow head>
                    <StructuredListCell head>Award</StructuredListCell>
                    <StructuredListCell head>Recipient</StructuredListCell>
                    <StructuredListCell head>Value</StructuredListCell>
                    <StructuredListCell head>Given by</StructuredListCell>
                    <StructuredListCell head>State</StructuredListCell>
                  </StructuredListRow>
                </StructuredListHead>
                <StructuredListBody>
                  {RECENT_AWARDS.map((a) => (
                    <StructuredListRow key={a.id}>
                      <StructuredListCell>
                        <div>{a.awardType}</div>
                        <div
                          className="cds--type-helper-text-01"
                          style={{ color: 'var(--cds-text-secondary)' }}
                        >
                          {a.id} · {a.when}
                        </div>
                      </StructuredListCell>
                      <StructuredListCell>{a.recipient}</StructuredListCell>
                      <StructuredListCell>
                        {a.amount === null ? (
                          <Tag type="cool-gray" size="sm">
                            No money
                          </Tag>
                        ) : (
                          inr(a.amount)
                        )}
                      </StructuredListCell>
                      <StructuredListCell>{a.giver}</StructuredListCell>
                      <StructuredListCell>
                        <Tag
                          type={
                            a.state === 'Credited'
                              ? 'green'
                              : a.state === 'Rejected'
                                ? 'red'
                                : 'blue'
                          }
                          size="sm"
                        >
                          {a.state}
                        </Tag>
                      </StructuredListCell>
                    </StructuredListRow>
                  ))}
                </StructuredListBody>
              </StructuredListWrapper>
            </div>
          </TabPanel>
        </TabPanels>
      </Tabs>
    </>
  );
}
