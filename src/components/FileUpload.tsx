import React, { useState, useCallback } from 'react';
import { Upload, File, AlertCircle, CheckCircle } from 'lucide-react';
import { processFile } from '../utils/fileProcessors';
import { FileUpload as FileUploadType, ProcessedData } from '../types';

interface FileUploadProps {
  onFileProcessed: (data: ProcessedData) => void;
}

const FileUpload: React.FC<FileUploadProps> = ({ onFileProcessed }) => {
  const [dragActive, setDragActive] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [fileType, setFileType] = useState<string>('');
  const [uploadHistory, setUploadHistory] = useState<FileUploadType[]>([
    {
      id: '1',
      filename: 'archivo3.xlsx',
      type: 'excel',
      size: 1024000,
      status: 'completed',
      uploadedAt: new Date('2025-08-19'),
      processedAt: new Date('2025-08-19')
    },
    {
      id: '2',
      filename: 'datos.json',
      type: 'json',
      size: 512000,
      status: 'pending',
      uploadedAt: new Date('2025-08-15')
    }
  ]);

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const handleFile = async (file: File) => {
    if (!fileType) {
      alert('Por favor selecciona el tipo de archivo');
      return;
    }

    setUploading(true);
    
    try {
      const processedData = await processFile(file, fileType);
      
      // Add to upload history
      const newUpload: FileUploadType = {
        id: Date.now().toString(),
        filename: file.name,
        type: fileType as any,
        size: file.size,
        status: 'completed',
        uploadedAt: new Date(),
        processedAt: new Date()
      };
      
      setUploadHistory(prev => [newUpload, ...prev]);
      onFileProcessed(processedData);
      
    } catch (error) {
      console.error('Error processing file:', error);
      
      const failedUpload: FileUploadType = {
        id: Date.now().toString(),
        filename: file.name,
        type: fileType as any,
        size: file.size,
        status: 'error',
        uploadedAt: new Date(),
        errorMessage: error instanceof Error ? error.message : 'Error desconocido'
      };
      
      setUploadHistory(prev => [failedUpload, ...prev]);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Subir archivo</h1>
      
      <div className="bg-white shadow rounded-lg p-6">
        <h2 className="text-lg font-medium text-gray-900 mb-4">Selecciona un archivo</h2>
        
        <div
          className={`relative border-2 border-dashed rounded-lg p-6 text-center hover:border-gray-400 transition-colors ${
            dragActive ? 'border-blue-400 bg-blue-50' : 'border-gray-300'
          }`}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
        >
          <input
            type="file"
            id="fileInput"
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            onChange={handleChange}
            accept=".csv,.xls,.xlsx,.json,.txt"
            disabled={uploading}
          />
          
          <div className="space-y-2">
            <Upload className="mx-auto h-12 w-12 text-gray-400" />
            <div className="text-sm text-gray-600">
              {uploading ? (
                <span className="text-blue-600">Procesando archivo...</span>
              ) : (
                <>
                  <span className="font-medium text-blue-600 hover:text-blue-500">
                    Haz clic para subir
                  </span>
                  {' '}o arrastra tu archivo aquí
                </>
              )}
            </div>
            <p className="text-xs text-gray-500">
              CSV, Excel, JSON, TXT hasta 10MB
            </p>
          </div>
        </div>

        <div className="mt-4 space-y-4">
          <div>
            <label htmlFor="fileType" className="block text-sm font-medium text-gray-700">
              Tipo de archivo
            </label>
            <select
              id="fileType"
              value={fileType}
              onChange={(e) => setFileType(e.target.value)}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
              disabled={uploading}
            >
              <option value="">Seleccionar tipo...</option>
              <option value="form101">Formulario 101</option>
              <option value="excel">Excel</option>
              <option value="csv">CSV</option>
              <option value="json">JSON</option>
            </select>
          </div>

          <button
            type="button"
            disabled={!fileType || uploading}
            className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {uploading ? 'Procesando...' : 'Procesar'}
          </button>
        </div>
      </div>

      {/* Upload History */}
      <div className="bg-white shadow rounded-lg p-6">
        <h2 className="text-lg font-medium text-gray-900 mb-4">Historial de importaciones</h2>
        
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Nombre
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Periodo
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Estado
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Fecha
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {uploadHistory.map((upload) => (
                <tr key={upload.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <File className="h-5 w-5 text-gray-400 mr-3" />
                      <span className="text-sm font-medium text-gray-900">
                        {upload.filename}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    2025-06
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      {upload.status === 'completed' ? (
                        <CheckCircle className="h-4 w-4 text-green-500 mr-2" />
                      ) : upload.status === 'error' ? (
                        <AlertCircle className="h-4 w-4 text-red-500 mr-2" />
                      ) : (
                        <div className="h-4 w-4 bg-yellow-500 rounded-full mr-2" />
                      )}
                      <span className={`text-sm ${
                        upload.status === 'completed' ? 'text-green-800' :
                        upload.status === 'error' ? 'text-red-800' : 'text-yellow-800'
                      }`}>
                        {upload.status === 'completed' ? 'Procesado' :
                         upload.status === 'error' ? 'Error' : 'Pendiente'}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {upload.uploadedAt.toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default FileUpload;