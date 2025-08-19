import React, { useState } from 'react';
import { Download, FileText } from 'lucide-react';
import { Account, TXTFile } from '../types';
import { generateTXTFiles } from '../utils/txtGenerator';

interface TXTGeneratorProps {
  accounts: Account[];
}

const TXTGenerator: React.FC<TXTGeneratorProps> = ({ accounts }) => {
  const [selectedPeriod, setSelectedPeriod] = useState('');
  const [generatedFiles, setGeneratedFiles] = useState<TXTFile[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);

  const periods = ['2025-06', '2025-05', '2025-04', '2025-03'];

  const handleGenerate = async () => {
    if (!selectedPeriod) {
      alert('Por favor selecciona un periodo');
      return;
    }

    if (accounts.length === 0) {
      alert('No hay cuentas para generar archivos TXT');
      return;
    }

    setIsGenerating(true);
    
    // Simulate generation delay
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    try {
      const files = generateTXTFiles(accounts, 'company_1', selectedPeriod);
      setGeneratedFiles(files);
    } catch (error) {
      console.error('Error generating TXT files:', error);
      alert('Error al generar archivos TXT');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownload = (file: TXTFile) => {
    const blob = new Blob([file.content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = file.filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const getFileTypeDescription = (type: string) => {
    switch (type) {
      case 'EEFF':
        return 'Estado de Situación Financiera';
      case 'ERI':
        return 'Estado de Resultados Integral';
      case 'EFE':
        return 'Estado de Flujos de Efectivo';
      case 'ECP':
        return 'Estado de Cambios en el Patrimonio';
      default:
        return type;
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Generar TXT</h1>
      
      <div className="bg-white shadow rounded-lg p-6">
        <h2 className="text-lg font-medium text-gray-900 mb-4">Selecciona periodo</h2>
        
        <div className="space-y-4">
          <div>
            <select
              value={selectedPeriod}
              onChange={(e) => setSelectedPeriod(e.target.value)}
              className="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
              disabled={isGenerating}
            >
              <option value="">Seleccione periodo...</option>
              {periods.map((period) => (
                <option key={period} value={period}>
                  {period}
                </option>
              ))}
            </select>
          </div>

          <button
            onClick={handleGenerate}
            disabled={!selectedPeriod || accounts.length === 0 || isGenerating}
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isGenerating ? (
              <>
                <div className="animate-spin -ml-1 mr-3 h-5 w-5 text-white">
                  <svg className="h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                </div>
                Generando...
              </>
            ) : (
              <>
                <FileText className="h-4 w-4 mr-2" />
                Generar archivos TXT
              </>
            )}
          </button>

          {accounts.length === 0 && (
            <p className="text-sm text-gray-500">
              No hay cuentas disponibles. Sube y procesa un archivo primero.
            </p>
          )}
        </div>
      </div>

      {generatedFiles.length > 0 && (
        <div className="bg-white shadow rounded-lg p-6">
          <h2 className="text-lg font-medium text-gray-900 mb-4">Archivos generados</h2>
          
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Tipo
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Descripción
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Fecha
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Checksum
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Acción
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {generatedFiles.map((file) => (
                  <tr key={file.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {file.type}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {getFileTypeDescription(file.type)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {file.generatedAt.toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-mono text-gray-500">
                      {file.checksum}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <button
                        onClick={() => handleDownload(file)}
                        className="inline-flex items-center px-3 py-1 border border-transparent text-sm font-medium rounded-md text-blue-600 bg-blue-100 hover:bg-blue-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                      >
                        <Download className="h-4 w-4 mr-1" />
                        Descargar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default TXTGenerator;