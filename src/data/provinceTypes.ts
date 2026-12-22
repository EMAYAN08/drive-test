import type {
  BacRow,
  Card,
  ChecklistItem,
  ChildRestraintStage,
  DemeritRow,
  GdlStageInfo,
  KeyNumber,
  SignGroup,
  SignItem,
  StudyFilterId,
  TestCentre,
} from "./guide";
import type { ExamQuestion } from "./questions";

export type ProvinceId = "ns" | "on";

export type PretripControl = {
  id: string;
  label: string;
  detail: string;
};

export type ShapeDecoderItem = {
  shape: string;
  color: string;
  meaning: string;
  bg: string;
};

export type ProvincePack = {
  id: ProvinceId;
  shortCode: "NS" | "ON";
  storageKeys: {
    saved: string;
    studied: string;
    mastered: string;
    checklist: string;
    scores: string;
    pretrip: string;
  };
  meta: {
    name: string;
    pageTitle: string;
    brandSubtitle: string;
    heroEyebrow: string;
    heroTitle: string;
    heroIntroLead: string;
    heroImage: string;
    heroAlt: string;
    heroCaption: string;
    handbookName: string;
    vitals: [string, string, string, string];
    studySearchPlaceholder: string;
    signsEyebrowPrefix: string;
    signsIntro: string;
    signsSearchPlaceholder: string;
    signsEmptyHint: string;
    footerTitle: string;
    footerDisclaimer: string;
    bookingUrl: string;
    bookingLabel: string;
    bookingCta: string;
    phoneDisplay: string;
    phoneHref: string;
  };
  sourceLabel: Record<Card["source"], string>;
  shapeDecoder: ShapeDecoderItem[];
  studyCategories: { id: StudyFilterId; label: string }[];
  cards: Card[];
  signGroups: { id: SignGroup; title: string; lede: string }[];
  signs: SignItem[];
  questions: ExamQuestion[];
  quickRef: {
    title: string;
    badge: string;
    childHeading: string;
    childBadge: string;
    bacHeading: string;
    demeritHeading: string;
    thresholdHeading: string;
    disclaimer: string;
    noviceEscalatingNote?: string;
    keyNumbers: KeyNumber[];
    childRestraintStages: ChildRestraintStage[];
    bacLadder: BacRow[];
    demeritRows: DemeritRow[];
    gdlThresholds: { stage: string; warn: string; suspend: string; duration: string }[];
  };
  exam: {
    lobbyEyebrowPrefix: string;
    lobbyIntroLead: string;
    lobbyIntroDetail: string;
    rulesSubtitle: string;
    signsSubtitle: string;
    mockTitle: string;
    mockSubtitle: string;
    mockMeta: string;
    sprintSubtitle: string;
    passStandardNote: string;
    dualFailNote: string;
    singleFailNote: string;
    explanationLabel: string;
  };
  testDay: {
    eyebrow: string;
    feeSummary: string;
    durationSummary: string;
    outOfOrderWarning?: string;
    feeTable?: { label: string; amount: string; note: string }[];
    vehicleDesc: string;
    mindsetDesc: string;
    pretripControls: PretripControl[];
    gdlEyebrow: string;
    gdlHeading: string;
    gdlFootnote: string;
    rubricHeading: string;
    autoFailIntro: string;
    newcomerHeading: string;
    newcomerBody: string;
    newcomerCta: string;
    newcomerUrl: string;
    centresHeading: string;
    gdlStages: GdlStageInfo[];
    examinerRubric: { title: string; focus: string }[];
    autoFailTriggers: { label: string; detail: string }[];
    testCentres: TestCentre[];
    checklist: ChecklistItem[];
  };
};
