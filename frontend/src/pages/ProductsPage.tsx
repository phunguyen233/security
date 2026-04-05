import React, { useEffect, useState } from 'react';
import { Table, Button, Form, Input, InputNumber, Modal, message, Space } from 'antd';
import { Product } from '../types';
import { createProduct, deleteProduct, fetchProducts } from '../api';

interface ProductsPageProps {
}

export default function ProductsPage({}: ProductsPageProps) {
  const [products, setProducts] = useState<Product[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [form] = Form.useForm();

  const load = async () => {
    setLoading(true);
    try {
      const data = await fetchProducts();
      setProducts(data);
    } catch (err: any) {
      message.error(err.message || 'Không tải được sản phẩm.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  useEffect(() => {
    const filtered = products.filter(product =>
      (product.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (product.description || '').toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredProducts(filtered);
  }, [products, searchTerm]);

  const handleAdd = async (values: { name: string; price: number; description?: string }) => {
    try {
      await createProduct(values);
      message.success('Thêm sản phẩm thành công!');
      setIsModalVisible(false);
      form.resetFields();
      await load();
    } catch (err: any) {
      message.error(err.message || 'Thêm sản phẩm thất bại');
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await deleteProduct(id);
      message.success('Xóa sản phẩm thành công!');
      await load();
    } catch (err: any) {
      message.error(err.message || 'Xóa sản phẩm thất bại');
    }
  };

  const columns = [
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id',
      sorter: (a: Product, b: Product) => a.id - b.id,
    },
    {
      title: 'Tên',
      dataIndex: 'name',
      key: 'name',
      sorter: (a: Product, b: Product) => a.name.localeCompare(b.name),
      filters: products.map(p => ({ text: p.name, value: p.name })),
      onFilter: (value: any, record: Product) => record.name.toLowerCase().includes((value as string).toLowerCase()),
    },
    {
      title: 'Giá',
      dataIndex: 'price',
      key: 'price',
      sorter: (a: Product, b: Product) => (a.price || 0) - (b.price || 0),
      render: (price: number | null | undefined) => `${(price ?? 0).toLocaleString()} ₫`,
    },
    {
      title: 'Mô tả',
      dataIndex: 'description',
      key: 'description',
      render: (description: string) => description || '-',
      filters: products.map(p => ({ text: p.description || 'Không có', value: p.description || '' })),
      onFilter: (value: any, record: Product) => (record.description || '').toLowerCase().includes((value as string).toLowerCase()),
    },
    {
      title: 'Hành động',
      key: 'action',
      render: (_: any, record: Product) => (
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
        <h1>Danh sách sản phẩm</h1>
        <Button type="primary" onClick={() => setIsModalVisible(true)}>
          Thêm sản phẩm
        </Button>
      </div>
      <Input.Search
        placeholder="Tìm kiếm sản phẩm theo tên hoặc mô tả..."
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        style={{ marginBottom: 16, width: 300 }}
      />
      <Table
        columns={columns}
        dataSource={filteredProducts}
        rowKey="id"
        loading={loading}
        pagination={{ pageSize: 10 }}
      />
      <Modal
        title="Thêm sản phẩm mới"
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
            label="Tên sản phẩm"
            rules={[{ required: true, message: 'Vui lòng nhập tên sản phẩm!' }]}
          >
            <Input placeholder="Nhập tên sản phẩm" />
          </Form.Item>
          <Form.Item
            name="price"
            label="Giá"
            rules={[{ required: true, message: 'Vui lòng nhập giá!' }]}
          >
            <InputNumber
              placeholder="Nhập giá"
              min={0}
              style={{ width: '100%' }}
              formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
              parser={(value) => value!.replace(/\$\s?|(,*)/g, '') as any}
            />
          </Form.Item>
          <Form.Item name="description" label="Mô tả">
            <Input.TextArea placeholder="Nhập mô tả (tùy chọn)" rows={3} />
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
