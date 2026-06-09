const API_URL = process.env.NEXT_PUBLIC_API_URL || '/api'

export interface User {
  id: string
  email: string
  name: string
  role: 'EMPLOYEE' | 'HR'
  employeeId?: string
  bankAccountLastFour?: string
}

export interface PayslipItem {
  id: string
  name: string
  amount: number
  type: 'EARNING' | 'DEDUCTION'
}

export interface Payslip {
  id: string
  employeeId: string
  employeeName: string
  batchId: string
  batchName: string
  period: string
  grossAmount: number
  netAmount: number
  bankAccountLastFour: string
  status: 'PENDING' | 'RELEASED' | 'CONFIRMED'
  items: PayslipItem[]
  createdAt: string
  confirmedAt?: string
}

export interface AppealMessage {
  id: string
  appealId: string
  senderId: string
  senderName: string
  senderRole: 'EMPLOYEE' | 'HR'
  content: string
  createdAt: string
}

export interface Appeal {
  id: string
  payslipId: string
  employeeId: string
  employeeName: string
  title: string
  status: 'open' | 'hr_replied' | 'closed'
  messages: AppealMessage[]
  createdAt: string
  closedAt?: string
}

export interface PayrollBatch {
  id: string
  name: string
  period: string
  status: 'DRAFT' | 'RELEASED'
  payslipCount: number
  createdAt: string
  releasedAt?: string
}

class ApiClient {
  private token: string | null = null

  setToken(token: string) {
    this.token = token
    localStorage.setItem('auth_token', token)
  }

  getToken(): string | null {
    if (this.token) return this.token
    return localStorage.getItem('auth_token')
  }

  clearToken() {
    this.token = null
    localStorage.removeItem('auth_token')
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const token = this.getToken()
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(options.headers as Record<string, string>),
    }

    if (token) {
      headers['Authorization'] = `Bearer ${token}`
    }

    const response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers,
    })

    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Unknown error' }))
      throw new Error(error.message || `HTTP ${response.status}`)
    }

    return response.json()
  }

  async login(email: string, password: string): Promise<{ user: User; token: string }> {
    return this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    })
  }

  async getCurrentUser(): Promise<User> {
    return this.request('/auth/me')
  }

  async getMyPayslips(): Promise<Payslip[]> {
    return this.request('/payslips/my')
  }

  async getPayslip(id: string): Promise<Payslip> {
    return this.request(`/payslips/${id}`)
  }

  async confirmPayslip(id: string): Promise<Payslip> {
    return this.request(`/payslips/${id}/confirm`, {
      method: 'POST',
    })
  }

  async createPayrollBatch(data: { name: string; period: string }): Promise<PayrollBatch> {
    return this.request('/payroll-batches', {
      method: 'POST',
      body: JSON.stringify(data),
    })
  }

  async releaseBatch(id: string): Promise<PayrollBatch> {
    return this.request(`/payroll-batches/${id}/release`, {
      method: 'POST',
    })
  }

  async getPayrollBatches(): Promise<PayrollBatch[]> {
    return this.request('/payroll-batches')
  }

  async createAppeal(data: { payslipId: string; title: string; initialMessage: string }): Promise<Appeal> {
    return this.request('/appeals', {
      method: 'POST',
      body: JSON.stringify(data),
    })
  }

  async getAppeal(id: string): Promise<Appeal> {
    return this.request(`/appeals/${id}`)
  }

  async getAppealMessages(id: string): Promise<AppealMessage[]> {
    return this.request(`/appeals/${id}/messages`)
  }

  async replyAppeal(id: string, content: string): Promise<AppealMessage> {
    return this.request(`/appeals/${id}/reply`, {
      method: 'POST',
      body: JSON.stringify({ content }),
    })
  }

  async getHrAppeals(): Promise<Appeal[]> {
    return this.request('/appeals/hr')
  }

  async closeAppeal(id: string): Promise<Appeal> {
    return this.request(`/appeals/${id}/close`, {
      method: 'POST',
    })
  }

  async healthCheck(): Promise<{ status: string; timestamp: string }> {
    return this.request('/health')
  }
}

export const apiClient = new ApiClient()
