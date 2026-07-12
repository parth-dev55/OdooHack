import React, { useState } from 'react';
import { VehicleDocument, Vehicle } from '../types';
import { FileText, Upload, Trash2, Search, Filter, Eye, AlertCircle, Plus, X } from 'lucide-react';
import { format } from 'date-fns';

interface DocumentsViewProps {
  documents: VehicleDocument[];
  vehicles: Vehicle[];
  onAdd: (d: VehicleDocument) => void;
  onUpdate: (d: VehicleDocument) => void;
  onDelete: (id: string) => void;
}

export default function DocumentsView({ documents, vehicles, onAdd, onUpdate, onDelete }: DocumentsViewProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [vehicleFilter, setVehicleFilter] = useState('All');
  const [showForm, setShowForm] = useState(false);
  
  // Form State
  const [newDoc, setNewDoc] = useState<Partial<VehicleDocument>>({
    documentType: 'Registration',
    status: 'Valid',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDoc.vehicleId || !newDoc.documentName || !newDoc.expiryDate) return;
    
    const doc: VehicleDocument = {
      id: `DOC-${Math.floor(Math.random() * 10000)}`,
      vehicleId: newDoc.vehicleId,
      documentType: newDoc.documentType as any,
      documentName: newDoc.documentName,
      fileUrl: '#',
      expiryDate: newDoc.expiryDate,
      uploadedBy: 'Current User',
      createdAt: new Date().toISOString(),
      status: newDoc.status as any,
    };
    
    onAdd(doc);
    setShowForm(false);
    setNewDoc({ documentType: 'Registration', status: 'Valid' });
  };

  const filteredDocs = documents.filter(d => {
    const matchesSearch = d.documentName.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          d.vehicleId.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'All' || d.status === statusFilter;
    const matchesVehicle = vehicleFilter === 'All' || d.vehicleId === vehicleFilter;
    return matchesSearch && matchesStatus && matchesVehicle;
  });

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'Valid': return 'bg-emerald-50 text-emerald-600 border-emerald-200';
      case 'Expiring Soon': return 'bg-amber-50 text-amber-600 border-amber-200';
      case 'Expired': return 'bg-red-50 text-red-600 border-red-200';
      default: return 'bg-slate-50 text-slate-600 border-slate-200';
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold font-display text-slate-900 tracking-tight">Vehicle Documents</h2>
          <p className="text-sm text-slate-500 mt-1">Manage registration, insurance, and permits</p>
        </div>
        <button 
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-semibold transition-all shadow-sm cursor-pointer"
        >
          {showForm ? <X className="w-4 h-4" /> : <Upload className="w-4 h-4" />}
          {showForm ? 'Cancel' : 'Upload Document'}
        </button>
      </div>

      {showForm && (
        <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-sm animate-fade-in">
          <form onSubmit={handleSubmit} className="space-y-4">
            <h3 className="font-bold text-slate-900 mb-4">Upload New Document</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">Vehicle</label>
                <select 
                  className="w-full p-2.5 rounded-lg text-sm"
                  value={newDoc.vehicleId || ''}
                  onChange={e => setNewDoc({...newDoc, vehicleId: e.target.value})}
                  required
                >
                  <option value="">Select Vehicle...</option>
                  {vehicles.map(v => (
                    <option key={v.registrationNumber} value={v.registrationNumber}>
                      {v.registrationNumber} - {v.name}
                    </option>
                  ))}
                </select>
              </div>
              
              <div>
                <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">Document Type</label>
                <select 
                  className="w-full p-2.5 rounded-lg text-sm"
                  value={newDoc.documentType}
                  onChange={e => setNewDoc({...newDoc, documentType: e.target.value as any})}
                >
                  <option value="Registration">Registration</option>
                  <option value="Insurance">Insurance</option>
                  <option value="Pollution">Pollution</option>
                  <option value="Fitness">Fitness</option>
                  <option value="Road Tax">Road Tax</option>
                  <option value="Permit">Permit</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">Document Name</label>
                <input 
                  type="text" 
                  className="w-full p-2.5 rounded-lg text-sm"
                  placeholder="e.g. TX_Insurance_2026.pdf"
                  value={newDoc.documentName || ''}
                  onChange={e => setNewDoc({...newDoc, documentName: e.target.value})}
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">Expiry Date</label>
                <input 
                  type="date" 
                  className="w-full p-2.5 rounded-lg text-sm"
                  value={newDoc.expiryDate || ''}
                  onChange={e => setNewDoc({...newDoc, expiryDate: e.target.value})}
                  required
                />
              </div>
              
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">Status</label>
                <select 
                  className="w-full p-2.5 rounded-lg text-sm"
                  value={newDoc.status}
                  onChange={e => setNewDoc({...newDoc, status: e.target.value as any})}
                >
                  <option value="Valid">Valid</option>
                  <option value="Expiring Soon">Expiring Soon</option>
                  <option value="Expired">Expired</option>
                </select>
              </div>
            </div>
            <div className="flex justify-end pt-4">
              <button type="submit" className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-sm font-semibold transition-colors shadow-sm cursor-pointer">
                Save Document
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Filters Toolbar */}
      <div className="flex flex-col md:flex-row gap-4 bg-white p-4 rounded-xl border border-slate-100 shadow-sm">
        <div className="flex-1 relative">
          <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
          <input 
            type="text"
            placeholder="Search documents by name or vehicle..."
            className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="flex gap-2">
          <select 
            className="px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none cursor-pointer"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="All">All Statuses</option>
            <option value="Valid">Valid</option>
            <option value="Expiring Soon">Expiring Soon</option>
            <option value="Expired">Expired</option>
          </select>
          <select 
            className="px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none cursor-pointer"
            value={vehicleFilter}
            onChange={(e) => setVehicleFilter(e.target.value)}
          >
            <option value="All">All Vehicles</option>
            {vehicles.map(v => (
              <option key={v.registrationNumber} value={v.registrationNumber}>{v.registrationNumber}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Documents List */}
      <div className="bg-white border border-slate-100 rounded-xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="bg-slate-50/50 border-b border-slate-100 text-xs uppercase tracking-wider text-slate-500 font-semibold">
              <tr>
                <th className="px-6 py-4">Document</th>
                <th className="px-6 py-4">Vehicle</th>
                <th className="px-6 py-4">Type</th>
                <th className="px-6 py-4">Expiry Date</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredDocs.map((doc) => (
                <tr key={doc.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-600">
                        <FileText className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="font-bold text-slate-900">{doc.documentName}</div>
                        <div className="text-xs text-slate-500">Uploaded {format(new Date(doc.createdAt), 'MMM dd, yyyy')}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 font-mono text-slate-600">{doc.vehicleId}</td>
                  <td className="px-6 py-4 text-slate-600">{doc.documentType}</td>
                  <td className="px-6 py-4 text-slate-600">
                    <span className={new Date(doc.expiryDate) < new Date() ? 'text-red-600 font-semibold' : ''}>
                      {format(new Date(doc.expiryDate), 'MMM dd, yyyy')}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-bold border ${getStatusColor(doc.status)}`}>
                      {doc.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-2">
                      <button className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors">
                        <Eye className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => onDelete(doc.id)}
                        className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredDocs.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-slate-500">
                    <AlertCircle className="w-8 h-8 mx-auto mb-3 text-slate-300" />
                    <p>No documents found matching your criteria.</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
