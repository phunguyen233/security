import React, { useState } from 'react';
import { Layout, Button, Form, Input, message } from 'antd';
import './App.css';
import Sidebar from './components/Sidebar';
import DashboardPage from './pages/DashboardPage';
import ProductsPage from './pages/ProductsPage';
import CustomersPage from './pages/CustomersPage';
import InventoryPage from './pages/InventoryPage';
import OrdersPage from './pages/OrdersPage';
import { PageKey } from './types';
import { login, vulnLogin } from './api';

const { Header, Sider, Content } = Layout;
const initialPage: PageKey = 'dashboard';

function App() {
  const [token, setToken] = useState<string | null>(localStorage.getItem('token'));
  const [activePage, setActivePage] = useState<PageKey>(initialPage);
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('admin');
  const [error, setError] = useState('');

  const handleSecureLogin = async (values: { username: string; password: string }) => {
  setError('');
  try {
    const result = await login(values.username.trim(), values.password.trim());
    setToken(result.token);
    localStorage.setItem('token', result.token);
    message.success('🛡️ Đăng nhập an toàn thành công!');
  } catch (err: any) {
    setError(err.message || 'Đăng nhập thất bại');
    message.error(err.message || 'Đăng nhập thất bại');
  }
};

const handleVulnLogin = async (values: { username: string; password: string }) => {
  setError('');
  try {
    const result = await vulnLogin(values.username, values.password);

    // 💀 fake token để vào hệ thống
    setToken(result.token);
    localStorage.setItem('token', result.token);

    message.success('💀 ĐÃ HACK THÀNH CÔNG!');
    console.log("Dữ liệu bị lộ:", result.data);

  } catch (err: any) {
    setError(err.message || 'Hack thất bại');
    message.error(err.message || 'Hack thất bại');
  }
};

  const handleLogout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setActivePage(initialPage);
    message.info('Đã đăng xuất');
  };

  if (!token) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', background: '#f0f2f5' }}>
        <div style={{ width: 300, padding: 24, background: 'white', borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
          <h2 style={{ textAlign: 'center', marginBottom: 24 }}>Đăng nhập quản lý</h2>
          {error && <p style={{ color: 'red', textAlign: 'center' }}>{error}</p>}
          <Form layout="vertical">
            <Form.Item name="username" label="Username" rules={[{ required: true, message: 'Vui lòng nhập username!' }]}>
              <Input placeholder="Username"
                     value={username}
                     onChange={(e) => setUsername(e.target.value)}
               />
            </Form.Item>
            <Form.Item name="password" label="Password" rules={[{ required: true, message: 'Vui lòng nhập password!' }]}>
              <Input.Password placeholder="Password"
                              value={password}
                              onChange={(e) => setPassword(e.target.value)}
              />
            </Form.Item>
            <Form.Item>
              <Button type="primary" block onClick={() => {
                const values = { username, password };
                handleSecureLogin(values);
              }}>
                🛡️ Đăng nhập an toàn
              </Button>
            </Form.Item>

            <Form.Item>
              <Button danger block onClick={() => {
                const values = { username, password };
                handleVulnLogin(values);
              }}>
                💀 Demo SQL Injection
              </Button>
            </Form.Item>
          </Form>
          <small style={{ display: 'block', textAlign: 'center', color: '#666' }}>Login với tài khoản trong bảng users (manager/admin)</small>
        </div>
      </div>
    );
  }

  let content = null;
  switch (activePage) {
    case 'dashboard':
      content = <DashboardPage />;
      break;
    case 'products':
      content = <ProductsPage />;
      break;
    case 'customers':
      content = <CustomersPage />;
      break;
    case 'inventory':
      content = <InventoryPage />;
      break;
    case 'orders':
      content = <OrdersPage />;
      break;
    default:
      content = <DashboardPage />;
  }

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider width={200} style={{ background: '#fff' }}>
        <Sidebar activePage={activePage} onSelect={setActivePage} />
      </Sider>
      <Layout>
        <Header style={{ background: '#fff', padding: '0 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ margin: 0 }}>{activePage.toUpperCase()}</h2>
          <Button onClick={handleLogout}>Đăng xuất</Button>
        </Header>
        <Content style={{ margin: '24px 16px', padding: 24, background: '#fff', minHeight: 280 }}>
          {content}
        </Content>
      </Layout>
    </Layout>
  );
}

export default App;
