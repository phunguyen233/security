import React, { useEffect, useState } from 'react';
import { Card, Statistic, Row, Col, message } from 'antd';
import { DashboardSummary } from '../types';
import { fetchDashboard } from '../api';

interface DashboardPageProps {
}

export default function DashboardPage({}: DashboardPageProps) {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const init = async () => {
      try {
        const data = await fetchDashboard();
        setSummary(data);
      } catch (err: any) {
        message.error(err.message || 'Không tải được dữ liệu dashboard.');
      } finally {
        setLoading(false);
      }
    };
    init();
  }, []);

  return (
    <div>
      <h1>Dashboard</h1>
      <Row gutter={16}>
        <Col span={6}>
          <Card loading={loading}>
            <Statistic
              title="Tổng doanh thu"
              value={summary?.totalRevenue || 0}
              prefix="₫"
              valueStyle={{ color: '#3f8600' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card loading={loading}>
            <Statistic
              title="Tổng đơn hàng"
              value={summary?.totalOrders || 0}
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card loading={loading}>
            <Statistic
              title="Tổng khách hàng"
              value={summary?.totalCustomers || 0}
              valueStyle={{ color: '#cf1322' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card loading={loading}>
            <Statistic
              title="Tổng sản phẩm"
              value={summary?.totalProducts || 0}
              valueStyle={{ color: '#722ed1' }}
            />
          </Card>
        </Col>
      </Row>
    </div>
  );
}
