import React, { useEffect, useState } from 'react';
import { Table, Button, Form, Select, InputNumber, Modal, message, Space, Tag, Input } from 'antd';
import { Customer, Order, OrderItem, Product } from '../types';
import { createOrder, deleteOrder, fetchCustomers, fetchOrders, fetchProducts, fetchOrderDetails, updateOrderStatus } from '../api';

interface OrdersPageProps {
}

export default function OrdersPage({}: OrdersPageProps) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [filteredOrders, setFilteredOrders] = useState<Order[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [detailVisible, setDetailVisible] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [orderItems, setOrderItems] = useState<OrderItem[]>([]);
  const [detailLoading, setDetailLoading] = useState(false);
  const [statusUpdating, setStatusUpdating] = useState(false);
  const [form] = Form.useForm();

  const load = async () => {
    setLoading(true);
    try {
      const [ordersData, customersData, productsData] = await Promise.all([
        fetchOrders(),
        fetchCustomers(),
        fetchProducts()
      ]);
      setOrders(ordersData);
      setCustomers(customersData);
      setProducts(productsData);
    } catch (err: any) {
      message.error(err.message || 'Không tải được đơn hàng.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  useEffect(() => {
    const filtered = orders.filter(order => {
      const customer = customers.find(c => c.id === order.customer_id);
      return (customer && (customer.name || '').toLowerCase().includes(searchTerm.toLowerCase())) ||
             order.id.toString().includes(searchTerm);
    });
    setFilteredOrders(filtered);
  }, [orders, customers, searchTerm]);

  const handleAdd = async (values: { customerId: number; items: { productId: number; quantity: number }[] }) => {
    try {
      const items = values.items.map(item => ({ product_id: item.productId, quantity: item.quantity }));
      await createOrder(values.customerId, items);
      message.success('Tạo đơn hàng thành công!');
      setIsModalVisible(false);
      form.resetFields();
      await load();
    } catch (err: any) {
      message.error(err.message || 'Tạo đơn hàng thất bại');
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await deleteOrder(id);
      message.success('Xóa đơn hàng thành công!');
      await load();
    } catch (err: any) {
      message.error(err.message || 'Xóa đơn hàng thất bại');
    }
  };

  const openDetail = async (order: Order) => {
    setDetailLoading(true);
    setSelectedOrder(order);
    setDetailVisible(true);
    try {
      const result = await fetchOrderDetails(order.id);
      setOrderItems(result.items || []);
    } catch (err: any) {
      message.error(err.message || 'Không tải được chi tiết đơn hàng.');
    } finally {
      setDetailLoading(false);
    }
  };

  const closeDetail = () => {
    setDetailVisible(false);
    setSelectedOrder(null);
    setOrderItems([]);
  };

  const handleStatusUpdate = async (status: string) => {
    if (!selectedOrder) return;
    setStatusUpdating(true);
    try {
      await updateOrderStatus(selectedOrder.id, status);
      message.success('Cập nhật trạng thái thành công!');
      await load();
      if (selectedOrder) {
        setSelectedOrder({ ...selectedOrder, status });
      }
    } catch (err: any) {
      message.error(err.message || 'Cập nhật trạng thái thất bại');
    } finally {
      setStatusUpdating(false);
    }
  };

  const columns = [
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id',
      sorter: (a: Order, b: Order) => a.id - b.id,
    },
    {
      title: 'Khách hàng',
      dataIndex: 'customer_id',
      key: 'customer_id',
      render: (customerId: number) => {
        const customer = customers.find(c => c.id === customerId);
        return customer ? customer.name : `ID: ${customerId}`;
      },
      filters: customers.map(c => ({ text: c.name, value: c.id })),
      onFilter: (value: any, record: Order) => record.customer_id === (value as number),
    },
    {
      title: 'Tổng tiền',
      dataIndex: 'total_amount',
      key: 'total_amount',
      sorter: (a: Order, b: Order) => a.total_amount - b.total_amount,
      render: (amount: number) => `${amount.toLocaleString()} ₫`,
    },
    {
      title: 'Trạng thái',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => (
        <Tag color={status === 'completed' ? 'green' : 'orange'}>
          {status}
        </Tag>
      ),
      filters: [
        { text: 'Completed', value: 'completed' },
        { text: 'Pending', value: 'pending' },
      ],
      onFilter: (value: any, record: Order) => record.status === (value as string),
    },
    {
      title: 'Ngày tạo',
      dataIndex: 'created_at',
      key: 'created_at',
      sorter: (a: Order, b: Order) => new Date(a.created_at || '').getTime() - new Date(b.created_at || '').getTime(),
      render: (date: string) => date ? new Date(date).toLocaleDateString('vi-VN') : '-',
    },
    {
      title: 'Hành động',
      key: 'action',
      render: (_: any, record: Order) => (
        <Space size="middle">
          <Button type="link" onClick={() => openDetail(record)}>
            Chi tiết
          </Button>
          <Button type="link" danger onClick={() => handleDelete(record.id)}>
            Xóa
          </Button>
        </Space>
      ),
    },
  ];

  const customerOptions = customers.map(c => ({
    label: `${c.name} (ID: ${c.id})`,
    value: c.id,
  }));

  const productOptions = products.map(p => ({
    label: `${p.name} (ID: ${p.id})`,
    value: p.id,
  }));

  return (
    <div>
      <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1>Đơn hàng</h1>
        <Button type="primary" onClick={() => setIsModalVisible(true)}>
          Tạo đơn hàng
        </Button>
      </div>
      <Input.Search
        placeholder="Tìm kiếm đơn hàng theo tên khách hàng hoặc ID..."
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        style={{ marginBottom: 16, width: 300 }}
      />
      <Table
        columns={columns}
        dataSource={filteredOrders}
        rowKey="id"
        loading={loading}
        pagination={{ pageSize: 10 }}
      />
      <Modal
        title="Tạo đơn hàng mới"
        open={isModalVisible}
        onCancel={() => {
          setIsModalVisible(false);
          form.resetFields();
        }}
        footer={null}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleAdd}
          initialValues={{ items: [{ productId: undefined, quantity: 1 }] }}
        >
          <Form.Item
            name="customerId"
            label="Khách hàng"
            rules={[{ required: true, message: 'Vui lòng chọn khách hàng!' }]}
          >
            <Select placeholder="Chọn khách hàng" options={customerOptions} />
          </Form.Item>

          <Form.List
            name="items"
            rules={[
              {
                validator: async (_, items) => {
                  if (!items || items.length < 1) {
                    return Promise.reject(new Error('Vui lòng thêm ít nhất một sản phẩm.'));
                  }
                },
              },
            ]}
          >
            {(fields, { add, remove }, { errors }) => (
              <>
                {fields.map((field, index) => (
                  <Space key={field.key} align="start" style={{ display: 'flex', marginBottom: 8 }}>
                    <Form.Item
                      {...field}
                      name={[field.name, 'productId']}
                      label={index === 0 ? 'Sản phẩm' : ''}
                      rules={[{ required: true, message: 'Vui lòng chọn sản phẩm!' }]}
                    >
                      <Select placeholder="Chọn sản phẩm" style={{ width: 260 }} options={productOptions} />
                    </Form.Item>
                    <Form.Item
                      {...field}
                      name={[field.name, 'quantity']}
                      label={index === 0 ? 'Số lượng' : ''}
                      rules={[{ required: true, message: 'Vui lòng nhập số lượng!' }]}
                    >
                      <InputNumber min={1} style={{ width: 120 }} />
                    </Form.Item>
                    {fields.length > 1 ? (
                      <Button type="link" danger onClick={() => remove(field.name)}>
                        Xóa
                      </Button>
                    ) : null}
                  </Space>
                ))}
                <Form.Item>
                  <Button type="dashed" block onClick={() => add()}>
                    + Thêm sản phẩm
                  </Button>
                  <Form.ErrorList errors={errors} />
                </Form.Item>
              </>
            )}
          </Form.List>

          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit">
                Tạo đơn hàng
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

      <Modal
        title="Chi tiết đơn hàng"
        open={detailVisible}
        onCancel={closeDetail}
        footer={null}
        width={700}
      >
        {selectedOrder ? (
          <div>
            <p><strong>Mã đơn:</strong> {selectedOrder.id}</p>
            <p><strong>Khách hàng:</strong> {customers.find(c => c.id === selectedOrder.customer_id)?.name || selectedOrder.customer_id}</p>
            <p><strong>Trạng thái:</strong> {selectedOrder.status}</p>
            <Form layout="vertical">
              <Form.Item label="Cập nhật trạng thái">
                <Select
                  value={selectedOrder.status}
                  onChange={handleStatusUpdate}
                  options={[
                    { label: 'Pending', value: 'pending' },
                    { label: 'Completed', value: 'completed' },
                  ]}
                />
              </Form.Item>
            </Form>
            <Table
              dataSource={orderItems}
              rowKey="id"
              pagination={false}
              loading={detailLoading}
              columns={[
                {
                  title: 'Sản phẩm',
                  dataIndex: 'product_name',
                  key: 'product_name',
                },
                {
                  title: 'Số lượng',
                  dataIndex: 'quantity',
                  key: 'quantity',
                },
                {
                  title: 'Đơn giá',
                  dataIndex: 'price',
                  key: 'price',
                  render: (price: number) => `${price.toLocaleString()} ₫`,
                },
                {
                  title: 'Thành tiền',
                  key: 'total',
                  render: (_: any, record: OrderItem) => `${(record.quantity * record.price).toLocaleString()} ₫`,
                },
              ]}
            />
            <div style={{ marginTop: 16, textAlign: 'right' }}>
              <strong>Tổng đơn hàng: </strong> {selectedOrder.total_amount.toLocaleString()} ₫
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
