import { WorkOrderDetailClient } from './client';

export function generateStaticParams() {
  return [{ id: '__placeholder__' }];
}

export default function WorkOrderDetailPage() {
  return <WorkOrderDetailClient />;
}
