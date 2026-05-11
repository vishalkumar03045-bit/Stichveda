export interface Order {
  id: string;
  customerName: string;
  customerPhone?: string;
  bust: number;
  waist: number;
  hip?: number;
  shoulder?: number;
  armHole?: number;
  sleeveLength?: number;
  sleeveOpening?: number;
  frontNeck?: number;
  backNeck?: number;
  fullLength?: number;
  status: 'Cutting' | 'Stitching' | 'Finished';
  dueDate: string;
  createdAt: Date;
  userId: string;
}

export interface InventoryItem {
  id: string;
  name: string;
  quantity: number;
  unit: 'meters' | 'yards' | 'pieces' | 'rolls';
  category: 'Fabric' | 'Accessory' | 'Thread' | 'Other';
  userId: string;
  createdAt: Date;
}

export type OperationType = 'create' | 'update' | 'delete' | 'list' | 'get' | 'write';

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
  }
}
