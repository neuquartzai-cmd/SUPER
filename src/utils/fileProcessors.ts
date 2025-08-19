import { Account, FileUpload } from '../types';

export interface ProcessedData {
  accounts: Account[];
  metadata: {
    totalRows: number;
    processedRows: number;
    errors: string[];
  };
}

export class FileProcessor {
  static async processExcel(file: File): Promise<ProcessedData> {
    // Simulación del procesamiento de Excel
    return new Promise((resolve) => {
      setTimeout(() => {
        const mockAccounts: Account[] = [
          {
            id: '1',
            code: '1.1.01.001',
            name: 'Caja',
            description: 'Efectivo en caja',
            accountType: 'activo',
            balance: 5000.00,
            previousBalance: 4500.00
          },
          {
            id: '2',
            code: '1.1.02.001',
            name: 'Bancos',
            description: 'Cuentas corrientes bancarias',
            accountType: 'activo',
            balance: 25000.00,
            previousBalance: 22000.00
          },
          {
            id: '3',
            code: '2.1.01.001',
            name: 'Proveedores',
            description: 'Cuentas por pagar proveedores',
            accountType: 'pasivo',
            balance: 15000.00,
            previousBalance: 12000.00
          }
        ];

        resolve({
          accounts: mockAccounts,
          metadata: {
            totalRows: mockAccounts.length,
            processedRows: mockAccounts.length,
            errors: []
          }
        });
      }, 2000);
    });
  }

  static async processCSV(file: File): Promise<ProcessedData> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      
      reader.onload = (e) => {
        try {
          const csv = e.target?.result as string;
          const lines = csv.split('\n');
          const headers = lines[0].split(',').map(h => h.trim());
          
          const accounts: Account[] = [];
          const errors: string[] = [];

          for (let i = 1; i < lines.length; i++) {
            if (lines[i].trim() === '') continue;
            
            const values = lines[i].split(',').map(v => v.trim());
            
            try {
              const account: Account = {
                id: `csv_${i}`,
                code: values[0] || '',
                name: values[1] || '',
                description: values[2] || '',
                accountType: this.parseAccountType(values[3]),
                balance: parseFloat(values[4]) || 0,
                previousBalance: values[5] ? parseFloat(values[5]) : undefined
              };
              
              accounts.push(account);
            } catch (error) {
              errors.push(`Error en línea ${i + 1}: ${error}`);
            }
          }

          resolve({
            accounts,
            metadata: {
              totalRows: lines.length - 1,
              processedRows: accounts.length,
              errors
            }
          });
        } catch (error) {
          reject(new Error(`Error procesando CSV: ${error}`));
        }
      };

      reader.onerror = () => reject(new Error('Error leyendo archivo'));
      reader.readAsText(file);
    });
  }

  static async processJSON(file: File): Promise<ProcessedData> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      
      reader.onload = (e) => {
        try {
          const jsonData = JSON.parse(e.target?.result as string);
          
          if (!Array.isArray(jsonData)) {
            throw new Error('El archivo JSON debe contener un array de cuentas');
          }

          const accounts: Account[] = jsonData.map((item, index) => ({
            id: item.id || `json_${index}`,
            code: item.code || '',
            name: item.name || '',
            description: item.description || '',
            accountType: this.parseAccountType(item.accountType),
            balance: parseFloat(item.balance) || 0,
            previousBalance: item.previousBalance ? parseFloat(item.previousBalance) : undefined,
            superciasCode: item.superciasCode,
            sriCode: item.sriCode,
            activityType: item.activityType
          }));

          resolve({
            accounts,
            metadata: {
              totalRows: jsonData.length,
              processedRows: accounts.length,
              errors: []
            }
          });
        } catch (error) {
          reject(new Error(`Error procesando JSON: ${error}`));
        }
      };

      reader.onerror = () => reject(new Error('Error leyendo archivo'));
      reader.readAsText(file);
    });
  }

  private static parseAccountType(type: string): Account['accountType'] {
    const normalized = type?.toLowerCase().trim();
    switch (normalized) {
      case 'activo':
      case 'asset':
        return 'activo';
      case 'pasivo':
      case 'liability':
        return 'pasivo';
      case 'patrimonio':
      case 'equity':
        return 'patrimonio';
      case 'ingreso':
      case 'income':
      case 'revenue':
        return 'ingreso';
      case 'gasto':
      case 'expense':
        return 'gasto';
      default:
        return 'activo'; // Default fallback
    }
  }
}

export const processFile = async (file: File, type: string): Promise<ProcessedData> => {
  switch (type) {
    case 'excel':
      return FileProcessor.processExcel(file);
    case 'csv':
      return FileProcessor.processCSV(file);
    case 'json':
      return FileProcessor.processJSON(file);
    default:
      throw new Error(`Tipo de archivo no soportado: ${type}`);
  }
};