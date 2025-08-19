import { Account, ValidationError, ValidationResult } from '../types';

export class FinancialValidator {
  private errors: ValidationError[] = [];
  private warnings: ValidationError[] = [];

  validate(accounts: Account[]): ValidationResult {
    this.errors = [];
    this.warnings = [];

    this.validateAccountStructure(accounts);
    this.validateBalances(accounts);
    this.validateMappings(accounts);
    this.validateAccountingEquation(accounts);

    return {
      isValid: this.errors.length === 0,
      errors: this.errors,
      warnings: this.warnings,
      summary: {
        totalAccounts: accounts.length,
        validatedAccounts: accounts.filter(acc => this.isAccountValid(acc)).length,
        errorCount: this.errors.length,
        warningCount: this.warnings.length
      }
    };
  }

  private validateAccountStructure(accounts: Account[]): void {
    accounts.forEach(account => {
      if (!account.code || account.code.trim() === '') {
        this.addError('MISSING_CODE', `Cuenta sin código: ${account.name}`, account.code);
      }

      if (!account.name || account.name.trim() === '') {
        this.addError('MISSING_NAME', `Cuenta sin nombre: ${account.code}`, account.code);
      }

      if (!this.isValidAccountCode(account.code)) {
        this.addError('INVALID_CODE', `Código de cuenta inválido: ${account.code}`, account.code);
      }
    });
  }

  private validateBalances(accounts: Account[]): void {
    accounts.forEach(account => {
      if (typeof account.balance !== 'number' || isNaN(account.balance)) {
        this.addError('INVALID_BALANCE', `Saldo inválido en cuenta ${account.code}`, account.code);
      }

      if (account.previousBalance !== undefined && 
          (typeof account.previousBalance !== 'number' || isNaN(account.previousBalance))) {
        this.addWarning('INVALID_PREVIOUS_BALANCE', `Saldo anterior inválido en cuenta ${account.code}`, account.code);
      }
    });
  }

  private validateMappings(accounts: Account[]): void {
    const unmappedAccounts = accounts.filter(acc => !acc.superciasCode || !acc.sriCode);
    
    if (unmappedAccounts.length > 0) {
      this.addWarning('UNMAPPED_ACCOUNTS', 
        `${unmappedAccounts.length} cuentas sin mapeo completo`, 
        unmappedAccounts.map(acc => acc.code).join(', ')
      );
    }
  }

  private validateAccountingEquation(accounts: Account[]): void {
    const assets = this.sumByType(accounts, 'activo');
    const liabilities = this.sumByType(accounts, 'pasivo');
    const equity = this.sumByType(accounts, 'patrimonio');
    const income = this.sumByType(accounts, 'ingreso');
    const expenses = this.sumByType(accounts, 'gasto');

    const difference = Math.abs(assets - (liabilities + equity));
    const tolerance = 0.01; // 1 centavo de tolerancia

    if (difference > tolerance) {
      this.addError('UNBALANCED_EQUATION', 
        `Ecuación contable no cuadra. Diferencia: ${difference.toFixed(2)}`, 
        'BALANCE_CHECK'
      );
    }

    const netIncome = income - expenses;
    if (Math.abs(netIncome) > tolerance && equity === 0) {
      this.addWarning('MISSING_RETAINED_EARNINGS', 
        'Resultado del ejercicio no reflejado en patrimonio', 
        'EQUITY_CHECK'
      );
    }
  }

  private sumByType(accounts: Account[], type: string): number {
    return accounts
      .filter(acc => acc.accountType === type)
      .reduce((sum, acc) => sum + acc.balance, 0);
  }

  private isValidAccountCode(code: string): boolean {
    // Validar formato de código contable (ej: 1.1.01.001)
    const pattern = /^\d+(\.\d+)*$/;
    return pattern.test(code);
  }

  private isAccountValid(account: Account): boolean {
    return !!(account.code && account.name && 
             typeof account.balance === 'number' && 
             !isNaN(account.balance));
  }

  private addError(type: string, message: string, accountCode?: string): void {
    this.errors.push({
      id: `${type}_${Date.now()}_${Math.random()}`,
      type: 'error',
      message,
      accountCode
    });
  }

  private addWarning(type: string, message: string, accountCode?: string): void {
    this.warnings.push({
      id: `${type}_${Date.now()}_${Math.random()}`,
      type: 'warning',
      message,
      accountCode
    });
  }
}

export const validateFinancialData = (accounts: Account[]): ValidationResult => {
  const validator = new FinancialValidator();
  return validator.validate(accounts);
};