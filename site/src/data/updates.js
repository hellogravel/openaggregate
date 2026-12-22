// Recorded is our entry date. Preserve edition and applicability separately.
export const UPDATES = [
  {
    slug: 'washington-compost', title: 'Washington compost grades',
    recorded: '2026-12-22', kind: 'Coverage addition', agency: 'WSDOT', edition: 'M 41-10 · 2027',
    applies: 'WSDOT projects advertised on or after September 14, 2026.',
    summary: 'Fine, medium and coarse compost each have a separate sieve table. Use the grade named in the planting specification.',
    before: 'OpenAggregate listed properties such as pH and organic matter without the three gradations.',
    after: 'Division 9 supplies ten sieve limits across the three grades. The year on the cover is 2027, even for qualifying projects advertised in 2026.',
    action: 'Compare percent passing with the selected grade. Check chemistry and foreign material limits separately, along with any special provisions.',
    materials: ['compost'], bands: ['us-wa-fine-compost', 'us-wa-medium-compost', 'us-wa-coarse-compost'],
    references: [
      ['2027 Division 9 · §9-14.5(8), pp. 9-94–95', 'src-wsdot-m41-10-2027-div9', 94],
      ['WSDOT publication and effective date', 'https://wsdot.wa.gov/engineering-standards/all-manuals-and-standards/manuals/standard-specifications-road-bridge-and-municipal-construction'],
      ['General special provisions', 'https://wsdot.wa.gov/engineering-standards/all-manuals-and-standards/general-special-provisions-gsps'],
    ],
  },
  {
    slug: 'minnesota-base', title: 'Minnesota Class 5 and Class 6 base',
    recorded: '2026-12-22', kind: 'Reference correction', agency: 'MnDOT', edition: '2020 → 2025',
    applies: 'Most Minnesota projects let on or after October 22, 2025.',
    summary: 'The Class 5 crosswalk and the material tables now point to the same 2025 book. Recycled content determines which table to use.',
    before: 'The catalog linked to the 2020 edition while the material records used the 2025 book.',
    after: 'The Class 5 and Class 6 columns come from Table 3138.2-3 for aggregate with less than 25% recycled material. The sieve values on this site stay the same.',
    action: 'Check the letting date and contract edition. For 25% or more recycled material, use the applicable recycled aggregate table in §3138.',
    materials: ['dense-graded-base'], bands: ['us-mn-class-5', 'us-mn-class-6'],
    references: [
      ['MnDOT letting dates and previous editions', 'https://www.dot.state.mn.us/pre-letting/spec/index.html'],
      ['2025 book · §3138.2E, Table 3138.2-3, p. 847', 'src-mndot-std-specs-2025', 862],
      ['Previous book · 2020 edition', 'src-mndot-std-specs-2020'],
    ],
  },
  {
    slug: 'playground-loose-fill', title: 'CPSC playground fill depths',
    recorded: '2026-12-22', kind: 'Handbook revision', agency: 'CPSC', edition: 'December 2015 → July 2025',
    applies: 'US public playground guidance. Use Table 2 only when impact-tested materials with manufacturer-specified critical heights are unavailable.',
    summary: 'The July 2025 handbook shows how much loose fill to install and how much to maintain after compression. The two depths serve different purposes.',
    before: 'The 2015 table gave compressed depth and fall height. The surrounding text explained the allowance for compression.',
    after: 'The 2025 table lists both depths alongside critical height. The pea gravel row pairs 12 inches at installation with 9 inches maintained and a critical height of 5 feet.',
    action: 'Start with product impact test data and equipment fall height. Check displacement and replenish the surface. Keep engineered wood fiber separate from the five untested fills in Table 2.',
    materials: ['pea-gravel', 'play-sand', 'wood-chips', 'shredded-wood-mulch', 'rubber-mulch', 'engineered-wood-fiber'],
    bands: [],
    references: [
      ['July 2025 · §2.4 and Table 2', 'src-cpsc-325-2025', 23],
      ['December 2015 · Table 2', 'src-cpsc-325-2015', 15],
    ],
  },
  {
    slug: 'new-york-type-2', title: 'New York Type 2 subbase composition',
    recorded: '2026-12-22', kind: 'Reference correction', agency: 'NYSDOT', edition: 'Volume 4 · January 2026',
    applies: 'Projects specifying the January 1, 2026 US customary edition.',
    summary: 'The Type 2 record now points to Volume 4 for permitted materials and recycled content. The four sieve ranges stay the same.',
    before: 'The earlier entry used a metric table and described the material choices too narrowly.',
    after: 'Section 733-04 A identifies the permitted materials and blends. Recycled material requires approval under §733-19 and inclusion on the Approved List. Section C gives the grading.',
    action: 'Check the proposed source and blend against the composition clause before comparing the sieve sheet with Table 733-04A.',
    materials: ['dense-graded-base'], bands: ['us-ny-subbase-type-2'],
    references: [['Select January 1, 2026, Volume 4 · §733-04 A and C, p. 398', 'src-nysdot-std-specs-usc']],
  },
  {
    slug: 'texas-flex-base', title: 'Texas flex base and the No. 200 sieve',
    recorded: '2026-12-22', kind: 'Reference correction', agency: 'TxDOT', edition: 'Item 247 · 2024',
    applies: 'Grade 1–2 flexible base under the 2024 Texas specifications.',
    summary: 'The No. 200 limit applies to stockpile samples for the compressive strength waiver. Check the treatment and project plans before using this row.',
    before: 'The earlier note identified the waiver but omitted the sampling location and treated-base exception.',
    after: 'Table 1 ties the test to the stockpile waiver. Treatment with cement, emulsion, foamed asphalt or lime waives both tests unless the plans require them.',
    action: 'Check §247.2.4 before flagging a missing test. TxDOT prints cumulative percent retained. Subtract that number from 100 to compare percent passing.',
    materials: ['dense-graded-base'], bands: ['us-tx-247-grade-1-2'],
    references: [['Item 247 · Table 1, notes 1–2 and §247.2.4', 'src-txdot-item-247-2024', 174]],
  },
].sort((a, b) => b.recorded.localeCompare(a.recorded));

export const updatePath = (u) => `/updates/${u.slug}/`;
export const dateLabel = (date) => new Date(date).toLocaleDateString('en-US', { dateStyle: 'long', timeZone: 'UTC' });
