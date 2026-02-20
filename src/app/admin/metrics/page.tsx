'use client';

import AdminLayout from '@/components/Admin/AdminLayout';
import MetricsDashboard from '@/components/Admin/MetricsDashboard';

export default function MetricsPage() {
  return (
    <AdminLayout>
      <MetricsDashboard />
    </AdminLayout>
  );
}
