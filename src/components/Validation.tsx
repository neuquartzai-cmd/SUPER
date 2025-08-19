import React, { useState } from 'react';
import { AlertTriangle, CheckCircle, Info, XCircle } from 'lucide-react';
import { Account, ValidationResult } from '../types';
import { validateFinancialData } from '../utils/validators';

interface ValidationProps {
  accounts: Account[];
}

const Validation: React.FC<ValidationProps> = ({ accounts }) => {
  const [validationResult, setValidationResult] = useState<ValidationResult | null>(null);
  const [isValidating, setIsValidating] = useState(false);

  const handleValidation = async () => {
    setIsValidating(true);
    
    // Simulate validation delay
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    const result = validateFinancialData(accounts);
    setValidationResult(result);
    setIsValidating(false);
  };

  const getAlertIcon = (type: string) => {
    switch (type) {
      case 'error':
        return <XCircle className="h-5 w-5 text-red-500" />;
      case 'warning':
        return <AlertTriangle className="h-5 w-5 text-yellow-500" />;
      case 'info':
        return <Info className="h-5 w-5 text-blue-500" />;
      default:
        return <CheckCircle className="h-5 w-5 text-green-500" />;
    }
  };

  const getAlertClass = (type: string) => {
    switch (type) {
      case 'error':
        return 'bg-red-50 border-red-200 text-red-800';
      case 'warning':
        return 'bg-yellow-50 border-yellow-200 text-yellow-800';
      case 'info':
        return 'bg-blue-50 border-blue-200 text-blue-800';
      default:
        return 'bg-green-50 border-green-200 text-green-800';
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Validación de periodos</h1>
      
      <div className="bg-white shadow rounded-lg p-6">
        <button
          onClick={handleValidation}
          disabled={isValidating || accounts.length === 0}
          className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isValidating ? (
            <>
              <div className="animate-spin -ml-1 mr-3 h-5 w-5 text-white">
                <svg className="h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
              </div>
              Validando...
            </>
          ) : (
            'Validar periodo'
          )}
        </button>
        
        {accounts.length === 0 && (
          <p className="mt-2 text-sm text-gray-500">
            No hay cuentas para validar. Sube un archivo primero.
          </p>
        )}
      </div>

      {validationResult && (
        <div className="bg-white shadow rounded-lg p-6">
          <h2 className="text-lg font-medium text-gray-900 mb-4">Resultados de validación</h2>
          
          {/* Summary */}
          <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-4">
            <div className="bg-gray-50 p-4 rounded-lg">
              <dt className="text-sm font-medium text-gray-500">Total Cuentas</dt>
              <dd className="text-2xl font-bold text-gray-900">{validationResult.summary.totalAccounts}</dd>
            </div>
            <div className="bg-green-50 p-4 rounded-lg">
              <dt className="text-sm font-medium text-green-600">Validadas</dt>
              <dd className="text-2xl font-bold text-green-900">{validationResult.summary.validatedAccounts}</dd>
            </div>
            <div className="bg-red-50 p-4 rounded-lg">
              <dt className="text-sm font-medium text-red-600">Errores</dt>
              <dd className="text-2xl font-bold text-red-900">{validationResult.summary.errorCount}</dd>
            </div>
            <div className="bg-yellow-50 p-4 rounded-lg">
              <dt className="text-sm font-medium text-yellow-600">Advertencias</dt>
              <dd className="text-2xl font-bold text-yellow-900">{validationResult.summary.warningCount}</dd>
            </div>
          </div>

          {/* Validation Messages */}
          <div className="space-y-3">
            {validationResult.errors.map((error) => (
              <div
                key={error.id}
                className={`flex items-start p-4 rounded-md border ${getAlertClass(error.type)}`}
              >
                <div className="flex-shrink-0">
                  {getAlertIcon(error.type)}
                </div>
                <div className="ml-3">
                  <p className="text-sm font-medium">
                    {error.type === 'error' ? 'Error: ' : 
                     error.type === 'warning' ? 'Advertencia: ' : 'Info: '}
                    {error.message}
                  </p>
                  {error.accountCode && (
                    <p className="text-xs mt-1 opacity-75">
                      Cuenta: {error.accountCode}
                    </p>
                  )}
                </div>
              </div>
            ))}

            {validationResult.warnings.map((warning) => (
              <div
                key={warning.id}
                className={`flex items-start p-4 rounded-md border ${getAlertClass(warning.type)}`}
              >
                <div className="flex-shrink-0">
                  {getAlertIcon(warning.type)}
                </div>
                <div className="ml-3">
                  <p className="text-sm font-medium">
                    Advertencia: {warning.message}
                  </p>
                  {warning.accountCode && (
                    <p className="text-xs mt-1 opacity-75">
                      Cuenta: {warning.accountCode}
                    </p>
                  )}
                </div>
              </div>
            ))}

            {validationResult.isValid && validationResult.errors.length === 0 && validationResult.warnings.length === 0 && (
              <div className="flex items-start p-4 rounded-md border bg-green-50 border-green-200 text-green-800">
                <div className="flex-shrink-0">
                  <CheckCircle className="h-5 w-5 text-green-500" />
                </div>
                <div className="ml-3">
                  <p className="text-sm font-medium">
                    ¡Validación exitosa! Todos los datos están correctos.
                  </p>
                </div>
              </div>
            )}

            {/* Progress Info */}
            <div className="flex items-start p-4 rounded-md border bg-blue-50 border-blue-200 text-blue-800">
              <div className="flex-shrink-0">
                <Info className="h-5 w-5 text-blue-500" />
              </div>
              <div className="ml-3">
                <p className="text-sm font-medium">
                  Info: {Math.round((validationResult.summary.validatedAccounts / validationResult.summary.totalAccounts) * 100)}% de las cuentas se validaron correctamente.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Validation;