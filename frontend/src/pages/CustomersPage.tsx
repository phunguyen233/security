import React, { useEffect, useState } from 'react';
import { Table, Button, Form, Input, Modal, message, Space } from 'antd';
import { Customer } from '../types';
import { createCustomer, deleteCustomer, fetchCustomers } from '../api';

interface CustomersPageProps {
}

export default function CustomersPage({}: CustomersPageProps) {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [filteredCustomers, setFilteredCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [form] = Form.useForm();

  const load = async () => {
    setLoading(true);
    try {
      const data = await fetchCustomers();
      setCustomers(data);
    } catch (err: any) {
      message.error(err.message || 'Không tải được khách hàng.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  useEffect(() => {
    const filtered = customers.filter(customer =>
      (customer.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (customer.email || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (customer.phone || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (customer.address || '').toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredCustomers(filtered);
  }, [customers, searchTerm]);

  const handleAdd = async (values: { name: string; email?: string; phone?: string }) => {
    try {
      await createCustomer(values);
      message.success('Thêm khách hàng thành công!');
      setIsModalVisible(false);
      form.resetFields();
      await load();
    } catch (err: any) {
      message.error(err.message || 'Thêm khách hàng thất bại');
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await deleteCustomer(id);
      message.success('Xóa khách hàng thành công!');
      await load();
    } catch (err: any) {
      message.error(err.message || 'Xóa khách hàng thất bại');
    }
  };

  const columns = [
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id',
      sorter: (a: Customer, b: Customer) => a.id - b.id,
    },
    {
      title: 'Tên',
      dataIndex: 'name',
      key: 'name',
      sorter: (a: Customer, b: Customer) => a.name.localeCompare(b.name),
      filters: customers.map(c => ({ text: c.name, value: c.name })),
      onFilter: (value: any, record: Customer) => record.name.toLowerCase().includes((value as string).toLowerCase()),
    },
    {
      title: 'Email',
      dataIndex: 'email',
      key: 'email',
      render: (email: string) => email || '-',
      filters: customers.map(c => ({ text: c.email || 'Không có', value: c.email || '' })),
      onFilter: (value: any, record: Customer) => (record.email || '').toLowerCase().includes((value as string).toLowerCase()),
    },
    {
      title: 'Điện thoại',
      dataIndex: 'phone',
      key: 'phone',
      render: (phone: string) => phone || '-',
      filters: customers.map(c => ({ text: c.phone || 'Không có', value: c.phone || '' })),
      onFilter: (value: any, record: Customer) => (record.phone || '').toLowerCase().includes((value as string).toLowerCase()),
    },
    {
      title: 'Địa chỉ',
      dataIndex: 'address',
      key: 'address',
      render: (address: string) => address || '-',
    },
    {
      title: 'Hành động',
      key: 'action',
      render: (_: any, record: Customer) => (
        <Space size="middle">
          <Button type="link" danger onClick={() => handleDelete(record.id)}>
            Xóa
          </Button>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1>Danh sách khách hàng</h1>
        <Button type="primary" onClick={() => setIsModalVisible(true)}>
          Thêm khách hàng
        </Button>
      </div>
      <Input.Search
        placeholder="Tìm kiếm khách hàng theo tên, email hoặc điện thoại..."
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        style={{ marginBottom: 16, width: 300 }}
      />
      <Table
        columns={columns}
        dataSource={filteredCustomers}
        rowKey="id"
        loading={loading}
        pagination={{ pageSize: 10 }}
      />
      <Modal
        title="Thêm khách hàng mới"
        open={isModalVisible}
        onCancel={() => {
          setIsModalVisible(false);
          form.resetFields();
        }}
        footer={null}
      >
        <Form form={form} layout="vertical" onFinish={handleAdd}>
          <Form.Item
            name="name"
            label="Tên khách hàng"
            rules={[{ required: true, message: 'Vui lòng nhập tên khách hàng!' }]}
          >
            <Input placeholder="Nhập tên khách hàng" />
          </Form.Item>
          <Form.Item
            name="email"
            label="Email"
            rules={[{ type: 'email', message: 'Email không hợp lệ!' }]}
          >
            <Input placeholder="Nhập email (tùy chọn)" />
          </Form.Item>
          <Form.Item name="phone" label="Số điện thoại">
            <Input placeholder="Nhập số điện thoại (tùy chọn)" />
          </Form.Item>
          <Form.Item name="address" label="Địa chỉ">
            <Input.TextArea placeholder="Nhập địa chỉ" rows={3} />
          </Form.Item>
          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit">
                Thêm
              </Button>
              <Button onClick={() => {
                setIsModalVisible(false);
                form.resetFields();
              }}>
                Hủy
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
