import { useState } from 'react';
import { Layout } from './components/Layout';
import { Dashboard } from './components/Dashboard';
import { InventoryLog } from './components/InventoryLog';
import { Analytics } from './components/Analytics';
import { ShoppingList } from './components/ShoppingList';

export default function App() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'logs' | 'analytics' | 'shopping'>('dashboard');

  return (
    <Layout activeTab={activeTab} setActiveTab={setActiveTab}>
      {activeTab === 'dashboard' && <Dashboard />}
      {activeTab === 'logs' && <InventoryLog />}
      {activeTab === 'analytics' && <Analytics />}
      {activeTab === 'shopping' && <ShoppingList />}
    </Layout>
  );
}
