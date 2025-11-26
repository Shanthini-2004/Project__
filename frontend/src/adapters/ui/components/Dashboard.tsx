import React, { useState } from 'react';
import RoutesTab from './tabs/RoutesTab';
import CompareTab from './tabs/CompareTab';
import BankingTab from './tabs/BankingTab';
import PoolingTab from './tabs/PoolingTab';

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState<'routes' | 'compare' | 'banking' | 'pooling'>('routes');

  const tabClasses = 'px-6 py-3 font-semibold cursor-pointer transition-colors';
  const activeClasses = 'border-b-2 border-blue-500 text-blue-600';
  const inactiveClasses = 'text-gray-600 hover:text-gray-800';

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <h1 className="text-3xl font-bold text-gray-900">
            ⛽ Fuel EU Maritime Compliance Dashboard
          </h1>
          <p className="text-gray-600 mt-1">Manage routes, compliance, banking, and pooling</p>
        </div>
      </header>

      {/* Tabs Navigation */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 flex space-x-8">
          <button
            onClick={() => setActiveTab('routes')}
            className={`${tabClasses} ${activeTab === 'routes' ? activeClasses : inactiveClasses}`}
          >
            Routes
          </button>
          <button
            onClick={() => setActiveTab('compare')}
            className={`${tabClasses} ${activeTab === 'compare' ? activeClasses : inactiveClasses}`}
          >
            Compare
          </button>
          <button
            onClick={() => setActiveTab('banking')}
            className={`${tabClasses} ${activeTab === 'banking' ? activeClasses : inactiveClasses}`}
          >
            Banking
          </button>
          <button
            onClick={() => setActiveTab('pooling')}
            className={`${tabClasses} ${activeTab === 'pooling' ? activeClasses : inactiveClasses}`}
          >
            Pooling
          </button>
        </div>
      </div>

      {/* Tab Content */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        {activeTab === 'routes' && <RoutesTab />}
        {activeTab === 'compare' && <CompareTab />}
        {activeTab === 'banking' && <BankingTab />}
        {activeTab === 'pooling' && <PoolingTab />}
      </main>
    </div>
  );
}
