import React, { useEffect, useState } from "react";
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faAngleDown, faAngleUp, faArrowDown, faArrowUp } from '@fortawesome/free-solid-svg-icons';
import { Col, Row, Nav, Card, Image, Button, Table, ProgressBar, Pagination, Modal, Spinner, Alert } from '@themesberg/react-bootstrap';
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

export const ChallengeWeeksTable = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const [rows, setRows] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editData, setEditData] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [detailsData, setDetailsData] = useState(null);
  const [challengeId, setChallengeId] = useState('');
  const [challengeIdVerified, setChallengeIdVerified] = useState(false);
  const [verifyingChallenge, setVerifyingChallenge] = useState(false);
  const [newData, setNewData] = useState({
    weekNumber: 1,
    title: '',
    description: '',
    recipes: [],
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Verify challenge ID exists
  const verifyChallengeId = async () => {
    if (!challengeId.trim()) {
      setError("Please enter a challenge ID");
      return;
    }

    setVerifyingChallenge(true);
    setError(null);

    try {
      console.log(`API Request - GET /admin/challenges/${challengeId}`);
      const response = await get(`/admin/challenges/${challengeId}`);
      console.log('API Response - GET /admin/challenges/:id:', response.data);

      if (response.data && response.data.data) {
        setChallengeIdVerified(true);
        setError(null);
        // Load existing weeks for this challenge
        await getChallengeWeeks();
      } else {
        setError("Challenge not found");
        setChallengeIdVerified(false);
      }
    } catch (error) {
      setError("Failed to verify challenge ID. Please check and try again.");
      setChallengeIdVerified(false);
      console.error("Error verifying challenge:", error);
    } finally {
      setVerifyingChallenge(false);
    }
  };

  // Get challenge weeks
  const getChallengeWeeks = async () => {
    if (!challengeIdVerified) return;

    setLoading(true);
    setError(null);
    try {
      console.log(`API Request - GET /admin/challenges/${challengeId}/weeks`);
      const response = await get(`/admin/challenges/${challengeId}/weeks`);
      console.log('API Response Data - GET /admin/challenges/:id/weeks:', response.data);

      const weeksData = response.data?.data?.weeks || response.data?.weeks || response.data || [];
      setRows(weeksData);
    } catch (error) {
      setError("Failed to fetch challenge weeks. Please try again.");
      console.error("Error fetching challenge weeks:", error);
    } finally {
      setLoading(false);
    }
  };

  // Add new week to challenge
  const handleAddWeek = async () => {
    if (!challengeIdVerified) {
      setError("Please verify challenge ID first");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const payload = {
        weekNumber: parseInt(newData.weekNumber),
        title: newData.title,
        description: newData.description,
        recipes: newData.recipes,
      };

      console.log('API Request Payload - POST /admin/challenges/:id/weeks:', payload);
      const response = await post(`/admin/challenges/${challengeId}/weeks`, payload);
      console.log('API Response Data - POST /admin/challenges/:id/weeks:', response.data);

      await getChallengeWeeks(); // Refresh the list
      setShowAddModal(false);
      setNewData({
        weekNumber: 1,
        title: '',
        description: '',
        recipes: [],
      });
    } catch (error) {
      setError("Failed to add week to challenge. Please try again.");
      console.error("Error adding week:", error);
    } finally {
      setLoading(false);
    }
  };

  // Delete week
  const handleDeleteWeek = async (weekId) => {
    if (!window.confirm("Are you sure you want to delete this week?")) return;

    setLoading(true);
    setError(null);
    try {
      console.log(`API Request - DELETE /admin/challenges/${challengeId}/weeks/${weekId}`);
      const response = await del(`/admin/challenges/${challengeId}/weeks/${weekId}`);
      console.log('API Response - DELETE /admin/challenges/:id/weeks/:weekId:', response);

      await getChallengeWeeks(); // Refresh the list
    } catch (error) {
      setError("Failed to delete week. Please try again.");
      console.error("Error deleting week:", error);
    } finally {
      setLoading(false);
    }
  };

  // Get week details
  const handleViewDetails = async (weekId) => {
    setLoading(true);
    setError(null);
    try {
      const response = await get(`/admin/challenges/${challengeId}/weeks/${weekId}`);
      console.log('API Response Data - GET /admin/challenges/:id/weeks/:weekId:', response.data);

      const weekData = response.data?.data?.week || response.data?.week || response.data || {};
      setDetailsData(weekData);
      setShowDetailsModal(true);
    } catch (error) {
      setError("Failed to fetch week details. Please try again.");
      console.error("Error fetching week details:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (challengeIdVerified) {
      getChallengeWeeks();
    }
  }, [challengeIdVerified]);

  const itemsPerPage = window.innerWidth < 768 ? 5 : 10;
  const totalPages = Math.ceil(rows.length / itemsPerPage);
  const paginatedRows = rows.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const TableRow = ({ _id, weekNumber, title, description, recipes, createdAt }) => {
    const truncateText = (text, maxWords = 5) => {
      if (!text) return '';
      const words = text.toString().split(' ');
      if (words.length <= maxWords) return text;
      return words.slice(0, maxWords).join(' ') + '...';
    };

    return (
      <tr>
        <td><span className="fw-normal">{weekNumber}</span></td>
        <td><span className="fw-normal">{truncateText(title, 3)}</span></td>
        <td><span className="fw-normal" style={{ maxWidth: '140px', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {truncateText(description, 4)}
        </span></td>
        <td><span className="fw-normal">{recipes?.length || 0} recipes</span></td>
        <td><span className="fw-normal">{new Date(createdAt).toLocaleDateString()}</span></td>
        <td>
          <Button variant="info" size="sm" className="me-2" onClick={() => handleViewDetails(_id)}>
            Details
          </Button>
          <Button variant="danger" size="sm" onClick={() => handleDeleteWeek(_id)}>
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
          <h5 className="mb-0 text-white">Challenge Weeks Management</h5>
        </div>
      </Card.Header>
      <Card.Body className="pt-0">
        {/* Challenge ID Verification Section */}
        <div className="mb-4 p-3 border rounded">
          <h6>Challenge Verification</h6>
          <div className="row">
            <div className="col-md-8">
              <input
                type="text"
                className="form-control"
                placeholder="Enter Challenge ID"
                value={challengeId}
                onChange={(e) => setChallengeId(e.target.value)}
                disabled={loading || verifyingChallenge}
              />
            </div>
            <div className="col-md-4">
              <Button
                variant={challengeIdVerified ? "success" : "primary"}
                onClick={verifyChallengeId}
                disabled={loading || verifyingChallenge || !challengeId.trim()}
                className="w-100"
              >
                {verifyingChallenge ? (
                  <>
                    <Spinner animation="border" size="sm" className="me-2" />
                    Verifying...
                  </>
                ) : challengeIdVerified ? (
                  "✓ Verified"
                ) : (
                  "Verify Challenge"
                )}
              </Button>
            </div>
          </div>
          {challengeIdVerified && (
            <div className="mt-2">
              <span className="text-success">✓ Challenge verified! You can now add weeks.</span>
              <Button
                variant="light"
                size="sm"
                className="ms-3"
                onClick={() => setShowAddModal(true)}
                disabled={loading}
              >
                Add New Week
              </Button>
            </div>
          )}
        </div>

        {error && <Alert variant="danger">{error}</Alert>}
        {loading && <div className="text-center"><Spinner animation="border" /></div>}

        {challengeIdVerified && (
          <>
            {!loading && rows.length === 0 && !error && (
              <Alert variant="info">No weeks found for this challenge. Add your first week!</Alert>
            )}

            {rows.length > 0 && (
              <>
                <Table hover className="user-table align-items-center">
                  <thead>
                    <tr>
                      <th className="border-bottom">Week #</th>
                      <th className="border-bottom">Title</th>
                      <th className="border-bottom">Description</th>
                      <th className="border-bottom">Recipes</th>
                      <th className="border-bottom">Created At</th>
                      <th className="border-bottom">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedRows.map(r => <TableRow key={`week-${r._id}`} {...r} />)}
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
          </>
        )}

        {/* Add Week Modal */}
        <Modal show={showAddModal} onHide={() => setShowAddModal(false)} size="lg">
          <Modal.Header closeButton>
            <Modal.Title>Add New Week to Challenge</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <form>
              <div className="mb-3">
                <label>Week Number</label>
                <input
                  type="number"
                  className="form-control"
                  min="1"
                  value={newData.weekNumber}
                  onChange={(e) => setNewData({ ...newData, weekNumber: parseInt(e.target.value) || 1 })}
                  disabled={loading}
                />
              </div>
              <div className="mb-3">
                <label>Title</label>
                <input
                  type="text"
                  className="form-control"
                  value={newData.title}
                  onChange={(e) => setNewData({ ...newData, title: e.target.value })}
                  disabled={loading}
                  placeholder="Enter week title"
                />
              </div>
              <div className="mb-3">
                <label>Description</label>
                <textarea
                  className="form-control"
                  rows={3}
                  value={newData.description}
                  onChange={(e) => setNewData({ ...newData, description: e.target.value })}
                  disabled={loading}
                  placeholder="Enter week description"
                />
              </div>
              <div className="mb-3">
                <label>Recipes (JSON format)</label>
                <textarea
                  className="form-control"
                  rows={8}
                  value={JSON.stringify(newData.recipes, null, 2)}
                  onChange={(e) => {
                    try {
                      const parsed = JSON.parse(e.target.value);
                      setNewData({ ...newData, recipes: parsed });
                    } catch (error) {
                      // Invalid JSON, don't update state
                    }
                  }}
                  disabled={loading}
                  placeholder='Enter recipes array in JSON format (e.g., [{"_id": "recipe_id", ...}])'
                />
                <small className="text-muted">Paste your recipes array in JSON format</small>
              </div>
            </form>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowAddModal(false)} disabled={loading}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handleAddWeek} disabled={loading}>
              {loading ? <Spinner animation="border" size="sm" /> : 'Add Week'}
            </Button>
          </Modal.Footer>
        </Modal>

        {/* Week Details Modal */}
        <Modal show={showDetailsModal} onHide={() => setShowDetailsModal(false)} size="lg">
          <Modal.Header closeButton>
            <Modal.Title>Week Details</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            {detailsData && (
              <>
                <div className="mb-3">
                  <strong>Week Number:</strong> {detailsData.weekNumber}
                </div>
                <div className="mb-3">
                  <strong>Title:</strong> {detailsData.title}
                </div>
                <div className="mb-3">
                  <strong>Description:</strong> {detailsData.description}
                </div>
                <div className="mb-3">
                  <strong>Recipes:</strong>
                  <pre className="bg-light p-2 rounded" style={{ fontSize: '12px', maxHeight: '300px', overflow: 'auto' }}>
                    {JSON.stringify(detailsData.recipes, null, 2)}
                  </pre>
                </div>
                <div className="mb-3">
                  <strong>Created At:</strong> {new Date(detailsData.createdAt).toLocaleString()}
                </div>
              </>
            )}
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowDetailsModal(false)}>
              Close
            </Button>
          </Modal.Footer>
        </Modal>
      </Card.Body>
    </Card>
  );
};
