import React, { useEffect, useState } from "react";

import { TransactionsTable } from "../components/Tables";
import { get } from "../services/api";
import { Card, Row, Col } from "@themesberg/react-bootstrap";

export default () => {
  const [data, setdata] = useState({
    totalTips: 0,
    activeTips: 0,
    totalViews: 0
  });

  const getstats = async () => {
    try {
      const response = await get("/admin/tips/stats");
      console.log(response.data.data);
      if (response.data && response.data.data) {
        setdata(response.data.data);
      }
    } catch (error) {
      console.error("Error fetching stats:", error);
    }
  };

  useEffect(() => {
    getstats();
  }, []);

  const StatCard = ({ title, value, bgColor = "#001f3f" }) => (
    <Card className="text-center shadow-sm" style={{ minHeight: "120px" }}>
      <Card.Body className="d-flex flex-column justify-content-center">
        <Card.Title className="h4 mb-2" style={{ color: bgColor }}>
          {title}
        </Card.Title>
        <Card.Text className="h2 mb-0 fw-bold" style={{ color: bgColor }}>
          {value}
        </Card.Text>
      </Card.Body>
    </Card>
  );

  return (
    <>
      {/* Statistics Cards */}
      <Row className="mb-4">
        <Col md={4} className="mb-3">
          <StatCard title="Total Tips" value={data.totalTips} />
        </Col>
        <Col md={4} className="mb-3">
          <StatCard title="Active Tips" value={data.activeTips} bgColor="#28a745" />
        </Col>
        <Col md={4} className="mb-3">
          <StatCard title="Total Views" value={data.totalViews} bgColor="#ffc107" />
        </Col>
      </Row>

      {/* Transactions Table */}
      <TransactionsTable />
    </>
  );
};
