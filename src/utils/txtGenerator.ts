import { Account, TXTFile } from '../types';

export class TXTGenerator {
  private static formatAmount(amount: number): string {
    // Formato: sin separadores de miles, punto decimal, 2 decimales
    return amount.toFixed(2);
  }

  private static formatCode(code: string): string {
    // Remover puntos y espacios del código
    return code.replace(/[.\s]/g, '');
  }

  private static getDebitCreditIndicator(amount: number, accountType: string): string {
    // D = Débito, C = Crédito
    const isDebit = (accountType === 'activo' || accountType === 'gasto') ? amount >= 0 : amount < 0;
    return isDebit ? 'D' : 'C';
  }

  static generateEEFF(accounts: Account[], companyId: string, period: string): TXTFile {
    const lines: string[] = [];
    
    // Filtrar solo cuentas de balance (activo, pasivo, patrimonio)
    const balanceAccounts = accounts.filter(acc => 
      ['activo', 'pasivo', 'patrimonio'].includes(acc.accountType)
    );

    balanceAccounts.forEach(account => {
      if (account.balance !== 0 && account.superciasCode) {
        const formattedAmount = this.formatAmount(Math.abs(account.balance));
        const indicator = this.getDebitCreditIndicator(account.balance, account.accountType);
        
        lines.push(`${account.superciasCode}\t${formattedAmount}\t${indicator}`);
      }
    });

    const content = lines.join('\n');
    
    return {
      id: `eeff_${Date.now()}`,
      type: 'EEFF',
      filename: `EEFF_${period}.txt`,
      content,
      checksum: this.generateChecksum(content),
      generatedAt: new Date(),
      companyId,
      period
    };
  }

  static generateERI(accounts: Account[], companyId: string, period: string): TXTFile {
    const lines: string[] = [];
    
    // Filtrar cuentas de resultados (ingresos y gastos)
    const incomeAccounts = accounts.filter(acc => 
      ['ingreso', 'gasto'].includes(acc.accountType)
    );

    incomeAccounts.forEach(account => {
      if (account.balance !== 0 && account.sriCode) {
        const formattedAmount = this.formatAmount(Math.abs(account.balance));
        const indicator = this.getDebitCreditIndicator(account.balance, account.accountType);
        
        lines.push(`${account.sriCode}\t${formattedAmount}\t${indicator}`);
      }
    });

    const content = lines.join('\n');
    
    return {
      id: `eri_${Date.now()}`,
      type: 'ERI',
      filename: `ERI_${period}.txt`,
      content,
      checksum: this.generateChecksum(content),
      generatedAt: new Date(),
      companyId,
      period
    };
  }

  static generateEFE(accounts: Account[], companyId: string, period: string): TXTFile {
    const lines: string[] = [];
    
    // Calcular flujos de efectivo basado en variaciones
    accounts.forEach(account => {
      if (account.previousBalance !== undefined && account.sriCode) {
        const variation = account.balance - account.previousBalance;
        
        if (Math.abs(variation) > 0.01) { // Tolerancia de 1 centavo
          const activityCode = this.getActivityCode(account.activityType || 'operacion');
          const formattedAmount = this.formatAmount(Math.abs(variation));
          const flowType = this.getFlowType(variation, account.accountType);
          
          lines.push(`${account.sriCode}\t${activityCode}\t${formattedAmount}\t${flowType}`);
        }
      }
    });

    const content = lines.join('\n');
    
    return {
      id: `efe_${Date.now()}`,
      type: 'EFE',
      filename: `EFE_${period}.txt`,
      content,
      checksum: this.generateChecksum(content),
      generatedAt: new Date(),
      companyId,
      period
    };
  }

  static generateECP(accounts: Account[], companyId: string, period: string): TXTFile {
    const lines: string[] = [];
    
    // Filtrar solo cuentas de patrimonio
    const equityAccounts = accounts.filter(acc => acc.accountType === 'patrimonio');

    equityAccounts.forEach(account => {
      if (account.previousBalance !== undefined && account.superciasCode) {
        const variation = account.balance - account.previousBalance;
        
        if (Math.abs(variation) > 0.01) {
          const formattedAmount = this.formatAmount(Math.abs(variation));
          const changeType = variation >= 0 ? 'I' : 'D'; // I = Incremento, D = Disminución
          
          lines.push(`${account.superciasCode}\t${formattedAmount}\t${changeType}`);
        }
      }
    });

    const content = lines.join('\n');
    
    return {
      id: `ecp_${Date.now()}`,
      type: 'ECP',
      filename: `ECP_${period}.txt`,
      content,
      checksum: this.generateChecksum(content),
      generatedAt: new Date(),
      companyId,
      period
    };
  }

  private static getActivityCode(activityType: string): string {
    switch (activityType) {
      case 'operacion': return 'O';
      case 'inversion': return 'I';
      case 'financiacion': return 'F';
      default: return 'O';
    }
  }

  private static getFlowType(variation: number, accountType: string): string {
    // Determinar si es entrada o salida de efectivo
    const isInflow = (accountType === 'activo' && variation < 0) || 
                     (accountType === 'pasivo' && variation > 0) ||
                     (accountType === 'patrimonio' && variation > 0);
    return isInflow ? 'E' : 'S'; // E = Entrada, S = Salida
  }

  private static generateChecksum(content: string): string {
    // Generar un checksum simple basado en el contenido
    let hash = 0;
    for (let i = 0; i < content.length; i++) {
      const char = content.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32-bit integer
    }
    return Math.abs(hash).toString(16).toUpperCase().padStart(8, '0');
  }

  static generateAllTXT(accounts: Account[], companyId: string, period: string): TXTFile[] {
    return [
      this.generateEEFF(accounts, companyId, period),
      this.generateERI(accounts, companyId, period),
      this.generateEFE(accounts, companyId, period),
      this.generateECP(accounts, companyId, period)
    ];
  }
}

export const generateTXTFiles = (accounts: Account[], companyId: string, period: string): TXTFile[] => {
  return TXTGenerator.generateAllTXT(accounts, companyId, period);
};