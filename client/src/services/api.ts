import {
  AdminArticlePayload,
  AdminArticleSummary,
  AdminEnquiriesOverview,
  ArticleData,
  EnquiryResponseData,
  MentorshipPlanData,
  PlanSlug,
  PyqAdminOverview,
  PyqAnswerResponse,
  PyqIndexItem,
  PyqOverviewStats,
  PyqQuestionStem,
  PyqRegistrationPayload,
  PyqRegistrationResponse,
  PyqSessionStatus,
  PyqTier,
  StudyResourceData,
  TestimonialData,
} from '@/types';

const API_BASE = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/+$/, '');

export class ApiRequestError extends Error {
  public readonly status: number;
  public readonly code?: string;
  public readonly fieldErrors?: Record<string, string>;

  constructor(message: string, status: number, code?: string, fieldErrors?: Record<string, string>) {
    super(message);
    this.status = status;
    this.code = code;
    this.fieldErrors = fieldErrors;
  }
}

async function requestJson<T>(endpoint: string, init?: RequestInit): Promise<T> {
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 35000);

  try {
    const response = await fetch(`${API_BASE}${endpoint}`, {
      ...init,
      credentials: 'include',
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        ...(init?.headers || {}),
      },
    });

    const contentType = response.headers.get('content-type') || '';
    const data = await response.json().catch(() => null);

    if (!response.ok) {
      throw new ApiRequestError(
        data?.message || `Request failed with status ${response.status}`,
        response.status,
        data?.code,
        data?.errors
      );
    }

    if (!data || typeof data !== 'object') {
      throw new ApiRequestError(
        contentType.includes('text/html')
          ? 'API endpoint is not connected yet (received HTML instead of JSON). Configure your Render backend /api proxy or VITE_API_BASE_URL.'
          : 'Received an empty or invalid response from the server.',
        502,
        'INVALID_API_RESPONSE'
      );
    }

    return data as T;
  } catch (error) {
    if (error instanceof ApiRequestError) throw error;
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw new ApiRequestError('The request timed out. Please try again.', 408, 'TIMEOUT');
    }
    throw new ApiRequestError(
      'Unable to reach the server right now. Please verify your connection or try again shortly.',
      503,
      'NETWORK_ERROR'
    );
  } finally {
    window.clearTimeout(timeout);
  }
}

export interface EnquiryInputPayload {
  fullName: string;
  email: string;
  mobile: string;
  targetExam: string;
  targetAttemptYear: string;
  preparationLevel: string;
  preferredLanguage: string;
  selectedPlan: PlanSlug;
  submissionType?: 'enquiry' | 'direct-enrollment';
  transactionRef?: string;
  message?: string;
  consentAccepted: boolean;
  sourcePage?: string;
  website?: string;
  formLoadedAt?: number;
}

export interface ArticlesListResponse {
  articles: ArticleData[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  categoryCounts: Record<string, number>;
}

export interface ArticleDetailResponse {
  article: ArticleData;
  relatedArticles: ArticleData[];
}

export interface ResourcesListResponse {
  resources: StudyResourceData[];
  total: number;
  categoryCounts: Record<string, number>;
}

let cachedPlansPromise: Promise<MentorshipPlanData[]> | null = null;
let cachedTestimonialsPromise: Promise<TestimonialData[]> | null = null;

export const api = {
  async getPlans(): Promise<MentorshipPlanData[]> {
    if (!cachedPlansPromise) {
      cachedPlansPromise = requestJson<{ success: boolean; data: MentorshipPlanData[] }>('/plans')
        .then((res) => res.data)
        .catch((err) => {
          cachedPlansPromise = null;
          throw err;
        });
    }
    return cachedPlansPromise;
  },

  async submitEnquiry(payload: EnquiryInputPayload): Promise<EnquiryResponseData> {
    const res = await requestJson<{ success: boolean; data: EnquiryResponseData }>('/enquiries', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return res.data;
  },

  async getArticles(params: {
    search?: string;
    category?: string;
    page?: number;
    limit?: number;
  }): Promise<ArticlesListResponse> {
    const qs = new URLSearchParams();
    if (params.search) qs.set('search', params.search);
    if (params.category && params.category !== 'All') qs.set('category', params.category);
    if (params.page) qs.set('page', String(params.page));
    if (params.limit) qs.set('limit', String(params.limit));
    const query = qs.toString();
    const res = await requestJson<{ success: boolean; data: ArticlesListResponse }>(
      `/articles${query ? `?${query}` : ''}`
    );
    return res.data;
  },

  async getArticleBySlug(slug: string): Promise<ArticleDetailResponse> {
    const res = await requestJson<{ success: boolean; data: ArticleDetailResponse }>(
      `/articles/${encodeURIComponent(slug)}`
    );
    return res.data;
  },

  async getResources(params: { search?: string; category?: string }): Promise<ResourcesListResponse> {
    const qs = new URLSearchParams();
    if (params.search) qs.set('search', params.search);
    if (params.category && params.category !== 'All') qs.set('category', params.category);
    const query = qs.toString();
    const res = await requestJson<{ success: boolean; data: ResourcesListResponse }>(
      `/resources${query ? `?${query}` : ''}`
    );
    return res.data;
  },

  async getTestimonials(): Promise<TestimonialData[]> {
    if (!cachedTestimonialsPromise) {
      cachedTestimonialsPromise = requestJson<{ success: boolean; data: TestimonialData[] }>('/testimonials')
        .then((res) => res.data)
        .catch((err) => {
          cachedTestimonialsPromise = null;
          throw err;
        });
    }
    return cachedTestimonialsPromise;
  },
};

export const pyqApi = {
  async getOverview(): Promise<PyqOverviewStats> {
    const res = await requestJson<{ success: boolean; data: PyqOverviewStats }>('/pyq/overview');
    return res.data;
  },

  async getSessionStatus(): Promise<PyqSessionStatus> {
    const res = await requestJson<{
      success: boolean;
      active: boolean;
      scope?: 'full';
      studentName?: string;
      preferredLanguage?: 'en' | 'hi';
    }>('/pyq/status');
    return {
      active: res.active,
      scope: res.scope,
      studentName: res.studentName,
      preferredLanguage: res.preferredLanguage,
    };
  },

  async register(payload: PyqRegistrationPayload): Promise<PyqRegistrationResponse> {
    const res = await requestJson<{ success: boolean; data: PyqRegistrationResponse }>(
      '/pyq/register',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      }
    );
    return res.data;
  },

  async login(code: string): Promise<PyqSessionStatus> {
    const res = await requestJson<{
      success: boolean;
      active: boolean;
      scope?: 'full';
      studentName?: string;
      preferredLanguage?: 'en' | 'hi';
    }>('/pyq/login', {
      method: 'POST',
      body: JSON.stringify({ code }),
    });
    return {
      active: res.active,
      scope: res.scope,
      studentName: res.studentName,
      preferredLanguage: res.preferredLanguage,
    };
  },

  async logout(): Promise<void> {
    await requestJson<{ success: boolean; active: false }>('/pyq/logout', {
      method: 'POST',
    });
  },

  async getIndex(
    tier: PyqTier,
    search?: string
  ): Promise<{ scope: PyqTier; items: PyqIndexItem[] }> {
    const qs = search?.trim() ? `?q=${encodeURIComponent(search.trim())}` : '';
    const res = await requestJson<{ success: boolean; scope: PyqTier; items: PyqIndexItem[] }>(
      `/pyq/${tier}/index${qs}`
    );
    return { scope: res.scope, items: res.items };
  },

  async getQuestion(tier: PyqTier, id: string): Promise<PyqQuestionStem> {
    return requestJson<PyqQuestionStem>(`/pyq/${tier}/items/${encodeURIComponent(id)}`);
  },

  async submitAnswer(
    tier: PyqTier,
    id: string,
    choice: number | null
  ): Promise<PyqAnswerResponse> {
    return requestJson<PyqAnswerResponse>(`/pyq/${tier}/items/${encodeURIComponent(id)}/answer`, {
      method: 'POST',
      body: JSON.stringify({ choice }),
    });
  },

  getFigureUrl(tier: PyqTier, filename: string): string {
    return `${API_BASE}/pyq/${tier}/figures/${encodeURIComponent(filename)}`;
  },

  async adminLogin(adminKey: string): Promise<{ authenticated: boolean }> {
    return requestJson<{ success: boolean; authenticated: boolean }>('/pyq/admin/login', {
      method: 'POST',
      body: JSON.stringify({ adminKey }),
    });
  },

  async adminLogout(): Promise<void> {
    await requestJson<{ success: boolean; authenticated: false }>('/pyq/admin/logout', {
      method: 'POST',
    });
  },

  async adminStatus(): Promise<{ authenticated: boolean }> {
    return requestJson<{ success: boolean; authenticated: boolean }>('/pyq/admin/status');
  },

  async adminOverview(status = 'all'): Promise<PyqAdminOverview> {
    const qs = status && status !== 'all' ? `?status=${encodeURIComponent(status)}` : '';
    const res = await requestJson<{ success: boolean; data: PyqAdminOverview }>(
      `/pyq/admin/overview${qs}`
    );
    return res.data;
  },

  async adminApprove(
    id: string,
    notes?: string
  ): Promise<{
    registrationRef: string;
    fullName: string;
    mobile: string;
    status: string;
    accessCode: string;
    whatsappUrl?: string;
    whatsappMessage: string;
  }> {
    const res = await requestJson<{
      success: boolean;
      data: {
        registrationRef: string;
        fullName: string;
        mobile: string;
        status: string;
        accessCode: string;
        whatsappUrl?: string;
        whatsappMessage: string;
      };
    }>(`/pyq/admin/registrations/${encodeURIComponent(id)}/approve`, {
      method: 'POST',
      body: JSON.stringify({ notes }),
    });
    return res.data;
  },

  async adminReject(id: string, notes?: string): Promise<{ registrationRef: string; status: string }> {
    const res = await requestJson<{
      success: boolean;
      data: { registrationRef: string; status: string };
    }>(`/pyq/admin/registrations/${encodeURIComponent(id)}/reject`, {
      method: 'POST',
      body: JSON.stringify({ notes }),
    });
    return res.data;
  },

  async adminRevoke(id: string, notes?: string): Promise<{ registrationRef: string; status: string }> {
    const res = await requestJson<{
      success: boolean;
      data: { registrationRef: string; status: string };
    }>(`/pyq/admin/registrations/${encodeURIComponent(id)}/revoke`, {
      method: 'POST',
      body: JSON.stringify({ notes }),
    });
    return res.data;
  },

  async adminListArticles(): Promise<AdminArticleSummary[]> {
    const res = await requestJson<{
      success: boolean;
      data: { articles: AdminArticleSummary[] };
    }>('/pyq/admin/articles');
    return res.data.articles;
  },

  async adminCreateArticle(payload: AdminArticlePayload): Promise<ArticleData> {
    const res = await requestJson<{
      success: boolean;
      data: { article: ArticleData };
    }>('/pyq/admin/articles', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return res.data.article;
  },

  async adminDeleteArticle(id: string): Promise<{ id: string; slug: string }> {
    const res = await requestJson<{
      success: boolean;
      data: { id: string; slug: string };
    }>(`/pyq/admin/articles/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    return res.data;
  },

  async adminListEnquiries(
    type: 'all' | 'direct-enrollment' | 'enquiry' = 'all'
  ): Promise<AdminEnquiriesOverview> {
    const qs = type !== 'all' ? `?type=${encodeURIComponent(type)}` : '';
    const res = await requestJson<{
      success: boolean;
      data: AdminEnquiriesOverview;
    }>(`/pyq/admin/enquiries${qs}`);
    return res.data;
  },

  async adminUpdateEnquiryStatus(
    id: string,
    status: 'new' | 'reviewed' | 'contacted' | 'archived'
  ): Promise<{ id: string; status: string }> {
    const res = await requestJson<{
      success: boolean;
      data: { id: string; status: string };
    }>(`/pyq/admin/enquiries/${encodeURIComponent(id)}/status`, {
      method: 'POST',
      body: JSON.stringify({ status }),
    });
    return res.data;
  },
};
