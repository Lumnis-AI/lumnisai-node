// People Search API types

/** A name and company lookup; title is optional matching context. */
export interface FindLinkedInProfilesRow {
  name: string
  company: string
  title?: string | null
}

export interface FindLinkedInProfilesRequest {
  /** Between 1 and 50 rows, each processed independently. */
  people: FindLinkedInProfilesRow[]
}

/** Provider-ranked candidate requiring caller confirmation. */
export interface LinkedInProfileCandidate {
  linkedinUrl: string
  fullName: string | null
  headline: string | null
  currentTitle: string | null
  currentCompany: string | null
  location: string | null
  relevanceScore: number | null
}

export interface FindLinkedInProfilesResult {
  /** Zero-based position in the request; results preserve input order. */
  inputIndex: number
  inputTitle: string | null
  status: 'matched' | 'not_found' | 'error'
  reason: string | null
  /** Up to three candidates; `matched` does not confirm identity. */
  candidates: LinkedInProfileCandidate[]
}

export interface FindLinkedInProfilesResponse {
  results: FindLinkedInProfilesResult[]
}

/**
 * Available people search data sources
 */
export enum PeopleDataSource {
  PDL = 'PDL',
  CORESIGNAL = 'CORESIGNAL',
  CRUST_DATA = 'CRUST_DATA',
}

/**
 * Salary range projection data.
 * Note: Values represent total compensation (base salary + bonuses + equity),
 * not just base salary. Only available for CoreSignal results.
 */
export interface SalaryRange {
  /** Minimum total compensation (includes base + bonuses + equity, etc.) */
  min?: number
  /** Median total compensation projection */
  median?: number
  /** Maximum total compensation (includes base + bonuses + equity, etc.) */
  max?: number
  /** Currency code (e.g., "USD", "EUR") */
  currency?: string
  /** Period (e.g., "yearly", "monthly") */
  period?: string
}

/**
 * Simplified person result model returned in search results.
 * Contains normalized data from multiple sources (PDL, CoreSignal, CrustData).
 */
export interface PersonResult {
  /** Unique identifier for the person */
  id: string
  /** Full name */
  name: string
  /** Current job title */
  currentTitle?: string
  /** Current company name */
  currentCompany?: string
  /** Current department */
  currentDepartment?: string
  /** Full location string */
  location?: string
  /** City */
  city?: string
  /** Country */
  country?: string
  /** Primary email address */
  email?: string
  /** List of email addresses */
  emails: string[]
  /** LinkedIn profile URL */
  linkedinUrl?: string
  /** Profile picture URL for frontend display */
  profilePictureUrl?: string
  /** Years of professional experience */
  yearsExperience?: number
  /** List of skills */
  skills: string[]
  /** Seniority level (e.g., "Senior", "Director", "VP") */
  seniorityLevel?: string
  /** Whether person is identified as a decision maker */
  isDecisionMaker: boolean
  /** Number of LinkedIn connections */
  connectionsCount?: number
  /** Whether person recently changed jobs */
  recentlyChangedJobs: boolean
  /** Data source identifier ("PDL", "CORESIGNAL", or "CRUST_DATA") */
  source: string
  /** Confidence score (0.0-1.0) if available */
  confidenceScore?: number
  /** Salary range projection (CoreSignal only) */
  salaryRange?: SalaryRange
  /** Number of certifications (CoreSignal only) */
  certificationsCount?: number
  /** List of languages spoken (CoreSignal only) */
  languages?: string[]
  /** List of education degrees (CoreSignal only) */
  educationDegrees?: string[]
}

/**
 * Request model for people search queries.
 */
export interface PeopleSearchRequest {
  /**
   * Natural language search query describing the people you want to find.
   * Examples:
   * - "Senior software engineers in San Francisco with Python skills"
   * - "Product managers at Google or Meta with MBA"
   * - "Data scientists in NYC with 5+ years experience"
   */
  query: string
  /**
   * Maximum number of results to return.
   * Range: 1-100
   * Default: 20
   */
  limit?: number
  /**
   * Specific data sources to use for the search.
   * If not provided, all available sources will be used.
   * Valid values: "PDL", "CORESIGNAL", "CRUST_DATA"
   *
   * Note: The API accepts string values. SDKs should use enums for type safety
   * but serialize them as strings when sending the request.
   */
  dataSources?: PeopleDataSource[]
}

/**
 * Logic operator for filter values
 */
export type FilterLogic = 'or' | 'and' | 'should'

/**
 * A filter with values and logic operator.
 * Used in applied_filters response.
 */
export interface FilterValue {
  /** List of values for this filter */
  values: string[]
  /**
   * Logic operator:
   * - "or": ANY value matches (for alternatives like "SF or NYC")
   * - "and": ALL values must match (for "must have Python AND Java")
   * - "should": Optional/preferred (for "preferably PhD")
   */
  logic: FilterLogic
}

/**
 * Structure of the applied_filters field in the response.
 * Contains extracted filters from the natural language query.
 */
export interface AppliedFilters {
  /** Cities for the search */
  cities?: FilterValue
  /** Countries for the search */
  countries?: FilterValue
  /** Job titles/roles */
  jobTitles?: FilterValue
  /** Company names */
  companies?: FilterValue
  /** Technical skills */
  skills?: FilterValue
  /** Minimum years of professional experience */
  minYearsExperience?: number
  /** Seniority levels (entry/junior/mid/senior/lead/principal/staff/director/vp/executive) */
  seniorityLevels?: FilterValue
  /** Education levels (bachelors/masters/phd/mba) */
  educationLevels?: FilterValue
  /** Industries/sectors */
  industries?: FilterValue
}

/**
 * Response model for people search endpoint.
 */
export interface PeopleSearchResponse {
  /** List of matching candidates */
  candidates: PersonResult[]
  /** Total number of unique candidates found (may be more than returned) */
  totalFound: number
  /** Filters extracted and applied from the query */
  appliedFilters: AppliedFilters
  /** Execution time in milliseconds */
  executionTimeMs: number
  /** List of data sources that were actually used */
  dataSourcesUsed: string[]
}

// ═══════════════════════════════════════════════════════════════════
// LinkedIn Posts Preview Types
// ═══════════════════════════════════════════════════════════════════

/**
 * Request model for LinkedIn post preview.
 */
export interface PostPreviewRequest {
  /**
   * LinkedIn post URLs to preview (max 50).
   * Format: https://www.linkedin.com/posts/username_topic-activity-123456-hash
   */
  postUrls: string[]
}

/**
 * Result for a single LinkedIn post preview.
 */
export interface PostPreviewResult {
  /** The post URL that was requested */
  url: string
  /** Status of the preview: 'success' or 'error' */
  status: 'success' | 'error'
  /** Error message if status is 'error' */
  error?: string | null
  /** Post author's name */
  authorName?: string | null
  /** First 300 characters of post text */
  textPreview?: string | null
  /** Total number of reactions on the post */
  totalReactions?: number | null
  /** Total number of comments on the post */
  totalComments?: number | null
  /** Number of shares */
  numShares?: number | null
  /** Breakdown of reactions by type (like, praise, empathy, etc.) */
  reactionsByType?: Record<string, number> | null
  /** When the post was published (ISO string) */
  datePosted?: string | null
  /** LinkedIn share URL */
  shareUrl?: string | null
}

/**
 * Response model for LinkedIn post preview endpoint.
 */
export interface PostPreviewResponse {
  /** List of post preview results (same order as request) */
  posts: PostPreviewResult[]
}

/**
 * Request model for LinkedIn profile name preview.
 */
export interface LinkedInProfilesPreviewRequest {
  /** LinkedIn profile URLs or bare slugs */
  linkedinUrls: string[]
}

/**
 * Real name behind one LinkedIn profile URL.
 */
export interface LinkedInProfilePreview {
  /** The URL exactly as sent */
  linkedinUrl: string
  /** The person's real name, or null when the preview found none */
  name: string | null
}

/**
 * Response model for LinkedIn profile name preview (same order as request).
 */
export interface LinkedInProfilesPreviewResponse {
  profiles: LinkedInProfilePreview[]
}

/** Parameters for {@link ResponsesResource.linkedinWarmPaths}: who can introduce the user. */
export interface WarmPathsParams {
  /** LinkedIn profile URLs or provider IDs of the people to reach. */
  people: string[]
  /** Optional: only these people (URLs or provider IDs) count as paths, plus teammates. Not allowed with `savedOnly`. */
  introducers?: string[]
  /**
   * Emails of the organization's members, for teammate paths. Build this on
   * your own server from membership records; never take it from a browser.
   */
  teamMembers?: string[]
  /** Only teammates already connected (default). Free; makes 0 LinkedIn calls. Set false for live LinkedIn lookups. @default true */
  savedOnly?: boolean
  /**
   * Optional target company: name, domain or LinkedIn company URL. With
   * `savedOnly: false`, finds 2nd-degree people there in one search instead
   * of one profile view per person.
   */
  company?: string
}

/** One person who can introduce the user. Unscored paths have null scores. */
export interface WarmPath {
  name: string | null
  linkedinUrl: string | null
  providerId: string | null
  source: 'shared_connection' | 'your_list' | 'teammate'
  /** The introducer's current role, when known. */
  headline?: string | null
  currentTitle?: string | null
  currentCompany?: string | null
  /** When the introducer is a teammate: their tie to this person (connected since, whether they have messaged). */
  teammate: Record<string, any> | null
  /** The user's own history with this introducer, if any. */
  youKnowThem: Record<string, any> | null
  closenessScore: number | null
  strength: 'strong' | 'medium' | 'weak' | 'none' | null
  evidence: string[]
  reasoning?: string | null
}

export interface WarmPathsPerson {
  name: string | null
  linkedinUrl: string | null
  providerId: string | null
  headline: string | null
  currentTitle: string | null
  currentCompany: string | null
  networkDistance: string | null
  /** For the user's direct connections: the user's own history with them. */
  youKnowThem?: Record<string, any> | null
  sharedConnections: {
    status: string | null
    count: number | null
    reason: string | null
    /** Some of the people you both know. */
    people?: Array<{ name: string | null, linkedinUrl: string | null }>
  }
  /** Closest first. */
  warmPaths: WarmPath[]
}

/** People grouped by current company, with how many people each introducer reaches. */
export interface WarmPathsAccount {
  account: string
  people: Array<{
    name: string | null
    linkedinUrl: string | null
    title: string | null
    bestIntroducer: string | null
    closenessScore: number | null
  }>
  introducers: Record<string, number>
  reachable: number
}

/**
 * The answer: `structuredResponse` of a finished `linkedin_warm_paths`
 * response. Nothing is sent.
 */
export interface WarmPathsResult {
  api: 'sales_navigator' | 'classic' | null
  people: WarmPathsPerson[]
  accounts: WarmPathsAccount[]
  /** Inputs that couldn't be checked, with a reason. */
  skipped: Array<{ input: string, reason: string }>
  stats: Record<string, any>
  /** People to charge for: those with at least one warm path. Always 0 for `savedOnly`. */
  billablePeople: number
}
