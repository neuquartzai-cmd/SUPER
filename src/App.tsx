import React, { useState } from 'react';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import FileUpload from './components/FileUpload';
import AccountMapping from './components/AccountMapping';
import Validation from './components/Validation';
import TXTGenerator from './components/TXTGenerator';
import { Account, DashboardStats, ProcessedData } from './types';

function App() {
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [accounts, setAccounts] = useState<Account[]>([]);
  
  // Mock dashboard stats
  const [dashboardStats] = useState<DashboardStats>({
    totalFiles: 3,
    totalErrors: 5,
    mappingProgress: 80,
    totalPeriods: 2,
    recentUploads: [
      {
        id: '1',
        filename: 'archivo1.csv',
        type: 'csv',
        size: 1024000,
        status: 'pending',
        uploadedAt: new Date('2025-08-19')
      },
      {
        id: '2',
        filename: 'archivo2.xlsx',
        type: 'excel',
        size: 2048000,
        status: 'completed',
        uploadedAt: new Date('2025-08-18'),
        processedAt: new Date('2025-08-18')
      },
      {
        id: '3',
        filename: 'archivo3.json',
        type: 'json',
        size: 512000,
        status: 'error',
        uploadedAt: new Date('2025-08-17'),
        errorMessage: 'Formato de archivo inválido'
      }
    ]
  });

  const handleFileProcessed = (data: ProcessedData) => {
    setAccounts(data.accounts);
    setCurrentPage('mapping'); // Navigate to mapping after successful upload
  };

  const handleAccountsUpdate = (updatedAccounts: Account[]) => {
    setAccounts(updatedAccounts);
  };

  // Simple routing based on hash
  React.useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.slice(1) || 'dashboard';
      setCurrentPage(hash);
    };

    window.addEventListener('hashchange', handleHashChange);
    handleHashChange(); // Set initial page

    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const renderCurrentPage = () => {
    switch (currentPage) {
      case 'upload':
        return <FileUpload onFileProcessed={handleFileProcessed} />;
      case 'mapping':
        return <AccountMapping accounts={accounts} onAccountsUpdate={handleAccountsUpdate} />;
      case 'validation':
        return <Validation accounts={accounts} />;
      case 'generate':
        return <TXTGenerator accounts={accounts} />;
      case 'history':
        return (
          <div className="space-y-6">
            <h1 className="text-2xl font-bold text-gray-900">Historial de archivos</h1>
            <div className="bg-white shadow rounded-lg p-6">
              <p className="text-gray-500">Funcionalidad de historial en desarrollo...</p>
            </div>
          </div>
        );
      default:
        return <Dashboard stats={dashboardStats} />;
    }
  };

  return (
    <Layout currentPage={currentPage}>
      {renderCurrentPage()}
    </Layout>
  );
}

export default App;