import React, { useEffect, useState } from 'react';
import { Table, Button, Form, Select, InputNumber, Modal, message, Space, Input } from 'antd';
import { Inventory, Product } from '../types';
import { addInventory, fetchInventory, fetchProducts } from '../api';

interface InventoryPageProps {
}

export default function InventoryPage({}: InventoryPageProps) {
  const [inventory, setInventory] = useState<Inventory[]>([]);
  const [filteredInventory, setFilteredInventory] = useState<Inventory[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [form] = Form.useForm();

  const load = async () => {
    setLoading(true);
    try {
      const [invData, prodData] = await Promise.all([fetchInventory(), fetchProducts()]);
      setInventory(invData);
      setProducts(prodData);
    } catch (err: any) {
      message.error(err.message || 'Không tải được tồn kho.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  useEffect(() => {
    const filtered = inventory.filter(inv => {
      const product = products.find(p => p.id === inv.product_id);
      return product && (product.name || '').toLowerCase().includes(searchTerm.toLowerCase());
    });
    setFilteredInventory(filtered);
  }, [inventory, products, searchTerm]);

  const handleAdd = async (values: { productId: number; quantity: number }) => {
    try {
      await addInventory(values.productId, values.quantity);
      message.success('Nhập kho thành công!');
      setIsModalVisible(false);
      form.resetFields();
      await load();
    } catch (err: any) {
      message.error(err.message || 'Nhập kho thất bại');
    }
  };

  const columns = [
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id',
      sorter: (a: Inventory, b: Inventory) => a.id - b.id,
    },
    {
      title: 'Sản phẩm',
      dataIndex: 'product_id',
      key: 'product_id',
      render: (productId: number) => {
        const product = products.find(p => p.id === productId);
        return product ? product.name : `ID: ${productId}`;
      },
      filters: products.map(p => ({ text: p.name, value: p.id })),
      onFilter: (value: any, record: Inventory) => record.product_id === (value as number),
    },
    {
      title: 'Số lượng',
      dataIndex: 'quantity',
      key: 'quantity',
      sorter: (a: Inventory, b: Inventory) => a.quantity - b.quantity,
    },
  ];

  const productOptions = products.map(p => ({
    label: `${p.name} (ID: ${p.id})`,
    value: p.id,
  }));

  return (
    <div>
      <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1>Quản lý tồn kho</h1>
        <Button type="primary" onClick={() => setIsModalVisible(true)}>
          Nhập kho
        </Button>
      </div>
      <Input.Search
        placeholder="Tìm kiếm tồn kho theo tên sản phẩm..."
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        style={{ marginBottom: 16, width: 300 }}
      />
      <Table
        columns={columns}
        dataSource={filteredInventory}
        rowKey="id"
        loading={loading}
        pagination={{ pageSize: 10 }}
      />
      <Modal
        title="Nhập kho"
        open={isModalVisible}
        onCancel={() => {
          setIsModalVisible(false);
          form.resetFields();
        }}
        footer={null}
      >
        <Form form={form} layout="vertical">
          <Form.Item
            name="productId"
            label="Sản phẩm"
            rules={[{ required: true, message: 'Vui lòng chọn sản phẩm!' }]}
          >
            <Select placeholder="Chọn sản phẩm" options={productOptions} />
          </Form.Item>
          <Form.Item
            name="quantity"
            label="Số lượng"
            rules={[{ required: true, message: 'Vui lòng nhập số lượng!' }]}
          >
            <InputNumber
              placeholder="Nhập số lượng"
              min={1}
              style={{ width: '100%' }}
            />
          </Form.Item>
          <Form.Item>
            <Space>
              <Button
                type="primary"
                onClick={() => form.validateFields().then(handleAdd)}
              >
                Nhập kho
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
