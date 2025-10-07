import React, { useEffect, useState } from "react";
import { RecipesTable } from "../components/RecipesTable";
import { get } from "../services/api";
import { Card, Row, Col } from "@themesberg/react-bootstrap";

const Recipes = () => {
  const [data, setdata] = useState({
    totalRecipes: 0,
    activeRecipes: 0,
    currentYearRecipes: 0
  });

  const getstats = async () => {
    try {
      const response = await get("/admin/recipes/stats");
      console.log(response.data.data);
      if (response.data && response.data.data) {
        setdata(response.data.data);
      }
    } catch (error) {
      console.error("Error fetching recipe stats:", error);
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
          <StatCard title="Total Recipes" value={data.totalRecipes} />
        </Col>
        <Col md={4} className="mb-3">
          <StatCard title="Active Recipes" value={data.activeRecipes} bgColor="#28a745" />
        </Col>
        <Col md={4} className="mb-3">
          <StatCard title="Current Year Recipes" value={data.currentYearRecipes} bgColor="#ffc107" />
        </Col>
      </Row>

      {/* Recipes Table */}
      <RecipesTable />
    </>
  );
};

export default Recipes;