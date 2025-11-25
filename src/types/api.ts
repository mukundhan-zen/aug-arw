// Base API Response Types
export interface APIResponse<T = any> {
  success: boolean;
  message?: string;
  data?: T;
  error?: string;
  statusCode?: number;
  timestamp?: string;
}

// Authentication Types
export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  user: {
    username: string;
    role: string;
    loginTime: string;
  };
  expiresIn: string;
}

export interface UserProfile {
  username: string;
  role: string;
  loginTime: string;
  tokenExpiry: string;
}

// Carrier Types
export interface Carrier {
  carrierCode: string;
  carrierName: string;
}

export interface CarrierListResponse {
  statusCode: number;
  statusText: string;
  message: string;
  requestBody: any;
  data: {
    recordcount: number;
    "carrier-list": Carrier[];
  };
}

// Rate Information Types
export interface RateInfo {
  effectiveDate: string;
  fixedRate?: number;
  interestRateBonus?: number;
  guaranteedYieldToSurrender?: number;
  rateGuaranteedYears?: number;
  cap?: number;
  spread?: number;
  partRate?: number;
}

// MYGA Types
export interface MYGAProduct {
  companyName: string;
  bestRating: string;
  annuityName: string;
  maxIssueAge_QL: number;
  maxIssueAge_NQ: number;
  premiumMin_NQ: number;
  premiumMin_QL: number;
  premiumMax: number;
  statesAvailable: string;
  statesNotAvailable: string;
  withdrawalInterest: boolean;
  withdrawalCumulativeInterest: boolean;
  withdrawalAllowedYear1: string;
  withdrawalAllowed: string;
  rates: RateInfo;
  nextRates?: RateInfo;
}

export interface MYGAResponse {
  statuscode: number;
  statustext: string;
  message: string;
  data: {
    Recordcount: number;
    Limit: number;
    Page: number;
    MYGAs: MYGAProduct[];
  };
}

// Annuity Search Types
export interface AnnuitySearchRequest {
  age: number;
  state: string;
  type: 'MYGA' | 'Fixed' | 'FIA';
  amount: number;
  qualified: boolean;
  limit?: number;
  page?: number;
}

export interface AnnuitySummary {
  companyName: string;
  annuityCode: string;
  annuityName: string;
  annuityType: 'MYGA' | 'Fixed' | 'FIA';
  bestRating: string;
  maxIssueAge_QL: number;
  maxIssueAge_NQ: number;
  premiumMax: number;
  premiumMin_NQ: number;
  premiumMin_LQ: number;
  statesAvailable: string;
  statesNotAvailable: string;
  surrenderPeriodYears: number;
}

export interface AnnuitySearchResponse {
  statuscode: number;
  statustext: string;
  message: string;
  request_id: string;
  requestBody: AnnuitySearchRequest;
  data: {
    Recordcount: number;
    Limit: number;
    Page: number;
    Annuities: AnnuitySummary[];
  };
}

// Annuity Details Types
export interface SurrenderSchedule {
  states: string;
  fromAge: number;
  toAge: string;
  premiumMin_QL: number;
  premiumMin_NQ: number;
  premiumMax: number;
  ratesByYear: Array<{
    year: number;
    rate: number;
  }>;
}

export interface Band {
  premiumMin_QL: number;
  premiumMin_NQ: number;
  premiumMax: number;
  rates: RateInfo[];
}

export interface Account {
  name: string;
  bands: Band[];
}

export interface AnnuityDetail {
  companyCode: string;
  companyName: string;
  annuityCode: string;
  annuityName: string;
  annuityType: 'MYGA' | 'Fixed' | 'FIA';
  bestRating: string;
  statesAvailable: string;
  statesNotAvailable: string;
  surrenderPeriodYears: number;
  withdrawalAllowed: string;
  withdrawalAllowedYear1: string;
  withdrawalInterest: boolean;
  withdrawalCumulativeInterest: boolean;
  windowBeforeOrAfter: 'Before' | 'After' | 'none';
  windowAtYear: number;
  windowDaysToExercise: number;
  surrenderYears: SurrenderSchedule[];
  accountCount: number;
  accounts: Account[];
}

export interface AnnuityDetailsRequest {
  request_id?: string;
  annuity_code_list?: string[];
  carrierCode?: string;
  age?: number;
  state?: string;
  amount?: number;
  type?: 'MYGA' | 'Fixed' | 'FIA';
  qualified?: boolean;
  limit?: number;
  page?: number;
}

export interface AnnuityDetailsResponse {
  statuscode: number;
  statustext: string;
  message: string;
  requestBody?: any;
  data: {
    Recordcount: number;
    Limit: number;
    Page: number;
    Annuities: AnnuityDetail[];
  };
}

// Summary Types
export interface SummaryData {
  carriers: {
    total: number;
    available: number;
  };
  mygaProducts: {
    total: number;
    currentPage: number;
    limit: number;
  };
  apiStatus: 'healthy' | 'error';
  lastUpdated: string;
  error?: string;
}

// Filter and Pagination Types
export interface PaginationParams {
  page: number;
  limit: number;
}

export interface FilterParams {
  search?: string;
  rating?: string;
  state?: string;
  type?: string;
  minAmount?: number;
  maxAmount?: number;
}

// PDF Export Types
export interface PDFExportOptions {
  title: string;
  filename: string;
  data: any[];
  columns: Array<{
    key: string;
    label: string;
    width?: number;
  }>;
  includeCharts?: boolean;
  includeTimestamp?: boolean;
}

// Error Types
export interface APIError {
  message: string;
  statusCode: number;
  timestamp: string;
  path?: string;
  method?: string;
  details?: any;
}

// Loading States
export interface LoadingState {
  isLoading: boolean;
  error: string | null;
  lastUpdated: string | null;
}

// Navigation Types
export interface NavigationItem {
  path: string;
  label: string;
  icon: string;
  description?: string;
}