// Core data types for the SuperCías TXT application

export interface Company {
  id: string;
  name: string;
  ruc: string;
  period: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Account {
  id: string;
  code: string;
  name: string;
  description: string;
  superciasCode?: string;
  sriCode?: string;
  activityType?: 'operacion' | 'inversion' | 'financiacion';
  accountType: 'activo' | 'pasivo' | 'patrimonio' | 'ingreso' | 'gasto';
  balance: number;
  previousBalance?: number;
}

export interface FinancialStatement {
  id: string;
  companyId: string;
  period: string;
  type: 'balance' | 'income' | 'cashflow' | 'equity';
  accounts: Account[];
  status: 'draft' | 'validated' | 'generated';
  createdAt: Date;
  updatedAt: Date;
}

export interface ValidationError {
  id: string;
  type: 'error' | 'warning' | 'info';
  message: string;
  accountCode?: string;
  field?: string;
  value?: any;
}

export interface ValidationResult {
  isValid: boolean;
  errors: ValidationError[];
  warnings: ValidationError[];
  summary: {
    totalAccounts: number;
    validatedAccounts: number;
    errorCount: number;
    warningCount: number;
  };
}

export interface TXTFile {
  id: string;
  type: 'EEFF' | 'ERI' | 'EFE' | 'ECP';
  filename: string;
  content: string;
  checksum: string;
  generatedAt: Date;
  companyId: string;
  period: string;
}

export interface FileUpload {
  id: string;
  filename: string;
  type: 'excel' | 'csv' | 'json' | 'form101';
  size: number;
  status: 'pending' | 'processing' | 'completed' | 'error';
  uploadedAt: Date;
  processedAt?: Date;
  errorMessage?: string;
}

export interface DashboardStats {
  totalFiles: number;
  totalErrors: number;
  mappingProgress: number;
  totalPeriods: number;
  recentUploads: FileUpload[];
}