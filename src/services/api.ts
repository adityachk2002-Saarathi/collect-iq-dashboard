// API Service for Collect-IQ Backend Integration
const API_BASE_URL = process.env.NEXT_PUBLIC_DJANGO_API_BASE || 'http://localhost:8000';

// Type definitions
interface CollectionRecord {
  id: string;
  application_id: string;
  loan_account_no: string;
  branch: string;
  state: string;
  language: string;
  primary_customer_name: string;
  mobile: string;
  co_applicant_name?: string | null;
  co_applicant_mobile?: string | null;
  co_applicant2_name?: string | null;
  co_applicant2_mobile?: string | null;
  outstanding_amount?: string | null;
  penalty_charge?: string | null;
  emi_amount?: string | null;
  emi_due_date: string;
  dpd?: number | null;
  payment_link?: string | null;
  latest_communication?: {
    created_at: string;
    communication_type: string;
    status: string;
  } | null;
}

interface AuditRecord {
  id: number;
  uploaded_by: string;
  file_type: string;
  file_name: string;
  upload_timestamp: string;
  records_processed: number;
  status: string;
  error_message: string | null;
  file_type_display: string;
  status_display: string;
  uploaded_by_username: string;
}

class ApiService {
  private baseURL: string;
  private token: string | null = null;

  constructor() {
    this.baseURL = API_BASE_URL;
    // Initialize token only on client side - check sessionStorage first, then localStorage
    if (typeof window !== 'undefined') {
      console.log('Collect-IQ API Service: Initializing...');

      // Clear any stale tokens from previous sessions first (but preserve Collect-IQ specific tokens)
      console.log('🧹 Clearing any stale tokens...');
      localStorage.removeItem('access_token');
      localStorage.removeItem('auth_token');
      // Note: Don't clear collect_iq_token_backup and collect_iq_token as they come from redirect

      // Check for tokens with retry logic in case of timing issues
      this.initializeToken();

      // Set up a watcher for token changes (in case it arrives later)
      this.watchForToken();
    }
  }

  private initializeToken() {
    // Check URL parameters first (fallback method)
    const urlParams = new URLSearchParams(window.location.search);
    const urlToken = urlParams.get('token');

    // Check sessionStorage first (BranchIQ pattern)
    this.token = sessionStorage.getItem('collect_iq_token') ||
                 localStorage.getItem('collect_iq_token_backup') ||
                 localStorage.getItem('access_token') ||
                 localStorage.getItem('auth_token') ||
                 urlToken || null;

    console.log('Collect-IQ API Service: Token check results:');
    console.log('- URL token parameter:', urlToken ? 'Present' : 'Not found');
    console.log('- sessionStorage collect_iq_token:', sessionStorage.getItem('collect_iq_token') ? 'Present' : 'Not found');
    console.log('- localStorage collect_iq_token_backup:', localStorage.getItem('collect_iq_token_backup') ? 'Present' : 'Not found');
    console.log('- localStorage access_token:', localStorage.getItem('access_token') ? 'Present' : 'Not found');
    console.log('- localStorage auth_token:', localStorage.getItem('auth_token') ? 'Present' : 'Not found');
    console.log('Selected token:', this.token ? 'Found' : 'Not found');

    if (this.token) {
      console.log('✅ Token found! First 20 chars:', this.token.substring(0, 20));

      // If token came from URL, store it in sessionStorage and clean up URL
      if (urlToken && !sessionStorage.getItem('collect_iq_token')) {
        console.log('📝 Token came from URL, storing in sessionStorage...');
        sessionStorage.setItem('collect_iq_token', urlToken);
        localStorage.setItem('collect_iq_token_backup', urlToken);

        // Clean up URL by removing token parameter
        const url = new URL(window.location.href);
        url.searchParams.delete('token');
        window.history.replaceState({}, document.title, url.pathname + url.hash);
        console.log('🧹 Cleaned token from URL');
      }
    } else {
      console.log('❌ No token found initially. URL params:', window.location.search);
      console.log('❌ sessionStorage keys:', Object.keys(sessionStorage));
      console.log('❌ localStorage keys:', Object.keys(localStorage));
    }
  }

  private watchForToken() {
    // Watch for token to appear (in case it arrives after initialization)
    const checkInterval = setInterval(() => {
      const newToken = sessionStorage.getItem('collect_iq_token') ||
                      localStorage.getItem('collect_iq_token_backup');

      console.log('🔍 Checking for token... sessionStorage:', sessionStorage.getItem('collect_iq_token') ? 'Found' : 'Not found');
      console.log('🔍 Checking for token... localStorage:', localStorage.getItem('collect_iq_token_backup') ? 'Found' : 'Not found');

      if (newToken && !this.token) {
        console.log('🎉 Token appeared! Updating API service...');
        this.token = newToken;
        console.log('✅ Token now available! First 20 chars:', this.token.substring(0, 20));
        clearInterval(checkInterval);
      }
    }, 200);

    // Stop watching after 10 seconds
    setTimeout(() => {
      clearInterval(checkInterval);
    }, 10000);
  }

  private getHeaders(includeAuth: boolean = true): Record<string, string> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };

    if (includeAuth && this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
      console.log('Collect-IQ: Authorization header set:', `Bearer ${this.token.substring(0, 20)}...`);
    } else {
      console.log('Collect-IQ: No Authorization header (includeAuth:', includeAuth, ', token exists:', !!this.token, ')');
      if (!this.token) {
        console.log('Collect-IQ: Token is null/undefined. Current token value:', this.token);
      }
    }

    return headers;
  }

  private async handleResponse<T>(response: Response): Promise<T> {
    if (!response.ok) {
      const error = await response.json().catch(() => ({ detail: 'Network error' }));
      throw new Error(error.detail || `HTTP ${response.status}: ${response.statusText}`);
    }

    return response.json();
  }

  setToken(token: string | null) {
    this.token = token;
    if (typeof window !== 'undefined') {
      if (token) {
        sessionStorage.setItem('collect_iq_token', token);
        localStorage.setItem('collect_iq_token_backup', token);
        localStorage.setItem('access_token', token);
        localStorage.setItem('auth_token', token);
        console.log('✅ Token stored in all locations');
      } else {
        sessionStorage.removeItem('collect_iq_token');
        localStorage.removeItem('collect_iq_token_backup');
        localStorage.removeItem('access_token');
        localStorage.removeItem('auth_token');
        console.log('🗑️ All tokens cleared');
      }
    }
  }


  // Authentication Methods
  async login(username: string, password: string) {
    const response = await fetch(`${this.baseURL}/api/token/`, {
      method: 'POST',
      headers: this.getHeaders(false),
      body: JSON.stringify({ username, password }),
    });

    const data = await this.handleResponse<{ access: string; refresh: string }>(response);
    this.setToken(data.access);

    // Store refresh token for potential future use
    if (typeof window !== 'undefined') {
      localStorage.setItem('refresh_token', data.refresh);
    }

    return data;
  }

  async refreshToken() {
    if (typeof window === 'undefined') throw new Error('Cannot refresh token on server side');

    const refreshToken = localStorage.getItem('refresh_token');
    if (!refreshToken) throw new Error('No refresh token available');

    const response = await fetch(`${this.baseURL}/api/token/refresh/`, {
      method: 'POST',
      headers: this.getHeaders(false),
      body: JSON.stringify({ refresh: refreshToken }),
    });

    const data = await this.handleResponse<{ access: string }>(response);
    this.setToken(data.access);
    return data;
  }

  async logout() {
    this.setToken(null);
    if (typeof window !== 'undefined') {
      localStorage.removeItem('refresh_token');
    }
  }

  // Dashboard Data
  async getDashboardData(): Promise<CollectionRecord[]> {
    console.log('📊 Calling getDashboardData API...');
    console.log('📊 Current token:', this.token ? `${this.token.substring(0, 20)}...` : 'null');
    const response = await fetch(`${this.baseURL}/api/collect-iq/dashboard/`, {
      method: 'GET',
      headers: this.getHeaders(),
    });
    console.log('📊 Response status:', response.status);
    try {
      const result = await this.handleResponse<CollectionRecord[]>(response);
      console.log('📊 getDashboardData success:', result);
      return result;
    } catch (error) {
      console.error('📊 getDashboardData failed:', error);
      throw error;
    }
  }

  // File Upload
  async uploadCSV(file: File, fileType: 'loan_details' | 'payment_links'): Promise<{
    message: string;
    records_processed: number;
    records_failed: number;
    errors?: string[];
  }> {
    console.log('📤 uploadCSV called with fileType:', fileType);
    console.log('📤 Current token in service:', this.token ? `${this.token.substring(0, 20)}...` : 'null');

    const formData = new FormData();
    formData.append('file', file);
    formData.append('file_type', fileType);

    // For FormData, don't set Content-Type header - let browser set it with boundary
    const headers = this.getHeaders();
    // Remove Content-Type for FormData uploads
    delete headers['Content-Type'];

    console.log('📤 Headers being sent:', JSON.stringify(headers, null, 2));

    const response = await fetch(`${this.baseURL}/api/collect-iq/upload-csv/`, {
      method: 'POST',
      headers,
      body: formData,
    });

    console.log('📤 Response status:', response.status);
    try {
      const result = await this.handleResponse<{
        message: string;
        records_processed: number;
        records_failed: number;
        errors?: string[];
      }>(response);
      console.log('📤 uploadCSV success:', result);
      return result;
    } catch (error) {
      console.error('📤 uploadCSV failed:', error);
      throw error;
    }
  }

  // Communication
  async sendBulkCommunication(data: {
    loan_account_numbers: string[];
    communication_type: 'whatsapp' | 'sms' | 'email';
    template_name?: string;
    custom_message?: string;
    recipient_type: 'applicant' | 'co_applicants' | 'guarantor' | 'all';
  }) {
    const response = await fetch(`${this.baseURL}/api/collect-iq/bulk-communication/`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }

  async sendIndividualCommunication(loanAccountNo: string, data: {
    communication_type: 'whatsapp' | 'sms' | 'email';
    template_name?: string;
    custom_message?: string;
    recipient_type: 'applicant' | 'co_applicants' | 'guarantor' | 'all';
  }) {
    const response = await fetch(`${this.baseURL}/api/collect-iq/communication/${loanAccountNo}/`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }

  // Audit History
  async getUploadHistory(): Promise<AuditRecord[]> {
    const response = await fetch(`${this.baseURL}/api/collect-iq/upload-history/`, {
      method: 'GET',
      headers: this.getHeaders(),
    });
    return this.handleResponse<AuditRecord[]>(response);
  }

  // Data Status
  async getDataStatus(): Promise<{
    loan_details_count: number;
    payment_links_count: number;
    is_data_complete: boolean;
    last_loan_details_upload?: string;
    last_payment_links_upload?: string;
  }> {
    const response = await fetch(`${this.baseURL}/api/collect-iq/data-status/`, {
      method: 'GET',
      headers: this.getHeaders(),
    });
    return this.handleResponse(response);
  }
}

export const apiService = new ApiService();
