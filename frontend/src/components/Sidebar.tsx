import React from 'react';
import { Menu } from 'antd';
import { PageKey } from '../types';

interface SidebarProps {
  activePage: PageKey;
  onSelect: (page: PageKey) => void;
}

const items = [
  { key: 'dashboard', label: 'Dashboard' },
  { key: 'products', label: 'Sản phẩm' },
  { key: 'customers', label: 'Khách hàng' },
  { key: 'inventory', label: 'Tồn kho' },
  { key: 'orders', label: 'Đơn hàng' },
];

export default function Sidebar({ activePage, onSelect }: SidebarProps) {
  return (
    <div style={{ padding: '16px 0' }}>
      <h2 style={{ padding: '0 24px', margin: '0 0 16px 0', fontSize: '18px' }}>Quản lý cửa hàng</h2>
      <Menu
        mode="inline"
        selectedKeys={[activePage]}
        onClick={({ key }) => onSelect(key as PageKey)}
        items={items}
      />
    </div>
  );
}
