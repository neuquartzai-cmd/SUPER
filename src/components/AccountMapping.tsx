import React, { useState } from 'react';
import { Search, Save } from 'lucide-react';
import { Account } from '../types';

interface AccountMappingProps {
  accounts: Account[];
  onAccountsUpdate: (accounts: Account[]) => void;
}

const AccountMapping: React.FC<AccountMappingProps> = ({ accounts, onAccountsUpdate }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [mappedAccounts, setMappedAccounts] = useState<Account[]>(accounts);

  const superciasOptions = [
    { value: '101', label: '101 Activos Corrientes' },
    { value: '102', label: '102 Activos No Corrientes' },
    { value: '201', label: '201 Pasivos Corrientes' },
    { value: '202', label: '202 Pasivos No Corrientes' },
    { value: '301', label: '301 Patrimonio' },
    { value: '401', label: '401 Ingresos' },
    { value: '501', label: '501 Gastos' },
  ];

  const sriOptions = [
    { value: '1.1.1', label: '1.1.1 Efectivo y Equivalentes' },
    { value: '1.1.2', label: '1.1.2 Cuentas por Cobrar' },
    { value: '2.1.1', label: '2.1.1 Cuentas por Pagar' },
    { value: '3.1.1', label: '3.1.1 Capital Social' },
    { value: '4.1.1', label: '4.1.1 Ingresos Operacionales' },
    { value: '5.1.1', label: '5.1.1 Gastos Operacionales' },
  ];

  const filteredAccounts = mappedAccounts.filter(account =>
    account.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
    account.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleMappingChange = (accountId: string, field: 'superciasCode' | 'sriCode', value: string) => {
    const updatedAccounts = mappedAccounts.map(account =>
      account.id === accountId ? { ...account, [field]: value } : account
    );
    setMappedAccounts(updatedAccounts);
  };

  const handleSave = (accountId: string) => {
    onAccountsUpdate(mappedAccounts);
    // Show success message or handle save logic
    console.log('Mapping saved for account:', accountId);
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Mapeo de cuentas</h1>
      
      <div className="bg-white shadow rounded-lg p-6">
        {/* Search */}
        <div className="mb-6">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="text"
              placeholder="Buscar cuenta..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
            />
          </div>
        </div>

        {/* Mapping Table */}
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Cuenta
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Descripción
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Código SuperCías
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Código SRI
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Acción
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredAccounts.map((account) => (
                <tr key={account.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {account.code}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500">
                    {account.name}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <select
                      value={account.superciasCode || ''}
                      onChange={(e) => handleMappingChange(account.id, 'superciasCode', e.target.value)}
                      className="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
                    >
                      <option value="">-- Seleccionar --</option>
                      {superciasOptions.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <select
                      value={account.sriCode || ''}
                      onChange={(e) => handleMappingChange(account.id, 'sriCode', e.target.value)}
                      className="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
                    >
                      <option value="">-- Seleccionar --</option>
                      {sriOptions.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <button
                      onClick={() => handleSave(account.id)}
                      className="inline-flex items-center px-3 py-1 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                    >
                      <Save className="h-4 w-4 mr-1" />
                      Guardar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredAccounts.length === 0 && (
          <div className="text-center py-8">
            <p className="text-gray-500">No se encontraron cuentas que coincidan con la búsqueda.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default AccountMapping;