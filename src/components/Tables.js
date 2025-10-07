import React, { useEffect, useState } from "react";
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faAngleDown, faAngleUp, faArrowDown, faArrowUp, faEdit, faEllipsisH, faExternalLinkAlt, faEye, faTrashAlt } from '@fortawesome/free-solid-svg-icons';
import { Col, Row, Nav, Card, Image, Button, Table, Dropdown, ProgressBar, Pagination, ButtonGroup, Modal, Spinner, Alert } from '@themesberg/react-bootstrap';
import { Link } from 'react-router-dom';
import { pageVisits, pageTraffic, pageRanking } from "../data/tables";
import { get, put, post, del } from "../services/api";

const ValueChange = ({ value, suffix }) => {
  const valueIcon = value < 0 ? faAngleDown : faAngleUp;
  const valueTxtColor = value < 0 ? "text-danger" : "text-success";

  return (
    value ? (
      <span className={valueTxtColor}>
        <FontAwesomeIcon icon={valueIcon} />
        <span className="fw-bold ms-1">{Math.abs(value)}{suffix}</span>
      </span>
    ) : "--"
  );
};


export const PageVisitsTable = () => {
  const TableRow = (props) => {
    const { pageName, views, returnValue, bounceRate } = props;
    const bounceIcon = bounceRate < 0 ? faArrowDown : faArrowUp;
    const bounceTxtColor = bounceRate < 0 ? "text-danger" : "text-success";

    return (
      <tr>
        <th scope="row">{pageName}</th>
        <td>{views}</td>
        <td>${returnValue}</td>
        <td>
          <FontAwesomeIcon icon={bounceIcon} className={`${bounceTxtColor} me-3`} />
          {Math.abs(bounceRate)}%
        </td>
      </tr>
    );
  };

  return (
    <Card border="light" className="shadow-sm">
      <Card.Header>
        <Row className="align-items-center">
          <Col>
            <h5>Page visits</h5>
          </Col>
          <Col className="text-end">
            <Button variant="secondary" size="sm">See all</Button>
          </Col>
        </Row>
      </Card.Header>
      <Table responsive className="align-items-center table-flush">
        <thead className="thead-light">
          <tr>
            <th scope="col">Page name</th>
            <th scope="col">Page Views</th>
            <th scope="col">Page Value</th>
            <th scope="col">Bounce rate</th>
          </tr>
        </thead>
        <tbody>
          {pageVisits.map(pv => <TableRow key={`page-visit-${pv.id}`} {...pv} />)}
        </tbody>
      </Table>
    </Card>
  );
};

export const PageTrafficTable = () => {
  const TableRow = (props) => {
    const { id, source, sourceIcon, sourceIconColor, sourceType, category, rank, trafficShare, change } = props;

    return (
      <tr>
        <td>
          <Card.Link href="#" className="text-primary fw-bold">{id}</Card.Link>
        </td>
        <td className="fw-bold">
          <FontAwesomeIcon icon={sourceIcon} className={`icon icon-xs text-${sourceIconColor} w-30`} />
          {source}
        </td>
        <td>{sourceType}</td>
        <td>{category ? category : "--"}</td>
        <td>{rank ? rank : "--"}</td>
        <td>
          <Row className="d-flex align-items-center">
            <Col xs={12} xl={2} className="px-0">
              <small className="fw-bold">{trafficShare}%</small>
            </Col>
            <Col xs={12} xl={10} className="px-0 px-xl-1">
              <ProgressBar variant="primary" className="progress-lg mb-0" now={trafficShare} min={0} max={100} />
            </Col>
          </Row>
        </td>
        <td>
          <ValueChange value={change} suffix="%" />
        </td>
      </tr>
    );
  };

  return (
    <Card border="light" className="shadow-sm mb-4">
      <Card.Body className="pb-0">
        <Table responsive className="table-centered table-nowrap rounded mb-0">
          <thead className="thead-light">
            <tr>
              <th className="border-0">#</th>
              <th className="border-0">Traffic Source</th>
              <th className="border-0">Source Type</th>
              <th className="border-0">Category</th>
              <th className="border-0">Global Rank</th>
              <th className="border-0">Traffic Share</th>
              <th className="border-0">Change</th>
            </tr>
          </thead>
          <tbody>
            {pageTraffic.map(pt => <TableRow key={`page-traffic-${pt.id}`} {...pt} />)}
          </tbody>
        </Table>
      </Card.Body>
    </Card>
  );
};

export const RankingTable = () => {
  const TableRow = (props) => {
    const { country, countryImage, overallRank, overallRankChange, travelRank, travelRankChange, widgetsRank, widgetsRankChange } = props;

    return (
      <tr>
        <td className="border-0">
          <Card.Link href="#" className="d-flex align-items-center">
            <Image src={countryImage} className="image-small rounded-circle me-2" />
            <div><span className="h6">{country}</span></div>
          </Card.Link>
        </td>
        <td className="fw-bold border-0">
          {overallRank ? overallRank : "-"}
        </td>
        <td className="border-0">
          <ValueChange value={overallRankChange} />
        </td>
        <td className="fw-bold border-0">
          {travelRank ? travelRank : "-"}
        </td>
        <td className="border-0">
          <ValueChange value={travelRankChange} />
        </td>
        <td className="fw-bold border-0">
          {widgetsRank ? widgetsRank : "-"}
        </td>
        <td className="border-0">
          <ValueChange value={widgetsRankChange} />
        </td>
      </tr>
    );
  };

  return (
    <Card border="light" className="shadow-sm">
      <Card.Body className="pb-0">
        <Table responsive className="table-centered table-nowrap rounded mb-0">
          <thead className="thead-light">
            <tr>
              <th className="border-0">Country</th>
              <th className="border-0">All</th>
              <th className="border-0">All Change</th>
              <th className="border-0">Travel & Local</th>
              <th className="border-0">Travel & Local Change</th>
              <th className="border-0">Widgets</th>
              <th className="border-0">Widgets Change</th>
            </tr>
          </thead>
          <tbody>
            {pageRanking.map(r => <TableRow key={`ranking-${r.id}`} {...r} />)}
          </tbody>
        </Table>
      </Card.Body>
    </Card>
  );
};

export const TransactionsTable = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const [rows, setRows] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editData, setEditData] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [detailsData, setDetailsData] = useState(null);
  const [newData, setNewData] = useState({
    title: '',
    content: [''],
    category: '',
    isActive: true,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const getTips = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await get("/admin/tips");
      const tipsData = response.data?.data?.tips || response.data?.tips || response.data || [];
      // Ensure each tip has content as an array
      const processedTips = tipsData.map(tip => ({
        ...tip,
        content: Array.isArray(tip.content) ? tip.content : (tip.content ? [tip.content] : [''])
      }));
      setRows(processedTips);
    } catch (error) {
      setError("Failed to fetch tips. Please try again.");
      console.error("Error fetching tips:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getTips();
  }, []);

  const itemsPerPage = window.innerWidth < 768 ? 5 : 10;
  const totalPages = Math.ceil(rows.length / itemsPerPage);
  const paginatedRows = rows.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const handleDelete = async (id) => {
    setLoading(true);
    setError(null);
    try {
      await del(`/admin/tips/${id}`);
      await getTips();
    } catch (error) {
      setError("Failed to delete tip. Please try again.");
      console.error("Error deleting tip:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (row) => {
    // Ensure content is always an array for consistency
    const contentArray = Array.isArray(row.content) ? row.content : (row.content ? [row.content] : ['']);
    setEditData({ ...row, content: contentArray });
    setShowModal(true);
  };

  const handleSave = async () => {
    setLoading(true);
    setError(null);
    try {
      await put(`/admin/tips/${editData._id}`, editData);
      await getTips();
      setShowModal(false);
      setEditData(null);
    } catch (error) {
      setError("Failed to update tip. Please try again.");
      console.error("Error updating tip:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleViewDetails = async (id) => {
    setLoading(true);
    setError(null);
    try {
      const response = await get(`/admin/tips/${id}`);
      const tipData = response.data?.data?.tip || response.data?.tip || response.data || {};
      // Ensure content is properly handled for display
      const processedData = {
        ...tipData,
        content: Array.isArray(tipData.content) ? tipData.content : (tipData.content ? [tipData.content] : [''])
      };
      setDetailsData(processedData);
      setShowDetailsModal(true);
    } catch (error) {
      setError("Failed to fetch tip details. Please try again.");
      console.error("Error fetching tip details:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = async () => {
    setLoading(true);
    setError(null);
    try {
      await post("/admin/tips", newData);
      await getTips();
      setShowAddModal(false);
      setNewData({ title: '', content: [''], category: '', isActive: true });
    } catch (error) {
      setError("Failed to add tip. Please try again.");
      console.error("Error adding tip:", error);
    } finally {
      setLoading(false);
    }
  };

  const TableRow = ({ _id, title, content, category, isActive, createdAt }) => {
    return (
      <tr>
        <td><span className="fw-normal">{_id}</span></td>
        <td><span className="fw-normal">{title}</span></td>
        <td><span className="fw-normal">{category}</span></td>
        <td>
          <div className="fw-normal" style={{ whiteSpace: 'pre-line', maxHeight: '60px', overflowY: 'auto' }}>
            {Array.isArray(content) ? content.join('\n') : content}
          </div>
        </td>
        <td>
          <span className={`fw-normal text-${isActive ? 'success' : 'danger'}`}>
            {isActive ? 'Active' : 'Inactive'}
          </span>
        </td>
        <td><span className="fw-normal">{new Date(createdAt).toLocaleDateString()}</span></td>
        <td>
          <Button variant="info" size="sm" className="me-2" onClick={() => handleViewDetails(_id)}>
            Details
          </Button>
          <Button variant="warning" size="sm" className="me-2" onClick={() => handleEdit({ _id, title, content, category, isActive, createdAt })}>
            Edit
          </Button>
          <Button variant="danger" size="sm" onClick={() => handleDelete(_id)}>
            Delete
          </Button>
        </td>
      </tr>
    );
  };

  return (
    <Card border="light" className="table-wrapper table-responsive shadow-sm">
      <Card.Header style={{ backgroundColor: '#001f3f', color: 'white' }}>
        <div className="d-flex justify-content-between align-items-center">
          <h5 className="mb-0 text-white">Tips Table</h5>
          <Button variant="light" onClick={() => setShowAddModal(true)} disabled={loading}>
            Add New
          </Button>
        </div>
      </Card.Header>
      <Card.Body className="pt-0">
        {error && <Alert variant="danger">{error}</Alert>}
        {loading && <div className="text-center"><Spinner animation="border" /></div>}
        {!loading && rows.length === 0 && !error && <Alert variant="info">No tips found.</Alert>}
        {rows.length > 0 && (
          <>
            <Table hover className="user-table align-items-center">
              <thead>
                <tr>
                  <th className="border-bottom">#</th>
                  <th className="border-bottom">Title</th>
                  <th className="border-bottom">Category</th>
                  <th className="border-bottom">Content</th>
                  <th className="border-bottom">Status</th>
                  <th className="border-bottom">Created At</th>
                  <th className="border-bottom">Action</th>
                </tr>
              </thead>
              <tbody>
                {paginatedRows.map(t => <TableRow key={`tip-${t._id}`} {...t} />)}
              </tbody>
            </Table>
            <Card.Footer className="px-3 border-0 d-lg-flex align-items-center justify-content-between">
              <Nav>
                <Pagination className="mb-2 mb-lg-0">
                  <Pagination.Prev
                    onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
                    disabled={currentPage === 1 || loading}
                  >
                    Previous
                  </Pagination.Prev>
                  {[...Array(totalPages)].map((_, i) => (
                    <Pagination.Item
                      key={i}
                      active={i + 1 === currentPage}
                      onClick={() => setCurrentPage(i + 1)}
                      disabled={loading}
                    >
                      {i + 1}
                    </Pagination.Item>
                  ))}
                  <Pagination.Next
                    onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
                    disabled={currentPage === totalPages || loading}
                  >
                    Next
                  </Pagination.Next>
                </Pagination>
              </Nav>
              <small className="fw-bold">
                Showing <b>{paginatedRows.length}</b> out of <b>{rows.length}</b> entries
              </small>
            </Card.Footer>
          </>
        )}
        {/* Edit Modal */}
        <Modal show={showModal} onHide={() => setShowModal(false)}>
          <Modal.Header closeButton>
            <Modal.Title>Edit Tip</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            {editData && (
              <form>
                <div className="mb-2">
                  <label>Title</label>
                  <input
                    type="text"
                    className="form-control"
                    value={editData.title}
                    onChange={(e) => setEditData({ ...editData, title: e.target.value })}
                    disabled={loading}
                  />
                </div>
                <div className="mb-2">
                  <label>Category</label>
                  <input
                    type="text"
                    className="form-control"
                    value={editData.category}
                    onChange={(e) => setEditData({ ...editData, category: e.target.value })}
                    disabled={loading}
                  />
                </div>
                <div className="mb-2">
                  <label>Content</label>
                  <textarea
                    className="form-control"
                    rows={4}
                    value={Array.isArray(editData.content) ? editData.content.join('\n') : editData.content}
                    onChange={(e) => setEditData({ ...editData, content: e.target.value.split('\n').filter(s => s.trim()) })}
                    disabled={loading}
                  />
                </div>
                <div className="mb-2">
                  <label>Status</label>
                  <select
                    className="form-control"
                    value={editData.isActive ? 'true' : 'false'}
                    onChange={(e) => setEditData({ ...editData, isActive: e.target.value === 'true' })}
                    disabled={loading}
                  >
                    <option value="true">Active</option>
                    <option value="false">Inactive</option>
                  </select>
                </div>
              </form>
            )}
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowModal(false)} disabled={loading}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handleSave} disabled={loading}>
              {loading ? <Spinner animation="border" size="sm" /> : 'Save Changes'}
            </Button>
          </Modal.Footer>
        </Modal>
        {/* Add Modal */}
        <Modal show={showAddModal} onHide={() => setShowAddModal(false)}>
          <Modal.Header closeButton>
            <Modal.Title>Add New Tip</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <form>
              <div className="mb-2">
                <label>Title</label>
                <input
                  type="text"
                  className="form-control"
                  value={newData.title}
                  onChange={(e) => setNewData({ ...newData, title: e.target.value })}
                  disabled={loading}
                />
              </div>
              <div className="mb-2">
                <label>Category</label>
                <input
                  type="text"
                  className="form-control"
                  value={newData.category}
                  onChange={(e) => setNewData({ ...newData, category: e.target.value })}
                  disabled={loading}
                />
              </div>
              <div className="mb-2">
                <label>Content</label>
                <textarea
                  className="form-control"
                  rows={4}
                  value={Array.isArray(newData.content) ? newData.content.join('\n') : newData.content}
                  onChange={(e) => setNewData({ ...newData, content: e.target.value.split('\n').filter(s => s.trim()) })}
                  disabled={loading}
                />
              </div>
              <div className="mb-2">
                <label>Status</label>
                <select
                  className="form-control"
                  value={newData.isActive ? 'true' : 'false'}
                  onChange={(e) => setNewData({ ...newData, isActive: e.target.value === 'true' })}
                  disabled={loading}
                >
                  <option value="true">Active</option>
                  <option value="false">Inactive</option>
                </select>
              </div>
            </form>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowAddModal(false)} disabled={loading}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handleAdd} disabled={loading}>
              {loading ? <Spinner animation="border" size="sm" /> : 'Add'}
            </Button>
          </Modal.Footer>
        </Modal>
        {/* Details Modal */}
        <Modal show={showDetailsModal} onHide={() => setShowDetailsModal(false)} size="lg">
          <Modal.Header closeButton style={{ backgroundColor: "#001f3f", color: "white" }}>
            <Modal.Title className="d-flex align-items-center color">
              {/* <i className="fas fa-lightbulb me-2"></i> */}
              Tip Details
            </Modal.Title>
          </Modal.Header>
          <Modal.Body style={{ backgroundColor: "#f8f9fa" }}>
            {detailsData && (
              <div className="tip-details-container">
                {/* Header Section */}
                <div className=" mb-4 p-3" style={{ backgroundColor: "white", borderRadius: "10px", boxShadow: "0 2px 4px rgba(0,0,0,0.1)" }}>
                  <h3 className="mb-2" style={{ color: "#001f3f" }}>{detailsData.title}</h3>
                  <div className="d-flex align-items-center">
                    <span className={`badge me-2 ${detailsData.isActive ? 'bg-success' : 'bg-secondary'}`} style={{ fontSize: "12px" }}>
                      {detailsData.isActive ? 'Active' : 'Inactive'}
                    </span>
                    <small className="text-muted">Category: {detailsData.category}</small>
                  </div>
                </div>

                <div className="row">
                  {/* Left Column - Main Content */}
                  <div className="col-md-8">
                    {/* Tip Content */}
                    <div className="mb-4">
                      <h5 className="mb-3" style={{ color: "#001f3f" }}>
                        <i className="fas fa-list-ul me-2"></i>Content
                      </h5>
                      <div style={{ backgroundColor: "white", padding: "15px", borderRadius: "8px", boxShadow: "0 2px 4px rgba(0,0,0,0.05)" }}>
                        {detailsData.content && Array.isArray(detailsData.content) && detailsData.content.length > 0 ? (
                          <ul style={{ paddingLeft: "20px" }}>
                            {detailsData.content.map((item, index) => (
                              <li key={index} style={{ marginBottom: "8px", lineHeight: "1.6" }}>
                                {item}
                              </li>
                            ))}
                          </ul>
                        ) : detailsData.content ? (
                          <div style={{ backgroundColor: "#f8f9fa", padding: "12px", borderRadius: "6px", borderLeft: "4px solid #ffc107" }}>
                            <p className="mb-0">{String(detailsData.content)}</p>
                          </div>
                        ) : (
                          <p className="text-muted mb-0">No content available</p>
                        )}
                      </div>
                    </div>

                    {/* Category Info */}
                    <div className="mb-4">
                      <h5 className="mb-3" style={{ color: "#001f3f" }}>
                        <i className="fas fa-tag me-2"></i>Category Information
                      </h5>
                      <div style={{ backgroundColor: "white", padding: "15px", borderRadius: "8px", boxShadow: "0 2px 4px rgba(0,0,0,0.05)" }}>
                        <div className="d-flex align-items-center">
                          <div style={{ backgroundColor: "#e3f2fd", padding: "8px 12px", borderRadius: "6px", borderLeft: "4px solid #2196f3" }}>
                            <strong style={{ color: "#1976d2" }}>{detailsData.category}</strong>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Right Column - Metadata */}
                  <div className="col-md-4">
                    <div style={{ backgroundColor: "white", padding: "20px", borderRadius: "10px", boxShadow: "0 2px 4px rgba(0,0,0,0.05)" }}>
                      <h5 className="mb-3" style={{ color: "#001f3f", borderBottom: "2px solid #e9ecef", paddingBottom: "10px" }}>
                        <i className="fas fa-info-circle me-2"></i>Tip Information
                      </h5>

                      <div className="mb-3">
                        <strong>Status:</strong><br />
                        <span className={`badge ${detailsData.isActive ? 'bg-success' : 'bg-secondary'}`} style={{ fontSize: "14px" }}>
                          {detailsData.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </div>

                      <div className="mb-3">
                        <strong>Created:</strong><br />
                        <span style={{ fontSize: "14px", color: "#6c757d" }}>
                          {new Date(detailsData.createdAt).toLocaleDateString()}
                        </span>
                      </div>

                      <div className="mb-3">
                        <strong>Last Updated:</strong><br />
                        <span style={{ fontSize: "14px", color: "#6c757d" }}>
                          {new Date(detailsData.updatedAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </Modal.Body>
          <Modal.Footer style={{ backgroundColor: "#f8f9fa", borderTop: "1px solid #dee2e6" }}>
            <Button variant="secondary" onClick={() => setShowDetailsModal(false)} disabled={loading}>
              Close
            </Button>
          </Modal.Footer>
        </Modal>
      </Card.Body>
    </Card>
  );
};