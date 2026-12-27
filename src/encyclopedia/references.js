// Section references from catalog.js. Book IDs encode the chapter and section.
const backgroundLinks = {
  mekongDiatoms: [
    "Tảo ở các cửa sông tại Bến Tre · Environ Monit Assess (2022)",
    "https://europepmc.org/article/MED/36255533",
  ],
  kinhTrio: [
    "Bộ gen của một gia đình người Kinh · J Biosci (2015)",
    "https://europepmc.org/article/MED/25740146",
  ],
  childGrowthVN: [
    "Tăng trưởng ở trẻ tại Việt Nam và Bangladesh · J Nutr (2017)",
    "https://europepmc.org/article/MED/28122930",
  ],
  mangroveCarbon: [
    "Carbon trong đất rừng ngập mặn miền Bắc Việt Nam · Sci Total Environ (2017)",
    "https://europepmc.org/article/MED/28364605",
  ],
  reefFishVN: [
    "Khảo sát cá rạn tại Việt Nam · Ambio (2009)",
    "https://europepmc.org/article/MED/19431935",
  ],
  myopiaVN: [
    "Nghiên cứu thị lực ở học sinh Nghệ An · Clin Ophthalmol (2020)",
    "https://europepmc.org/article/MED/32368006",
  ],
  tueTinh: [
    "Dung và Bodeker, 2001 · Tuệ Tĩnh và y học cổ truyền Việt Nam",
    "https://europepmc.org/article/MED/11719941",
  ],
  lanOng: [
    "Hải Thượng Lãn Ông và truyền thống y học Việt Nam · J Med Biogr (2007)",
    "https://europepmc.org/article/MED/17641789",
  ],
  lanOngEthics: [
    "Y đức của Hải Thượng Lãn Ông · Am J Acupunct (1992)",
    "https://europepmc.org/article/MED/11659560",
  ],
  vnHeritage: [
    "King, The Permanente Journal (2007) · Chữ viết và y học cổ truyền Việt Nam",
    "https://europepmc.org/article/MED/21412484",
  ],
  "a10.2": [
    "OpenStax · Anatomy and Physiology 2e §10.2",
    "https://openstax.org/books/anatomy-and-physiology-2e/pages/10-2-skeletal-muscle",
  ],
  "a10.5": [
    "OpenStax · Anatomy and Physiology 2e §10.5",
    "https://openstax.org/books/anatomy-and-physiology-2e/pages/10-5-types-of-muscle-fibers",
  ],
  "a10.6": [
    "OpenStax · Anatomy and Physiology 2e §10.6",
    "https://openstax.org/books/anatomy-and-physiology-2e/pages/10-6-exercise-and-muscle-performance",
  ],
  "a17.3": [
    "OpenStax · Anatomy and Physiology 2e §17.3",
    "https://openstax.org/books/anatomy-and-physiology-2e/pages/17-3-the-pituitary-gland-and-hypothalamus",
  ],
  "a17.4": [
    "OpenStax · Anatomy and Physiology 2e §17.4",
    "https://openstax.org/books/anatomy-and-physiology-2e/pages/17-4-the-thyroid-gland",
  ],
  "a17.9": [
    "OpenStax · Anatomy and Physiology 2e §17.9",
    "https://openstax.org/books/anatomy-and-physiology-2e/pages/17-9-the-endocrine-pancreas",
  ],
  "a19.1": [
    "OpenStax · Anatomy and Physiology 2e §19.1",
    "https://openstax.org/books/anatomy-and-physiology-2e/pages/19-1-heart-anatomy",
  ],
  "a19.2": [
    "OpenStax · Anatomy and Physiology 2e §19.2",
    "https://openstax.org/books/anatomy-and-physiology-2e/pages/19-2-cardiac-muscle-and-electrical-activity",
  ],
  "a20.1": [
    "OpenStax · Anatomy and Physiology 2e §20.1",
    "https://openstax.org/books/anatomy-and-physiology-2e/pages/20-1-structure-and-function-of-blood-vessels",
  ],
  "a20.2": [
    "OpenStax · Anatomy and Physiology 2e §20.2",
    "https://openstax.org/books/anatomy-and-physiology-2e/pages/20-2-blood-flow-blood-pressure-and-resistance",
  ],
  "a21.1": [
    "OpenStax · Anatomy and Physiology 2e §21.1",
    "https://openstax.org/books/anatomy-and-physiology-2e/pages/21-1-anatomy-of-the-lymphatic-and-immune-systems",
  ],
  "a21.2": [
    "OpenStax · Anatomy and Physiology 2e §21.2",
    "https://openstax.org/books/anatomy-and-physiology-2e/pages/21-2-barrier-defenses-and-the-innate-immune-response",
  ],
  "a21.6": [
    "OpenStax · Anatomy and Physiology 2e §21.6",
    "https://openstax.org/books/anatomy-and-physiology-2e/pages/21-6-diseases-associated-with-depressed-or-overactive-immune-responses",
  ],
  "a22.1": [
    "OpenStax · Anatomy and Physiology 2e §22.1",
    "https://openstax.org/books/anatomy-and-physiology-2e/pages/22-1-organs-and-structures-of-the-respiratory-system",
  ],
  "a22.2": [
    "OpenStax · Anatomy and Physiology 2e §22.2",
    "https://openstax.org/books/anatomy-and-physiology-2e/pages/22-2-the-lungs",
  ],
  "a22.3": [
    "OpenStax · Anatomy and Physiology 2e §22.3",
    "https://openstax.org/books/anatomy-and-physiology-2e/pages/22-3-the-process-of-breathing",
  ],
  "a22.4": [
    "OpenStax · Anatomy and Physiology 2e §22.4",
    "https://openstax.org/books/anatomy-and-physiology-2e/pages/22-4-gas-exchange",
  ],
  "a23.3": [
    "OpenStax · Anatomy and Physiology 2e §23.3",
    "https://openstax.org/books/anatomy-and-physiology-2e/pages/23-3-the-mouth-pharynx-and-esophagus",
  ],
  "a23.4": [
    "OpenStax · Anatomy and Physiology 2e §23.4",
    "https://openstax.org/books/anatomy-and-physiology-2e/pages/23-4-the-stomach",
  ],
  "a23.5": [
    "OpenStax · Anatomy and Physiology 2e §23.5",
    "https://openstax.org/books/anatomy-and-physiology-2e/pages/23-5-the-small-and-large-intestines",
  ],
  "a23.6": [
    "OpenStax · Anatomy and Physiology 2e §23.6",
    "https://openstax.org/books/anatomy-and-physiology-2e/pages/23-6-accessory-organs-in-digestion-the-liver-pancreas-and-gallbladder",
  ],
  "a25.3": [
    "OpenStax · Anatomy and Physiology 2e §25.3",
    "https://openstax.org/books/anatomy-and-physiology-2e/pages/25-3-gross-anatomy-of-the-kidney",
  ],
  "a28.1": [
    "OpenStax · Anatomy and Physiology 2e §28.1",
    "https://openstax.org/books/anatomy-and-physiology-2e/pages/28-1-fertilization",
  ],
  "a28.2": [
    "OpenStax · Anatomy and Physiology 2e §28.2",
    "https://openstax.org/books/anatomy-and-physiology-2e/pages/28-2-embryonic-development",
  ],
  "a28.4": [
    "OpenStax · Anatomy and Physiology 2e §28.4",
    "https://openstax.org/books/anatomy-and-physiology-2e/pages/28-4-changes-during-pregnancy-labor-and-birth",
  ],
  "a28.7": [
    "OpenStax · Anatomy and Physiology 2e §28.7",
    "https://openstax.org/books/anatomy-and-physiology-2e/pages/28-7-patterns-of-inheritance",
  ],
  "a5.1": [
    "OpenStax · Anatomy and Physiology 2e §5.1",
    "https://openstax.org/books/anatomy-and-physiology-2e/pages/5-1-layers-of-the-skin",
  ],
  "a6.3": [
    "OpenStax · Anatomy and Physiology 2e §6.3",
    "https://openstax.org/books/anatomy-and-physiology-2e/pages/6-3-bone-structure",
  ],
  "a9.4": [
    "OpenStax · Anatomy and Physiology 2e §9.4",
    "https://openstax.org/books/anatomy-and-physiology-2e/pages/9-4-synovial-joints",
  ],
  aging: [
    "WHO · Sức khỏe khi về già",
    "https://www.who.int/news-room/fact-sheets/detail/ageing-and-health",
  ],
  "b12.1": [
    "OpenStax · Biology 2e §12.1",
    "https://openstax.org/books/biology-2e/pages/12-1-mendels-experiments-and-the-laws-of-probability",
  ],
  "b14.2": [
    "OpenStax · Biology 2e §14.2",
    "https://openstax.org/books/biology-2e/pages/14-2-dna-structure-and-sequencing",
  ],
  "b17.4": [
    "OpenStax · Biology 2e §17.4",
    "https://openstax.org/books/biology-2e/pages/17-4-applying-genomics",
  ],
  "b18.1": [
    "OpenStax · Biology 2e §18.1",
    "https://openstax.org/books/biology-2e/pages/18-1-understanding-evolution",
  ],
  "b19.3": [
    "OpenStax · Biology 2e §19.3",
    "https://openstax.org/books/biology-2e/pages/19-3-adaptive-evolution",
  ],
  "b2.2": [
    "OpenStax · Biology 2e §2.2",
    "https://openstax.org/books/biology-2e/pages/2-2-water",
  ],
  "b21.1": [
    "OpenStax · Biology 2e §21.1",
    "https://openstax.org/books/biology-2e/pages/21-1-viral-evolution-morphology-and-classification",
  ],
  "b21.2": [
    "OpenStax · Biology 2e §21.2",
    "https://openstax.org/books/biology-2e/pages/21-2-virus-infections-and-hosts",
  ],
  "b22.1": [
    "OpenStax · Biology 2e §22.1",
    "https://openstax.org/books/biology-2e/pages/22-1-prokaryotic-diversity",
  ],
  "b22.2": [
    "OpenStax · Biology 2e §22.2",
    "https://openstax.org/books/biology-2e/pages/22-2-structure-of-prokaryotes-bacteria-and-archaea",
  ],
  "b22.5": [
    "OpenStax · Biology 2e §22.5",
    "https://openstax.org/books/biology-2e/pages/22-5-beneficial-prokaryotes",
  ],
  "b23.3": [
    "OpenStax · Biology 2e §23.3",
    "https://openstax.org/books/biology-2e/pages/23-3-groups-of-protists",
  ],
  "b24.1": [
    "OpenStax · Biology 2e §24.1",
    "https://openstax.org/books/biology-2e/pages/24-1-characteristics-of-fungi",
  ],
  "b24.3": [
    "OpenStax · Biology 2e §24.3",
    "https://openstax.org/books/biology-2e/pages/24-3-ecology-of-fungi",
  ],
  "b24.5": [
    "OpenStax · Biology 2e §24.5",
    "https://openstax.org/books/biology-2e/pages/24-5-importance-of-fungi-in-human-life",
  ],
  "b25.3": [
    "OpenStax · Biology 2e §25.3",
    "https://openstax.org/books/biology-2e/pages/25-3-bryophytes",
  ],
  "b25.4": [
    "OpenStax · Biology 2e §25.4",
    "https://openstax.org/books/biology-2e/pages/25-4-seedless-vascular-plants",
  ],
  "b26.2": [
    "OpenStax · Biology 2e §26.2",
    "https://openstax.org/books/biology-2e/pages/26-2-gymnosperms",
  ],
  "b26.3": [
    "OpenStax · Biology 2e §26.3",
    "https://openstax.org/books/biology-2e/pages/26-3-angiosperms",
  ],
  "b26.4": [
    "OpenStax · Biology 2e §26.4",
    "https://openstax.org/books/biology-2e/pages/26-4-the-role-of-seed-plants",
  ],
  "b28.2": [
    "OpenStax · Biology 2e §28.2",
    "https://openstax.org/books/biology-2e/pages/28-2-phylum-cnidaria",
  ],
  "b28.4": [
    "OpenStax · Biology 2e §28.4",
    "https://openstax.org/books/biology-2e/pages/28-4-superphylum-lophotrochozoa-mollusks-and-annelids",
  ],
  "b28.6": [
    "OpenStax · Biology 2e §28.6",
    "https://openstax.org/books/biology-2e/pages/28-6-superphylum-ecdysozoa-arthropods",
  ],
  "b28.7": [
    "OpenStax · Biology 2e §28.7",
    "https://openstax.org/books/biology-2e/pages/28-7-superphylum-deuterostomia",
  ],
  "b29.2": [
    "OpenStax · Biology 2e §29.2",
    "https://openstax.org/books/biology-2e/pages/29-2-fishes",
  ],
  "b29.3": [
    "OpenStax · Biology 2e §29.3",
    "https://openstax.org/books/biology-2e/pages/29-3-amphibians",
  ],
  "b29.4": [
    "OpenStax · Biology 2e §29.4",
    "https://openstax.org/books/biology-2e/pages/29-4-reptiles",
  ],
  "b29.5": [
    "OpenStax · Biology 2e §29.5",
    "https://openstax.org/books/biology-2e/pages/29-5-birds",
  ],
  "b29.6": [
    "OpenStax · Biology 2e §29.6",
    "https://openstax.org/books/biology-2e/pages/29-6-mammals",
  ],
  "b29.7": [
    "OpenStax · Biology 2e §29.7",
    "https://openstax.org/books/biology-2e/pages/29-7-the-evolution-of-primates",
  ],
  "b3.2": [
    "OpenStax · Biology 2e §3.2",
    "https://openstax.org/books/biology-2e/pages/3-2-carbohydrates",
  ],
  "b3.3": [
    "OpenStax · Biology 2e §3.3",
    "https://openstax.org/books/biology-2e/pages/3-3-lipids",
  ],
  "b3.4": [
    "OpenStax · Biology 2e §3.4",
    "https://openstax.org/books/biology-2e/pages/3-4-proteins",
  ],
  "b30.2": [
    "OpenStax · Biology 2e §30.2",
    "https://openstax.org/books/biology-2e/pages/30-2-stems",
  ],
  "b30.3": [
    "OpenStax · Biology 2e §30.3",
    "https://openstax.org/books/biology-2e/pages/30-3-roots",
  ],
  "b30.4": [
    "OpenStax · Biology 2e §30.4",
    "https://openstax.org/books/biology-2e/pages/30-4-leaves",
  ],
  "b30.5": [
    "OpenStax · Biology 2e §30.5",
    "https://openstax.org/books/biology-2e/pages/30-5-transport-of-water-and-solutes-in-plants",
  ],
  "b30.6": [
    "OpenStax · Biology 2e §30.6",
    "https://openstax.org/books/biology-2e/pages/30-6-plant-sensory-systems-and-responses",
  ],
  "b31.2": [
    "OpenStax · Biology 2e §31.2",
    "https://openstax.org/books/biology-2e/pages/31-2-the-soil",
  ],
  "b31.3": [
    "OpenStax · Biology 2e §31.3",
    "https://openstax.org/books/biology-2e/pages/31-3-nutritional-adaptations-of-plants",
  ],
  "b32.1": [
    "OpenStax · Biology 2e §32.1",
    "https://openstax.org/books/biology-2e/pages/32-1-reproductive-development-and-structure",
  ],
  "b32.2": [
    "OpenStax · Biology 2e §32.2",
    "https://openstax.org/books/biology-2e/pages/32-2-pollination-and-fertilization",
  ],
  "b33.2": [
    "OpenStax · Biology 2e §33.2",
    "https://openstax.org/books/biology-2e/pages/33-2-animal-primary-tissues",
  ],
  "b34.2": [
    "OpenStax · Biology 2e §34.2",
    "https://openstax.org/books/biology-2e/pages/34-2-nutrition-and-energy-production",
  ],
  "b35.1": [
    "OpenStax · Biology 2e §35.1",
    "https://openstax.org/books/biology-2e/pages/35-1-neurons-and-glial-cells",
  ],
  "b35.2": [
    "OpenStax · Biology 2e §35.2",
    "https://openstax.org/books/biology-2e/pages/35-2-how-neurons-communicate",
  ],
  "b35.3": [
    "OpenStax · Biology 2e §35.3",
    "https://openstax.org/books/biology-2e/pages/35-3-the-central-nervous-system",
  ],
  "b36.2": [
    "OpenStax · Biology 2e §36.2",
    "https://openstax.org/books/biology-2e/pages/36-2-somatosensation",
  ],
  "b36.3": [
    "OpenStax · Biology 2e §36.3",
    "https://openstax.org/books/biology-2e/pages/36-3-taste-and-smell",
  ],
  "b36.4": [
    "OpenStax · Biology 2e §36.4",
    "https://openstax.org/books/biology-2e/pages/36-4-hearing-and-vestibular-sensation",
  ],
  "b36.5": [
    "OpenStax · Biology 2e §36.5",
    "https://openstax.org/books/biology-2e/pages/36-5-vision",
  ],
  "b38.4": [
    "OpenStax · Biology 2e §38.4",
    "https://openstax.org/books/biology-2e/pages/38-4-muscle-contraction-and-locomotion",
  ],
  "b4.1": [
    "OpenStax · Biology 2e §4.1",
    "https://openstax.org/books/biology-2e/pages/4-1-studying-cells",
  ],
  "b4.3": [
    "OpenStax · Biology 2e §4.3",
    "https://openstax.org/books/biology-2e/pages/4-3-eukaryotic-cells",
  ],
  "b4.5": [
    "OpenStax · Biology 2e §4.5",
    "https://openstax.org/books/biology-2e/pages/4-5-the-cytoskeleton",
  ],
  "b40.2": [
    "OpenStax · Biology 2e §40.2",
    "https://openstax.org/books/biology-2e/pages/40-2-components-of-the-blood",
  ],
  "b43.3": [
    "OpenStax · Biology 2e §43.3",
    "https://openstax.org/books/biology-2e/pages/43-3-human-reproductive-anatomy-and-gametogenesis",
  ],
  "b43.4": [
    "OpenStax · Biology 2e §43.4",
    "https://openstax.org/books/biology-2e/pages/43-4-hormonal-control-of-human-reproduction",
  ],
  "b44.2": [
    "OpenStax · Biology 2e §44.2",
    "https://openstax.org/books/biology-2e/pages/44-2-biogeography",
  ],
  "b44.3": [
    "OpenStax · Biology 2e §44.3",
    "https://openstax.org/books/biology-2e/pages/44-3-terrestrial-biomes",
  ],
  "b44.4": [
    "OpenStax · Biology 2e §44.4",
    "https://openstax.org/books/biology-2e/pages/44-4-aquatic-biomes",
  ],
  "b44.5": [
    "OpenStax · Biology 2e §44.5",
    "https://openstax.org/books/biology-2e/pages/44-5-climate-and-the-effects-of-global-climate-change",
  ],
  "b45.2": [
    "OpenStax · Biology 2e §45.2",
    "https://openstax.org/books/biology-2e/pages/45-2-life-histories-and-natural-selection",
  ],
  "b45.6": [
    "OpenStax · Biology 2e §45.6",
    "https://openstax.org/books/biology-2e/pages/45-6-community-ecology",
  ],
  "b45.7": [
    "OpenStax · Biology 2e §45.7",
    "https://openstax.org/books/biology-2e/pages/45-7-behavioral-biology-proximate-and-ultimate-causes-of-behavior",
  ],
  "b46.1": [
    "OpenStax · Biology 2e §46.1",
    "https://openstax.org/books/biology-2e/pages/46-1-ecology-of-ecosystems",
  ],
  "b46.3": [
    "OpenStax · Biology 2e §46.3",
    "https://openstax.org/books/biology-2e/pages/46-3-biogeochemical-cycles",
  ],
  "b47.1": [
    "OpenStax · Biology 2e §47.1",
    "https://openstax.org/books/biology-2e/pages/47-1-the-biodiversity-crisis",
  ],
  "b47.3": [
    "OpenStax · Biology 2e §47.3",
    "https://openstax.org/books/biology-2e/pages/47-3-threats-to-biodiversity",
  ],
  "b47.4": [
    "OpenStax · Biology 2e §47.4",
    "https://openstax.org/books/biology-2e/pages/47-4-preserving-biodiversity",
  ],
  "b5.1": [
    "OpenStax · Biology 2e §5.1",
    "https://openstax.org/books/biology-2e/pages/5-1-components-and-structure",
  ],
  "b6.5": [
    "OpenStax · Biology 2e §6.5",
    "https://openstax.org/books/biology-2e/pages/6-5-enzymes",
  ],
  "b8.1": [
    "OpenStax · Biology 2e §8.1",
    "https://openstax.org/books/biology-2e/pages/8-1-overview-of-photosynthesis",
  ],
  cancer: [
    "NCI · Tư vấn và xét nghiệm di truyền ung thư",
    "https://www.cancer.gov/about-cancer/causes-prevention/genetics/genetic-testing-fact-sheet",
  ],
  cdcs: [
    "CDC · Một sức khỏe",
    "https://www.cdc.gov/one-health/about/index.html",
  ],
  citizen: [
    "National Park Service · Khoa học cộng đồng",
    "https://www.nps.gov/subjects/citizenscience/index.htm",
  ],
  cong: [
    "WHO Việt Nam · Tiêm chủng tại Việt Nam",
    "https://www.who.int/vietnam/vi/health-topics/vaccines-and-immunization",
  ],
  dinh: [
    "WHO · Chế độ ăn lành mạnh",
    "https://www.who.int/news-room/fact-sheets/detail/healthy-diet",
  ],
  drug: [
    "FDA · Tương tác thuốc",
    "https://www.fda.gov/drugs/resources-drugs/drug-interactions-what-you-should-know",
  ],
  medtest: [
    "MedlinePlus · Danh mục xét nghiệm",
    "https://medlineplus.gov/lab-tests/",
  ],
  ncc: [
    "NCCIH · Y học cổ truyền Trung Quốc",
    "https://www.nccih.nih.gov/health/traditional-chinese-medicine-what-you-need-to-know",
  ],
  ncc2: [
    "NCCIH · Châm cứu, bằng chứng và an toàn",
    "https://www.nccih.nih.gov/health/acupuncture-effectiveness-and-safety",
  ],
  nci: [
    "NCI · Ung thư là gì?",
    "https://www.cancer.gov/about-cancer/understanding/what-is-cancer",
  ],
  nih: [
    "NCCIH · Hồ sơ dược liệu",
    "https://www.nccih.nih.gov/health/herbsataglance",
  ],
  "p10.4": [
    "OpenStax · Psychology 2e §10.4",
    "https://openstax.org/books/psychology-2e/pages/10-4-emotion",
  ],
  "p14.1": [
    "OpenStax · Psychology 2e §14.1",
    "https://openstax.org/books/psychology-2e/pages/14-1-what-is-stress",
  ],
  "p2.2": [
    "OpenStax · Psychology 2e §2.2",
    "https://openstax.org/books/psychology-2e/pages/2-2-approaches-to-research",
  ],
  "p2.3": [
    "OpenStax · Psychology 2e §2.3",
    "https://openstax.org/books/psychology-2e/pages/2-3-analyzing-findings",
  ],
  "p2.4": [
    "OpenStax · Psychology 2e §2.4",
    "https://openstax.org/books/psychology-2e/pages/2-4-ethics",
  ],
  "p4.2": [
    "OpenStax · Psychology 2e §4.2",
    "https://openstax.org/books/psychology-2e/pages/4-2-sleep-and-why-we-sleep",
  ],
  "p4.3": [
    "OpenStax · Psychology 2e §4.3",
    "https://openstax.org/books/psychology-2e/pages/4-3-stages-of-sleep",
  ],
  "p4.4": [
    "OpenStax · Psychology 2e §4.4",
    "https://openstax.org/books/psychology-2e/pages/4-4-sleep-problems-and-disorders",
  ],
  "p8.1": [
    "OpenStax · Psychology 2e §8.1",
    "https://openstax.org/books/psychology-2e/pages/8-1-how-memory-functions",
  ],
  pedigree: [
    "NHGRI · Phả hệ",
    "https://www.genome.gov/genetics-glossary/Pedigree",
  ],
  tcm: [
    "WHO · Thuật ngữ y học cổ truyền Trung Quốc",
    "https://www.who.int/publications/i/item/9789240042322",
  ],
  thietbi: [
    "NIBIB · Hình ảnh học và kỹ thuật y sinh",
    "https://www.nibib.nih.gov/science-education/science-topics",
  ],
  viet: [
    "WHO Việt Nam · Các chủ đề y tế",
    "https://www.who.int/vietnam/vi/health-topics",
  ],
  vninfo: [
    "Viện Huyết học – Truyền máu Trung ương · Tan máu bẩm sinh",
    "https://vienhuyethoc.vn/co-the-ban-chua-biet-ve-tan-mau-bam-sinh-thalassemia/",
  ],
  who: [
    "WHO · Y học cổ truyền, bằng chứng và an toàn",
    "https://www.who.int/news-room/questions-and-answers/item/traditional-medicine",
  ],
  "a21.3": [
    "OpenStax · Tế bào T và miễn dịch thích ứng §21.3",
    "https://openstax.org/books/anatomy-and-physiology-2e/pages/21-3-the-adaptive-immune-response-t-lymphocytes-and-their-functional-types",
  ],
  "a21.4": [
    "OpenStax · Tế bào B và kháng thể §21.4",
    "https://openstax.org/books/anatomy-and-physiology-2e/pages/21-4-the-adaptive-immune-response-b-lymphocytes-and-antibodies",
  ],
  hypertension: [
    "WHO · Tăng huyết áp",
    "https://www.who.int/news-room/fact-sheets/detail/hypertension",
  ],
  asthma: [
    "WHO · Hen phế quản",
    "https://www.who.int/news-room/fact-sheets/detail/asthma",
  ],
  reflux: [
    "NIDDK · Biểu hiện trào ngược dạ dày – thực quản",
    "https://www.niddk.nih.gov/health-information/digestive-diseases/acid-reflux-ger-gerd-adults/symptoms-causes",
  ],
  diabetesVN: [
    "WHO Việt Nam · Bệnh đái tháo đường",
    "https://www.who.int/vietnam/vi/health-topics/diabetes",
  ],
  dementia: [
    "WHO · Sa sút trí tuệ và sinh hoạt hằng ngày",
    "https://www.who.int/news-room/fact-sheets/detail/dementia",
  ],
  exam: [
    "MedlinePlus · Đặt kết quả xét nghiệm trong bối cảnh lâm sàng",
    "https://medlineplus.gov/lab-tests/how-to-understand-your-lab-results/",
  ],
  pressure: [
    "MedlinePlus · Đo huyết áp",
    "https://medlineplus.gov/lab-tests/measuring-blood-pressure/",
  ],
  bloodVN: [
    "Viện Huyết học – Truyền máu Trung ương · Ý nghĩa các chỉ số tổng phân tích tế bào máu",
    "https://vienhuyethoc.vn/y-nghia-cac-chi-so-xet-nghiem-tong-phan-tich-te-bao-mau-ngoai-vi/",
  ],
  blood: [
    "MedlinePlus · Công thức máu",
    "https://medlineplus.gov/lab-tests/complete-blood-count-cbc/",
  ],
  chemistry: [
    "MedlinePlus · Xét nghiệm sinh hóa máu",
    "https://medlineplus.gov/lab-tests/comprehensive-metabolic-panel-cmp/",
  ],
  ecg: [
    "MedlinePlus · Điện tâm đồ",
    "https://medlineplus.gov/lab-tests/electrocardiogram/",
  ],
  pharmacology: [
    "OpenStax · Pharmacology for Nurses §2.2",
    "https://openstax.org/books/pharmacology/pages/2-2-pharmacokinetics-and-pharmacodynamics",
  ],
  pharmacodynamics: [
    "MSD Manual · Dược lực học",
    "https://www.msdmanuals.com/professional/clinical-pharmacology/pharmacodynamics/overview-of-pharmacodynamics",
  ],
  surgery: [
    "NCI · Phẫu thuật trong điều trị ung thư",
    "https://www.cancer.gov/about-cancer/treatment/types/surgery",
  ],
  rehab: [
    "WHO · Phục hồi chức năng",
    "https://www.who.int/news-room/fact-sheets/detail/rehabilitation",
  ],
  growth: [
    "WHO · Chuẩn tăng trưởng trẻ em",
    "https://www.who.int/tools/child-growth-standards",
  ],
  teen: [
    "WHO · Sức khỏe vị thành niên",
    "https://www.who.int/health-topics/adolescent-health",
  ],
  puberty: [
    "MedlinePlus · Tuổi dậy thì",
    "https://medlineplus.gov/puberty.html",
  ],
  adult: [
    "WHO · Điều kiện xã hội ảnh hưởng sức khỏe",
    "https://www.who.int/health-topics/social-determinants-of-health",
  ],
  epidemiology: [
    "CDC · Tỉ lệ hiện mắc và ca mới mắc",
    "https://archive.cdc.gov/www_cdc_gov/csels/dsepd/ss1978/lesson3/section2.html",
  ],
  screening: [
    "NCI · Tổng quan về sàng lọc ung thư",
    "https://www.cancer.gov/about-cancer/screening/patient-screening-overview-pdq",
  ],
  airVN: [
    "WHO Việt Nam · Ô nhiễm không khí",
    "https://www.who.int/vietnam/vi/health-topics/air-pollution",
  ],
  environment: [
    "WHO · Sức khỏe môi trường",
    "https://www.who.int/health-topics/environmental-health",
  ],
  ginger: ["NCCIH · Gừng", "https://www.nccih.nih.gov/health/ginger"],
  turmeric: ["NCCIH · Nghệ", "https://www.nccih.nih.gov/health/turmeric"],
  peppermint: [
    "NCCIH · Bạc hà cay",
    "https://www.nccih.nih.gov/health/peppermint-oil",
  ],
  garlic: ["NCCIH · Tỏi", "https://www.nccih.nih.gov/health/garlic"],
  greenTea: ["NCCIH · Trà xanh", "https://www.nccih.nih.gov/health/green-tea"],
  ginseng: [
    "NCCIH · Nhân sâm châu Á",
    "https://www.nccih.nih.gov/health/asian-ginseng",
  ],
  "a28.3": [
    "OpenStax · Anatomy and Physiology 2e §28.3",
    "https://openstax.org/books/anatomy-and-physiology-2e/pages/28-3-fetal-development",
  ],
  "b20.1": [
    "OpenStax · Biology 2e §20.1",
    "https://openstax.org/books/biology-2e/pages/20-1-organizing-life-on-earth",
  ],
  "a24.4": [
    "OpenStax · Anatomy and Physiology 2e §24.4",
    "https://openstax.org/books/anatomy-and-physiology-2e/pages/24-4-protein-metabolism",
  ],
  "a10.4": [
    "OpenStax · Anatomy and Physiology 2e §10.4",
    "https://openstax.org/books/anatomy-and-physiology-2e/pages/10-4-nervous-system-control-of-muscle-tension",
  ],
  "a25.2": [
    "OpenStax · Anatomy and Physiology 2e §25.2",
    "https://openstax.org/books/anatomy-and-physiology-2e/pages/25-2-gross-anatomy-of-urine-transport",
  ],
  "a13.2": [
    "OpenStax · Anatomy and Physiology 2e §13.2",
    "https://openstax.org/books/anatomy-and-physiology-2e/pages/13-2-the-central-nervous-system",
  ],
  "a10.3": [
    "OpenStax · Anatomy and Physiology 2e §10.3",
    "https://openstax.org/books/anatomy-and-physiology-2e/pages/10-3-muscle-fiber-contraction-and-relaxation",
  ],
  "a25.4": [
    "OpenStax · Anatomy and Physiology 2e §25.4",
    "https://openstax.org/books/anatomy-and-physiology-2e/pages/25-4-microscopic-anatomy-of-the-kidney",
  ],
  "b10.1": [
    "OpenStax · Biology 2e §10.1",
    "https://openstax.org/books/biology-2e/pages/10-1-cell-division",
  ],
  "a24.7": [
    "OpenStax · Anatomy and Physiology 2e §24.7",
    "https://openstax.org/books/anatomy-and-physiology-2e/pages/24-7-nutrition-and-diet",
  ],
  "b7.4": [
    "OpenStax · Biology 2e §7.4",
    "https://openstax.org/books/biology-2e/pages/7-4-oxidative-phosphorylation",
  ],
  "b7.5": [
    "OpenStax · Biology 2e §7.5",
    "https://openstax.org/books/biology-2e/pages/7-5-metabolism-without-oxygen",
  ],
  "p3.1": [
    "OpenStax · Psychology 2e §3.1",
    "https://openstax.org/books/psychology-2e/pages/3-1-human-genetics",
  ],
  "m5.4": [
    "OpenStax · Microbiology §5.4",
    "https://openstax.org/books/microbiology/pages/5-4-algae",
  ],
  "a22.6": [
    "OpenStax · Anatomy and Physiology 2e §22.6",
    "https://openstax.org/books/anatomy-and-physiology-2e/pages/22-6-modifications-in-respiratory-functions",
  ],
  "a25.5": [
    "OpenStax · Anatomy and Physiology 2e §25.5",
    "https://openstax.org/books/anatomy-and-physiology-2e/pages/25-5-physiology-of-urine-formation",
  ],
  "b8.2": [
    "OpenStax · Biology 2e §8.2",
    "https://openstax.org/books/biology-2e/pages/8-2-the-light-dependent-reactions-of-photosynthesis",
  ],
  "a24.2": [
    "OpenStax · Anatomy and Physiology 2e §24.2",
    "https://openstax.org/books/anatomy-and-physiology-2e/pages/24-2-carbohydrate-metabolism",
  ],
  "a5.2": [
    "OpenStax · Anatomy and Physiology 2e §5.2",
    "https://openstax.org/books/anatomy-and-physiology-2e/pages/5-2-accessory-structures-of-the-skin",
  ],
  "a1.7": [
    "OpenStax · Anatomy and Physiology 2e §1.7",
    "https://openstax.org/books/anatomy-and-physiology-2e/pages/1-7-medical-imaging",
  ],
  "b23.4": [
    "OpenStax · Biology 2e §23.4",
    "https://openstax.org/books/biology-2e/pages/23-4-ecology-of-protists",
  ],
  "b3.5": [
    "OpenStax · Biology 2e §3.5",
    "https://openstax.org/books/biology-2e/pages/3-5-nucleic-acids",
  ],
  "a27.3": [
    "OpenStax · Anatomy and Physiology 2e §27.3",
    "https://openstax.org/books/anatomy-and-physiology-2e/pages/27-3-development-of-the-male-and-female-reproductive-systems",
  ],
  "m2.3": [
    "OpenStax · Microbiology §2.3",
    "https://openstax.org/books/microbiology/pages/2-3-instruments-of-microscopy",
  ],
  "b24.2": [
    "OpenStax · Biology 2e §24.2",
    "https://openstax.org/books/biology-2e/pages/24-2-classifications-of-fungi",
  ],
  "a5.3": [
    "OpenStax · Anatomy and Physiology 2e §5.3",
    "https://openstax.org/books/anatomy-and-physiology-2e/pages/5-3-functions-of-the-integumentary-system",
  ],
  "a18.3": [
    "OpenStax · Anatomy and Physiology 2e §18.3",
    "https://openstax.org/books/anatomy-and-physiology-2e/pages/18-3-erythrocytes",
  ],
  "m4.3": [
    "OpenStax · Microbiology §4.3",
    "https://openstax.org/books/microbiology/pages/4-3-nonproteobacteria-gram-negative-bacteria-and-phototrophic-bacteria",
  ],
  "a6.1": [
    "OpenStax · Anatomy and Physiology 2e §6.1",
    "https://openstax.org/books/anatomy-and-physiology-2e/pages/6-1-the-functions-of-the-skeletal-system",
  ],
  "a23.7": [
    "OpenStax · Anatomy and Physiology 2e §23.7",
    "https://openstax.org/books/anatomy-and-physiology-2e/pages/23-7-chemical-digestion-and-absorption-a-closer-look",
  ],
  "b23.2": [
    "OpenStax · Biology 2e §23.2",
    "https://openstax.org/books/biology-2e/pages/23-2-characteristics-of-protists",
  ],
  "p6.3": [
    "OpenStax · Psychology 2e §6.3",
    "https://openstax.org/books/psychology-2e/pages/6-3-operant-conditioning",
  ],
  "b22.3": [
    "OpenStax · Biology 2e §22.3",
    "https://openstax.org/books/biology-2e/pages/22-3-prokaryotic-metabolism",
  ],
  "p5.1": [
    "OpenStax · Psychology 2e §5.1",
    "https://openstax.org/books/psychology-2e/pages/5-1-sensation-versus-perception",
  ],
  "a20.3": [
    "OpenStax · Anatomy and Physiology 2e §20.3",
    "https://openstax.org/books/anatomy-and-physiology-2e/pages/20-3-capillary-exchange",
  ],
  "p8.3": [
    "OpenStax · Psychology 2e §8.3",
    "https://openstax.org/books/psychology-2e/pages/8-3-problems-with-memory",
  ],
  "a4.1": [
    "OpenStax · Anatomy and Physiology 2e §4.1",
    "https://openstax.org/books/anatomy-and-physiology-2e/pages/4-1-types-of-tissues",
  ],
  "b20.2": [
    "OpenStax · Biology 2e §20.2",
    "https://openstax.org/books/biology-2e/pages/20-2-determining-evolutionary-relationships",
  ],
  "m4.6": [
    "OpenStax · Microbiology §4.6",
    "https://openstax.org/books/microbiology/pages/4-6-archaea",
  ],
  ai: [
    "NIBIB · AI trong hình ảnh y khoa",
    "https://www.nibib.nih.gov/science-education/science-topics/artificial-intelligence-ai",
  ],
  anatomy2: [
    "The Met · Tranh giải phẫu thời Phục hưng",
    "https://www.metmuseum.org/essays/anatomy-in-the-renaissance",
  ],
  anatomy: [
    "Thư viện Y khoa Quốc gia Hoa Kỳ · Giải phẫu của Vesalius",
    "https://www.nlm.nih.gov/exhibition/historicalanatomies/vesalius_home.html",
  ],
  ayur: [
    "NCCIH · Y học Ayurveda",
    "https://www.nccih.nih.gov/health/ayurvedic-medicine-in-depth",
  ],
  biodiv10: [
    "Cục Bảo tồn thiên nhiên và Đa dạng sinh học · Đất ngập nước",
    "https://nbca.gov.vn/phuc-hoi-va-tang-cuong-quan-ly-cac-vung-dat-ngap-nuoc-quan-trong-giai-doan-2026-2035-tam-nhin-den-nam-2050/",
  ],
  biodiv13: [
    "Cục Bảo tồn thiên nhiên và Đa dạng sinh học · Khu bảo tồn ở Việt Nam",
    "https://nbca.gov.vn/cong-cu-bao-ton/xac-lap-cac-khu-vuc-bao-ve-bao-ton/khu-bao-ton-thien-nhien/",
  ],
  biodiv17: [
    "Cục Bảo tồn thiên nhiên và Đa dạng sinh học · Bản đồ Việt Nam",
    "https://nbca.gov.vn/ban-do/",
  ],
  biodiv2: [
    "Cục Bảo tồn thiên nhiên và Đa dạng sinh học · Đường bay chim di cư",
    "https://nbca.gov.vn/doi-tac/ban-thu-ky-doi-tac-bao-ton-chim-di-cu-tuyen-uc-dong-a-eaafp/",
  ],
  biodiv9: [
    "Cục Bảo tồn thiên nhiên và Đa dạng sinh học · Sổ tay quan trắc",
    "https://nbca.gov.vn/ban-hanh-so-tay-ky-thuat-dieu-tra-kiem-ke-quan-trac-da-dang-sinh-hoc-chuan-hoa-phuong-phap-nang-cao-chat-luong-du-lieu-phuc-vu-cong-tac-bao-ton/",
  ],
  bioimp: [
    "FDA · In 3D thiết bị y tế",
    "https://www.fda.gov/medical-devices/products-and-medical-procedures/3d-printing-medical-devices",
  ],
  bioinf: [
    "NHGRI · Tin sinh học",
    "https://www.genome.gov/genetics-glossary/Bioinformatics",
  ],
  biom4: [
    "NIBIB · Vật liệu sinh học",
    "https://www.nibib.nih.gov/science-education/science-topics/biomaterial-technologies",
  ],
  biom5: [
    "NIBIB · Tia X trong y học",
    "https://www.nibib.nih.gov/science-education/science-topics/medical-x-rays",
  ],
  biom6: [
    "NIBIB · Thiết bị hỗ trợ vận động",
    "https://www.nibib.nih.gov/science-education/science-topics/robotic-bionic-medical-devices",
  ],
  chamomile: [
    "NCCIH · Cúc La Mã",
    "https://www.nccih.nih.gov/health/chamomile",
  ],
  cinnamon: [
    "NCCIH · Quế và các loài quế",
    "https://www.nccih.nih.gov/health/cinnamon",
  ],
  cochrane2: [
    "Cochrane Handbook · Tổng quan hệ thống",
    "https://training.cochrane.org/handbook/current/chapter-01",
  ],
  ct: [
    "NIBIB · Chụp cắt lớp vi tính",
    "https://www.nibib.nih.gov/science-education/science-topics/computed-tomography-ct",
  ],
  dd3: [
    "Viện Dinh dưỡng Quốc gia · Mười lời khuyên dinh dưỡng",
    "https://viendinhduong.vn/vi/proper-nutrition-and-health/muoi-loi-khuyen-dinh-duong",
  ],
  dd6: [
    "Viện Dinh dưỡng Quốc gia · Vi chất dinh dưỡng",
    "https://viendinhduong.vn/vi/professional-activities/ngay-vi-chat-dinh-duong",
  ],
  feather: [
    "Cornell Lab of Ornithology · Cấu tạo lông vũ",
    "https://academy.allaboutbirds.org/feathers-article/",
  ],
  fibre: ["MedlinePlus · Chất xơ", "https://medlineplus.gov/dietaryfiber.html"],
  heat: [
    "EPA · Đảo nhiệt đô thị",
    "https://www.epa.gov/heatislands/learn-about-heat-islands",
  ],
  height: [
    "MedlinePlus Genetics · Chiều cao và di truyền",
    "https://medlineplus.gov/genetics/understanding/traits/height/",
  ],
  iat: [
    "WHO · Hoạt động thể lực",
    "https://www.who.int/news-room/fact-sheets/detail/physical-activity",
  ],
  inah: [
    "iNaturalist · Bảo vệ vị trí quan sát",
    "https://help.inaturalist.org/en/support/solutions/articles/151000169938-what-is-geoprivacy-",
  ],
  iucn: [
    "IUCN · Phân hạng và tiêu chí Sách Đỏ",
    "https://www.iucnredlist.org/resources/categories-and-criteria",
  ],
  jet: [
    "CDC Yellow Book · Lệch múi giờ",
    "https://www.cdc.gov/yellow-book/hcp/travel-air-sea/jet-lag-disorder.html",
  ],
  kew: [
    "Kew · Bộ sưu tập tiêu bản thực vật",
    "https://www.kew.org/science/collections-and-resources/collections/herbarium",
  ],
  mang: [
    "Smithsonian Ocean · Cây ngập mặn",
    "https://ocean.si.edu/ocean-life/plants-algae/mangroves",
  ],
  massage: [
    "NCCIH · Xoa bóp",
    "https://www.nccih.nih.gov/health/massage-therapy-what-you-need-to-know",
  ],
  microbe: [
    "CDC · Khi nào kháng sinh có hiệu quả?",
    "https://www.cdc.gov/antibiotic-use/about/index.html",
  ],
  mri: [
    "NIBIB · Cộng hưởng từ",
    "https://www.nibib.nih.gov/science-education/science-topics/magnetic-resonance-imaging-mri",
  ],
  muse: [
    "Bảo tàng Lịch sử Tự nhiên Hoa Kỳ · Bộ sưu tập khoa học",
    "https://www.amnh.org/research/scientific-collections",
  ],
  ocean: [
    "Smithsonian Ocean · Phát quang sinh học",
    "https://ocean.si.edu/ocean-life/fish/bioluminescence",
  ],
  prosthesis: [
    "WHO · Công nghệ hỗ trợ",
    "https://www.who.int/news-room/fact-sheets/detail/assistive-technology",
  ],
  sanho: [
    "Smithsonian Ocean · San hô và rạn san hô",
    "https://ocean.si.edu/ocean-life/invertebrates/corals-and-coral-reefs",
  ],
  saola: [
    "WWF · Sao la ở dãy Trường Sơn",
    "https://www.worldwildlife.org/species/saola",
  ],
  tai: [
    "NCCIH · Thái cực quyền",
    "https://www.nccih.nih.gov/health/tai-chi-what-you-need-to-know",
  ],
  tortoise: [
    "NOAA Fisheries · Rùa biển",
    "https://www.fisheries.noaa.gov/sea-turtles",
  ],
  trial: [
    "Viện Ung thư Quốc gia Hoa Kỳ · Thử nghiệm lâm sàng",
    "https://www.cancer.gov/research/participate/clinical-trials/what-are-clinical-trials",
  ],
  us: [
    "NIBIB · Siêu âm",
    "https://www.nibib.nih.gov/science-education/science-topics/ultrasound",
  ],
  vnhospital2: [
    "Bệnh viện Nhi Trung ương · Ca thay van động mạch phổi",
    "https://benhviennhitrunguong.gov.vn/thay-van-dong-mach-phoi-qua-da-thanh-cong-cho-be-gai-14-tuoi-mac-tim-bam-sinh-phuc-tap.html",
  ],
  vnhospital16: [
    "Bệnh viện Nhi Trung ương · Sàng lọc sơ sinh",
    "https://benhviennhitrunguong.gov.vn/mo-rong-sang-loc-so-sinh-chia-khoa-vang-gianh-lai-co-hoi-song-cho-tre-mac-roi-loan-chuyen-hoa-bam-sinh.html",
  ],
  vntree: [
    "UNESCO · Khu dự trữ sinh quyển Cần Giờ",
    "https://www.unesco.org/en/mab/can-gio-mangrove",
  ],
  vr: [
    "Thư viện Y khoa Quốc gia Hoa Kỳ · Visible Human Project",
    "https://www.nlm.nih.gov/research/visible/visible_human.html",
  ],
  whoai: [
    "WHO · Đạo đức và quản trị AI y tế",
    "https://www.who.int/publications/i/item/9789240029200",
  ],
  whoherb: [
    "WHO · Y học cổ truyền và tích hợp",
    "https://www.who.int/health-topics/traditional-complementary-and-integrative-medicine",
  ],
  variation: [
    "NHGRI · Biến thể hệ gen",
    "https://www.genome.gov/genetics-glossary/Genomic-Variation",
  ],
  catba: [
    "UNESCO · Khu dự trữ sinh quyển Cát Bà",
    "https://www.unesco.org/en/mab/cat-ba",
  ],
  fern: ["Britannica · Dương xỉ", "https://www.britannica.com/plant/fern"],
  bamboo2: [
    "Britannica · Cấu tạo cây tre",
    "https://www.britannica.com/plant/bamboo",
  ],
  grain: [
    "Harvard T.H. Chan · Cấu trúc hạt ngũ cốc",
    "https://nutritionsource.hsph.harvard.edu/what-should-you-eat/whole-grains/",
  ],
  bone2: [
    "MedlinePlus · Xương và khớp khi về già",
    "https://medlineplus.gov/ency/article/004015.htm",
  ],
  tea2: [
    "The Met · Văn bản và thư pháp Trung Hoa",
    "https://www.metmuseum.org/essays/chinese-calligraphy",
  ],
  cells: [
    "OpenStax · Bạch cầu và tiểu cầu §18.4",
    "https://openstax.org/books/anatomy-and-physiology-2e/pages/18-4-leukocytes-and-platelets",
  ],
  lotus: [
    "Ensikat và cộng sự · Cấu trúc bề mặt lá sen (2011)",
    "https://europepmc.org/article/MED/21977427",
  ],
  floral: [
    "Hương hoa và thời điểm tỏa hương · Front Plant Sci (2020)",
    "https://europepmc.org/article/MED/32793267",
  ],
  uv: [
    "Hoa văn tử ngoại · AoB Plants (2019)",
    "https://europepmc.org/article/MED/31649811",
  ],
  orchid: [
    "Thụ phấn ở phong lan · Biol Rev Camb Philos Soc (2011)",
    "https://europepmc.org/article/MED/20377574",
  ],
  sunflower: [
    "Cụm hoa hướng dương · Elife (2023)",
    "https://europepmc.org/article/MED/36637156",
  ],
  rice: [
    "Mô khí ở lúa · Plant Sci (2022)",
    "https://europepmc.org/article/MED/35696932",
  ],
  bamboo: [
    "Thân tre · Plant Biol (Stuttg) (2016)",
    "https://europepmc.org/article/MED/26802362",
  ],
  mangrove: [
    "Rễ chống của đước · An Acad Bras Cienc (2006)",
    "https://europepmc.org/article/MED/16710561",
  ],
  coffee: [
    "Hạt cà phê · BMC Genom Data (2023)",
    "https://europepmc.org/article/MED/36849914",
  ],
  fungi: [
    "Nấm phát quang · Curr Biol (2015)",
    "https://europepmc.org/article/MED/25802150",
  ],
  vnsaola: [
    "Vị trí phân loại sao la · Cytogenet Genome Res (2008)",
    "https://europepmc.org/article/MED/18931485",
  ],
  bat: [
    "Sự hình thành cánh dơi · Proc Natl Acad Sci U S A (2006)",
    "https://europepmc.org/article/MED/16618938",
  ],
  beak: [
    "Hình dạng mỏ chim · Evolution (2019)",
    "https://europepmc.org/article/MED/30537045",
  ],
  bird: [
    "Sự di cư của chim · Curr Biol (2022)",
    "https://europepmc.org/article/MED/36283388",
  ],
  birds: [
    "Học tiếng hót · Front Neural Circuits (2024)",
    "https://europepmc.org/article/MED/39011279",
  ],
  wading: [
    "Chân màng khi bơi · Nature (2003)",
    "https://europepmc.org/article/MED/12840759",
  ],
  shark: [
    "Cảm nhận điện ở cá sụn · Nature (2018)",
    "https://europepmc.org/article/MED/29849147",
  ],
  tongue: [
    "Lưỡi chẻ ở rắn · J Comp Psychol (2008)",
    "https://europepmc.org/article/MED/18298279",
  ],
  beer: [
    "Vũ điệu ong mật · Acta Biol Hung (2012)",
    "https://europepmc.org/article/MED/22776476",
  ],
  wing: [
    "Màu cấu trúc ở cánh bướm · Appl Opt (2014)",
    "https://europepmc.org/article/MED/24514244",
  ],
  dragonfly: [
    "Ấu trùng chuồn chuồn · Materials (Basel) (2021)",
    "https://europepmc.org/article/MED/33503962",
  ],
  ant: [
    "Dấu mùi ở kiến · Insects (2019)",
    "https://europepmc.org/article/MED/31683791",
  ],
  octopus: [
    "Điều khiển cánh tay bạch tuộc · Integr Comp Biol (2023)",
    "https://europepmc.org/article/MED/37327080",
  ],
  shoal: [
    "Cá đổi hướng theo đàn · Proc Biol Sci (2018)",
    "https://europepmc.org/article/MED/29695447",
  ],
  otter: [
    "Công cụ của rái cá biển · Science (2024)",
    "https://europepmc.org/article/MED/38753790",
  ],
  penguin: [
    "Giữ ấm khi ấp trứng · Am J Physiol Regul Integr Comp Physiol (2007)",
    "https://europepmc.org/article/MED/16959865",
  ],
  rest: [
    "Thích nghi khi ngủ đông · Compr Physiol (2016)",
    "https://europepmc.org/article/MED/27065167",
  ],
  muc: [
    "Chất xơ và hệ vi sinh · Mech Ageing Dev (2018)",
    "https://europepmc.org/article/MED/30336163",
  ],
  skin: [
    "Hệ vi sinh trên da · Int J Legal Med (2026)",
    "https://europepmc.org/article/MED/41174251",
  ],
  oral: [
    "Nước bọt và vi sinh vật · Adv Exp Med Biol (2025)",
    "https://europepmc.org/article/MED/40111688",
  ],
  rumen: [
    "Tiêu hóa cellulose ở dạ cỏ · Animals (Basel) (2022)",
    "https://europepmc.org/article/MED/36359144",
  ],
  dairy: [
    "Thực phẩm lên men · Am J Clin Nutr (2014)",
    "https://europepmc.org/article/MED/24695895",
  ],
  lum: [
    "Thực khuẩn thể trong nước · Ann Rev Mar Sci (2012)",
    "https://europepmc.org/article/MED/22457982",
  ],
  endog: [
    "Dấu vết virus trong bộ gen · MedComm (2020) (2025)",
    "https://europepmc.org/article/MED/41190279",
  ],
  origins: [
    "Các giả thuyết về nguồn gốc sự sống · Sci Adv (2020)",
    "https://europepmc.org/article/MED/32076638",
  ],
  mekong: [
    "Cát và trầm tích ở Đồng bằng sông Cửu Long · Sci Rep (2019)",
    "https://europepmc.org/article/MED/31780684",
  ],
  vege: [
    "Sinh cảnh thảm cỏ biển · Mar Environ Res (2020)",
    "https://europepmc.org/article/MED/32784115",
  ],
  vnforest: [
    "Động vật đặc hữu Việt Nam · Mitochondrial DNA B Resour (2025)",
    "https://europepmc.org/article/MED/41169748",
  ],
  wildlife: [
    "Thiết kế hành lang sinh thái · PLoS One (2016)",
    "https://europepmc.org/article/MED/27657496",
  ],
  convey: [
    "Bối cảnh và thói quen · Curr Opin Psychol (2019)",
    "https://europepmc.org/article/MED/30537679",
  ],
  work: [
    "Các pha bước đi · Hum Mov Sci (2019)",
    "https://europepmc.org/article/MED/31220691",
  ],
  run: [
    "Năng lượng đàn hồi khi chạy · PLoS Comput Biol (2021)",
    "https://europepmc.org/article/MED/34813593",
  ],
  embryo: [
    "Mầm hạt sen · Int J Biol Macromol (2023)",
    "https://europepmc.org/article/MED/36521698",
  ],
  vnplants: [
    "Cây thuốc của người Vân Kiều · J Ethnopharmacol (2019)",
    "https://europepmc.org/article/MED/30412749",
  ],
  wg: [
    "Gừng tươi và gừng khô · J Agric Food Chem (2020)",
    "https://europepmc.org/article/MED/32663000",
  ],
  moxa: [
    "Tổng quan về rủi ro khi cứu ngải · Complement Ther Med (2010)",
    "https://europepmc.org/article/MED/21056845",
  ],
  herb: [
    "Lịch sử Kampo · Auris Nasus Larynx (2024)",
    "https://europepmc.org/article/MED/37137794",
  ],
  ppg: [
    "Nhiễu khi đo mạch bằng ánh sáng · Sensors (Basel) (2020)",
    "https://europepmc.org/article/MED/32182772",
  ],
  vrisk: [
    "Nguy cơ tương đối và tuyệt đối · WMJ (2024)",
    "https://europepmc.org/article/MED/39284097",
  ],
  observe: [
    "Sai lệch trong dữ liệu phân bố · Ecol Evol (2020)",
    "https://europepmc.org/article/MED/32015837",
  ],
  medhist: [
    "Chuyển dịch tri thức y học Hy Lạp · World Neurosurg (2021)",
    "https://europepmc.org/article/MED/34133992",
  ],
};
const referenceIds = {
  hinh: ["b30.2", "b30.3", "b30.4", "b32.1"],
  quang: ["b8.1", "b30.5", "b30.6"],
  hoa: ["b32.1", "b32.2"],
  viet: ["b26.3", "b26.4", "b44.4"],
  dang: ["b25.3", "b25.4", "b26.2", "b26.3", "b31.3"],
  nam: ["b24.1", "b24.3", "b24.5"],
  thu: ["b29.6", "b29.7"],
  chim: ["b29.5", "b45.7"],
  ca: ["b29.2", "b29.3", "b29.4"],
  contrung: ["b28.6", "b45.7"],
  khongxuong: ["b28.2", "b28.4", "b28.7"],
  hanhvi: ["b45.7", "b45.2"],
  tim: ["a19.1", "a20.1", "b40.2", "vninfo"],
  hohap: ["a22.1", "a22.2", "a22.3", "a22.4"],
  tieuhoa: ["a23.3", "a23.4", "a23.5", "a23.6"],
  da: ["a5.1", "a6.3", "a9.4", "a10.2"],
  than: ["a25.3", "a17.3", "a17.4", "a17.9"],
  sinh: ["b43.3", "b43.4", "a28.1", "a28.2"],
  tebao: ["b4.3", "b4.5", "b5.1", "b33.2"],
  phantu: ["b2.2", "b3.2", "b3.3", "b3.4", "b6.5"],
  gene: ["b14.2", "a28.7", "pedigree"],
  visinh: ["b22.1", "b22.2", "b23.3"],
  hesinh: ["b22.5", "b24.5"],
  virus: ["b21.1", "b21.2"],
  tienhoa: ["b18.1", "b19.3", "b29.7"],
  rung: ["b44.3", "b31.2", "b45.6"],
  nuoc: ["b44.4", "b46.1"],
  bien: ["b44.4", "b28.2"],
  khihau: ["b46.3", "b44.5"],
  baoton: ["b47.1", "b47.3", "b47.4"],
  nao: ["b35.1", "b35.2", "b35.3"],
  giacquan: ["b36.2", "b36.3", "b36.4", "b36.5"],
  tamly: ["p8.1", "p10.4", "p14.1"],
  giacngu: ["p4.2", "p4.3", "p4.4"],
  dinhduong: ["dinh", "b34.2"],
  vandong: ["a10.5", "a10.6", "b38.4"],
  duoc: ["nih", "b30.2", "b30.3"],
  caythuoc: ["nih"],
  ly: ["tcm", "ncc"],
  co: ["tueTinh", "vnHeritage", "who", "nih"],
  phuong: ["ncc2", "who"],
  thegioi: ["who", "ncc"],
  mien: ["a21.1", "a21.2", "a21.6"],
  benh: ["viet", "nci", "cancer"],
  kham: ["medtest", "a20.2", "a19.2"],
  thuoc: ["drug", "thietbi"],
  laohoa: ["aging", "a28.4"],
  cong: ["cong", "cdcs"],
  lichsu: ["b4.1", "b12.1", "b18.1"],
  kinh: ["b4.1", "b33.2"],
  hinhanh: ["thietbi"],
  taotao: ["thietbi", "b17.4"],
  nghien: ["p2.2", "p2.3", "p2.4"],
  thucte: ["citizen", "b44.2"],
};

export { referenceIds, backgroundLinks };
