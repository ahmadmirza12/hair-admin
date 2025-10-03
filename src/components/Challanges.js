import React, { useEffect, useState } from "react";
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faAngleDown, faAngleUp, faArrowDown, faArrowUp } from '@fortawesome/free-solid-svg-icons';
import { Col, Row, Nav, Card, Image, Button, Table, ProgressBar, Pagination, Modal, Spinner, Alert, Tabs, Tab } from '@themesberg/react-bootstrap';
import { pageVisits, pageTraffic, pageRanking } from "../data/tables";
import { get, put, post, del } from "../services/api";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";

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

export const ChallengesTable = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const [rows, setRows] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editData, setEditData] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [detailsData, setDetailsData] = useState(null);
  const [newData, setNewData] = useState({
    title: '',
    description: '',
    duration: 13,
    startDate: new Date('2025-10-03'),
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const getChallenges = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await get("/admin/challenges");
 
      console.log('API Response Data - GET /admin/challenges:', response.data);
      const challengesData = response.data?.data?.challenges || response.data?.challenges || response.data || [];
      setRows(challengesData);
    } catch (error) {
      setError("Failed to fetch challenges. Please try again.");
      console.error("Error fetching challenges:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getChallenges();
  }, []);

  const itemsPerPage = window.innerWidth < 768 ? 5 : 10;
  const totalPages = Math.ceil(rows.length / itemsPerPage);
  const paginatedRows = rows.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this challenge?")) return;
    setLoading(true);
    setError(null);
    try {
      console.log(`API Request - DELETE /admin/challenges/${id}`);
      const response = await del(`/admin/challenges/${id}`);
      console.log('API Response - DELETE /admin/challenges/:id:', response);
      await getChallenges();
    } catch (error) {
      setError("Failed to delete challenge. Please try again.");
      console.error("Error deleting challenge:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleActivate = async (id) => {
    if (!window.confirm("Are you sure you want to activate this challenge?")) return;
    setLoading(true);
    setError(null);
    try {
      console.log(`API Request - PUT /admin/challenges/${id}/activate`);
      const response = await put(`/admin/challenges/${id}/activate`, {});
      console.log('API Response - PUT /admin/challenges/:id/activate:', response);
      await getChallenges();
    } catch (error) {
      setError("Failed to activate challenge. Please try again.");
      console.error("Error activating challenge:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (row) => {
    setEditData({
      ...row,
      startDate: new Date(row.startDate),
    });
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!editData) return;
    setLoading(true);
    setError(null);
    try {
      const payload = {
        title: editData.title,
        description: editData.description,
        duration: editData.duration,
        startDate: editData.startDate.toISOString().split('T')[0],
      };
      console.log('API Request Payload - PUT /admin/challenges/:id:', payload);
      const response = await put(`/admin/challenges/${editData._id}`, payload);
      console.log('API Response Data - PUT /admin/challenges/:id:', response.data);
      await getChallenges();
      setShowModal(false);
      setEditData(null);
    } catch (error) {
      setError("Failed to update challenge. Please try again.");
      console.error("Error updating challenge:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleViewDetails = async (id) => {
    setLoading(true);
    setError(null);
    try {
      const response = await get(`/admin/challenges/${id}`);
      console.log('API Response Data - GET /admin/challenges/:id:', response.data);
      const challengeData = response.data?.data?.challenge || response.data?.challenge || response.data || {};
      setDetailsData({
        ...challengeData,
        startDate: new Date(challengeData.startDate),
        endDate: new Date(challengeData.endDate),
      });
      setShowDetailsModal(true);
    } catch (error) {
      setError("Failed to fetch challenge details. Please try again.");
      console.error("Error fetching challenge details:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = async () => {
    setLoading(true);
    setError(null);
    try {
      const payload = {
        title: newData.title,
        description: newData.description,
        duration: newData.duration,
        startDate: newData.startDate.toISOString().split('T')[0],
      };
      console.log('API Request Payload - POST /admin/challenges:', payload);
      const response = await post("/admin/challenges", payload);
      console.log('API Response Data - POST /admin/challenges:', response.data);
      await getChallenges();
      setShowAddModal(false);
      setNewData({
        title: '',
        description: '',
        duration: newData.duration,
        startDate: newData.startDate,
      });
    } catch (error) {
      setError("Failed to add challenge. Please try again.");
      console.error("Error adding challenge:", error);
    } finally {
      setLoading(false);
    }
  };

  const truncateText = (text, maxWords = 5) => {
    if (!text) return '';
    const words = text.toString().split(' ');
    if (words.length <= maxWords) return text;
    return words.slice(0, maxWords).join(' ') + '...';
  };

  const truncateToChars = (text, maxChars = 10) => {
    if (!text) return '';
    if (text.length <= maxChars) return text;
    return text.substring(0, maxChars) + '...';
  };

  const TableRow = ({ _id, title, description, duration, startDate, endDate, isActive, status, createdAt, createdBy }) => {
    const statusColor = status === 'active' ? 'success' : status === 'draft' ? 'warning' : 'danger';

    return (
      <tr>
        <td><span className="fw-normal">{truncateText(title, 2)}</span></td>
        <td><span className="fw-normal" style={{ maxWidth: '140px', overflow: 'hidden', textOverflow: 'ellipsis' }}>{truncateToChars(description, 10)}</span></td>
        <td><span className="fw-normal">{duration}</span></td>
        <td><span className="fw-normal">{new Date(startDate).toLocaleDateString()}</span></td>
        <td><span className="fw-normal">{new Date(endDate).toLocaleDateString()}</span></td>
        <td>
          <span className={`fw-normal text-${statusColor}`}>
            {status}
          </span>
        </td>
        <td><span className="fw-normal">{new Date(createdAt).toLocaleDateString()}</span></td>
        <td>
          <Button variant="info" size="sm" className="me-2" onClick={() => handleViewDetails(_id)}>
            Details
          </Button>
          <Button variant="warning" size="sm" className="me-2" onClick={() => handleEdit({ _id, title, description, duration, startDate, endDate, isActive, status, createdAt, createdBy })}>
            Edit
          </Button>
          {!isActive && (
            <Button variant="success" size="sm" className="me-2" onClick={() => handleActivate(_id)}>
              Activate
            </Button>
          )}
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
          <h5 className="mb-0 text-white">Challenges Table</h5>
          <Button variant="light" onClick={() => setShowAddModal(true)} disabled={loading}>
            Add New
          </Button>
        </div>
      </Card.Header>
      <Card.Body className="pt-0">
        {error && <Alert variant="danger">{error}</Alert>}
        {loading && <div className="text-center"><Spinner animation="border" /></div>}
        {!loading && rows.length === 0 && !error && <Alert variant="info">No challenges found.</Alert>}
        {rows.length > 0 && (
          <>
            <Table hover className="user-table align-items-center">
              <thead>
                <tr>
                  <th className="border-bottom">Title</th>
                  <th className="border-bottom">Description</th>
                  <th className="border-bottom">Duration</th>
                  <th className="border-bottom">Start Date</th>
                  <th className="border-bottom">End Date</th>
                  <th className="border-bottom">Status</th>
                  <th className="border-bottom">Created At</th>
                  <th className="border-bottom">Action</th>
                </tr>
              </thead>
              <tbody>
                {paginatedRows.map(r => <TableRow key={`challenge-${r._id}`} {...r} />)}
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
        <Modal show={showModal} onHide={() => setShowModal(false)} size="lg">
          <Modal.Header closeButton>
            <Modal.Title>Edit Challenge</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            {editData && (
              <form>
                <div className="mb-3">
                  <label>Title</label>
                  <input
                    type="text"
                    className="form-control"
                    value={editData.title}
                    onChange={(e) => setEditData({ ...editData, title: e.target.value })}
                    disabled={loading}
                  />
                </div>
                <div className="mb-3">
                  <label>Description</label>
                  <textarea
                    className="form-control"
                    rows={2}
                    value={editData.description}
                    onChange={(e) => setEditData({ ...editData, description: e.target.value })}
                    disabled={loading}
                  />
                </div>
                <div className="mb-3">
                  <label>Duration (weeks)</label>
                  <input
                    type="number"
                    className="form-control"
                    value={editData.duration}
                    onChange={(e) => setEditData({ ...editData, duration: parseInt(e.target.value) })}
                    disabled={loading}
                  />
                </div>
                <div className="mb-3">
                  <label>Start Date</label>
                  <DatePicker
                    selected={editData.startDate}
                    onChange={(date) => setEditData({ ...editData, startDate: date })}
                    className="form-control"
                    disabled={loading}
                  />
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
        <Modal show={showAddModal} onHide={() => setShowAddModal(false)} size="lg">
          <Modal.Header closeButton>
            <Modal.Title>Add New Challenge</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <form>
              <div className="mb-3">
                <label>Title</label>
                <input
                  type="text"
                  className="form-control"
                  value={newData.title}
                  onChange={(e) => setNewData({ ...newData, title: e.target.value })}
                  disabled={loading}
                />
              </div>
              <div className="mb-3">
                <label>Description</label>
                <textarea
                  className="form-control"
                  rows={2}
                  value={newData.description}
                  onChange={(e) => setNewData({ ...newData, description: e.target.value })}
                  disabled={loading}
                />
              </div>
              <div className="mb-3">
                <label>Duration (weeks)</label>
                <input
                  type="number"
                  className="form-control"
                  value={newData.duration}
                  onChange={(e) => setNewData({ ...newData, duration: parseInt(e.target.value) })}
                  disabled={loading}
                />
              </div>
              <div className="mb-3">
                <label>Start Date</label>
                <DatePicker
                  selected={newData.startDate}
                  onChange={(date) => setNewData({ ...newData, startDate: date })}
                  className="form-control"
                  disabled={loading}
                />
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
          <Modal.Header closeButton>
            <Modal.Title>Challenge Details</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            {detailsData && (
              <>
                <p><strong>ID:</strong> {detailsData._id}</p>
                <p><strong>Title:</strong> {detailsData.title}</p>
                <p><strong>Description:</strong> {detailsData.description}</p>
                <p><strong>Duration:</strong> {detailsData.duration} weeks</p>
                <p><strong>Start Date:</strong> {new Date(detailsData.startDate).toLocaleDateString()}</p>
                <p><strong>End Date:</strong> {new Date(detailsData.endDate).toLocaleDateString()}</p>
                <p><strong>Status:</strong> {detailsData.status}</p>
                <p><strong>Active:</strong> {detailsData.isActive ? 'Yes' : 'No'}</p>
                <p><strong>Participant Count:</strong> {detailsData.participantCount}</p>
                <p><strong>Created By:</strong> {detailsData.createdBy?.name} ({detailsData.createdBy?.email})</p>
                <p><strong>Created At:</strong> {new Date(detailsData.createdAt).toLocaleString()}</p>
                <p><strong>Updated At:</strong> {new Date(detailsData.updatedAt).toLocaleString()}</p>
              </>
            )}
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowDetailsModal(false)} disabled={loading}>
              Close
            </Button>
          </Modal.Footer>
        </Modal>
      </Card.Body>
    </Card>
  );
};
