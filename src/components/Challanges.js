import React, { useEffect, useState, useMemo } from "react";
import { useHistory } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faAngleDown,
  faAngleUp,
  faArrowDown,
  faArrowUp,
} from "@fortawesome/free-solid-svg-icons";
import {
  Col,
  Row,
  Nav,
  Card,
  Image,
  Button,
  Table,
  ProgressBar,
  Pagination,
  Modal,
  Spinner,
  Alert,
  Form,
} from "@themesberg/react-bootstrap";
import { pageVisits, pageTraffic, pageRanking } from "../data/tables";
import { get, put, post, del } from "../services/api";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";

const ValueChange = ({ value, suffix }) => {
  const valueIcon = value < 0 ? faAngleDown : faAngleUp;
  const valueTxtColor = value < 0 ? "text-danger" : "text-success";

  return value ? (
    <span className={valueTxtColor}>
      <FontAwesomeIcon icon={valueIcon} />
      <span className="fw-bold ms-1">
        {Math.abs(value)}
        {suffix}
      </span>
    </span>
  ) : (
    "--"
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
          <FontAwesomeIcon
            icon={bounceIcon}
            className={`${bounceTxtColor} me-3`}
          />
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
            <Button variant="secondary" size="sm">
              See all
            </Button>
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
          {pageVisits.map((pv) => (
            <TableRow key={`page-visit-${pv.id}`} {...pv} />
          ))}
        </tbody>
      </Table>
    </Card>
  );
};

export const PageTrafficTable = () => {
  const TableRow = (props) => {
    const {
      id,
      source,
      sourceIcon,
      sourceIconColor,
      sourceType,
      category,
      rank,
      trafficShare,
      change,
    } = props;

    return (
      <tr>
        <td>
          <Card.Link href="#" className="text-primary fw-bold">
            {id}
          </Card.Link>
        </td>
        <td className="fw-bold">
          <FontAwesomeIcon
            icon={sourceIcon}
            className={`icon icon-xs text-${sourceIconColor} w-30`}
          />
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
              <ProgressBar
                variant="primary"
                className="progress-lg mb-0"
                now={trafficShare}
                min={0}
                max={100}
              />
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
            {pageTraffic.map((pt) => (
              <TableRow key={`page-traffic-${pt.id}`} {...pt} />
            ))}
          </tbody>
        </Table>
      </Card.Body>
    </Card>
  );
};

export const RankingTable = () => {
  const TableRow = (props) => {
    const {
      country,
      countryImage,
      overallRank,
      overallRankChange,
      travelRank,
      travelRankChange,
      widgetsRank,
      widgetsRankChange,
    } = props;

    return (
      <tr>
        <td className="border-0">
          <Card.Link href="#" className="d-flex align-items-center">
            <Image
              src={countryImage}
              className="image-small rounded-circle me-2"
            />
            <div>
              <span className="h6">{country}</span>
            </div>
          </Card.Link>
        </td>
        <td className="fw-bold border-0">{overallRank ? overallRank : "-"}</td>
        <td className="border-0">
          <ValueChange value={overallRankChange} />
        </td>
        <td className="fw-bold border-0">{travelRank ? travelRank : "-"}</td>
        <td className="border-0">
          <ValueChange value={travelRankChange} />
        </td>
        <td className="fw-bold border-0">{widgetsRank ? widgetsRank : "-"}</td>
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
            {pageRanking.map((r) => (
              <TableRow key={`ranking-${r.id}`} {...r} />
            ))}
          </tbody>
        </Table>
      </Card.Body>
    </Card>
  );
};

export const ChallengesTable = () => {
  const history = useHistory();
  const [currentPage, setCurrentPage] = useState(1);
  const [rows, setRows] = useState([]);
  const [paginationInfo, setPaginationInfo] = useState({ current: 1, pages: 1, total: 0 });
  const [itemsPerPage, setItemsPerPage] = useState(
    window.innerWidth < 768 ? 5 : 10
  );
  const [showModal, setShowModal] = useState(false);
  const [editData, setEditData] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showNewWeekModal, setShowNewWeekModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [detailsData, setDetailsData] = useState(null);
  const [showWeekModal, setShowWeekModal] = useState(false);
  const [showWeekRecipesModal, setShowWeekRecipesModal] = useState(false);
  const [recipeId, setRecipeId] = useState(null);
  const [weekData, setWeekData] = useState({
    weekNumber: 1,
    title: "",
    description: "",
    recipes: [],
    challengeId: null,
    weekId: null,
  });
  const [newData, setNewData] = useState({
    title: "",
    description: "",
    duration: 13,
    startDate: new Date("2025-10-03"),
  });
  const [recipes, setRecipes] = useState([]);
  const [selectedRecipes, setSelectedRecipes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [id, setId] = useState(null);

  const getRecipes = async () => {
    try {
      const response = await get("/admin/recipes");
      console.log("API Response Data - GET /admin/recipes:", response.data);
      const recipesData =
        response.data?.data?.recipes ||
        response.data?.recipes ||
        response.data ||
        [];
      setRecipes(recipesData);
    } catch (error) {
      console.error("Error fetching recipes:", error);
    }
  };

  // const weekRecipes = async (challengeId) => {
  //   try {
  //     const response = await get(`/admin/challenges/${challengeId}/weeks`);
  //     console.log("API Response Data - GET /admin/challenges/:id/weeks:", response.data?.data);
  //     const weeks = response.data?.data?.weeks || [];
  //     if (weeks.length > 0) {
  //       setWeekData({ ...weekData, challengeId, weekId: weeks[0]._id });
  //     } else {
  //       setError("No weeks found for this challenge. Please add a week first.");
  //       return;
  //     }
  //     setShowWeekRecipesModal(true);
  //     setSelectedRecipes([]);
  //   } catch (error) {
  //     setError("Failed to fetch weeks. Please try again.");
  //     console.error("Error fetching weeks:", error);
  //   }
  // };
  // useEffect(()=>{
  //   weekRecipes()
  // },[])
  

  const handleAddWeekRecipe = async () => {
    setLoading(true);
    setError(null);
    setSuccess(null);
    try {
      if (!weekData.weekId || !recipeId) {
        throw new Error("Week ID or Recipe ID is missing.");
      }

      const payload = {
        recipeId: recipeId,
      };
      console.log(
        `API Request - POST /admin/weeks/${weekData.weekId}/recipes:`,
        payload
      );
      const response = await post(`/admin/weeks/${weekData.weekId}/recipes`, payload);
      console.log("API Response - POST /admin/weeks/:weekId/recipes:", response.data?.data);

      if (response.data?.data?.challengeWeek) {
        setWeekData({
          ...weekData,
          weekId: response.data.data.challengeWeek._id,
          recipes: response.data.data.challengeWeek.recipes.map(recipe => recipe._id)
        });
        setSuccess("Recipe added successfully.");
      } else {
        setError("Failed to add recipe to week. Please try again.");
      }

      setShowWeekRecipesModal(false);
      setSelectedRecipes([]);
      await getChallenges();
    } catch (error) {
      setError(error.response?.data?.message || "Failed to add recipe to week. Please try again.");
      console.error("Error adding week recipe:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelWeekRecipe = async (recipeId, weekId) => {
    setLoading(true);
    setError(null);
    setSuccess(null);
    try {
      if (!weekId || !recipeId) {
        throw new Error("Week ID or Recipe ID is missing.");
      }
  
      console.log(`API Request - DELETE /admin/weeks/${weekId}/recipes/${recipeId}`);
     const response=   await del(`/admin/weeks/${weekId}/recipes/${recipeId}`);
     console.log("API Response - DELETE /admin/weeks/:weekId/recipes/:recipeId:", response.data?.data);
      setSuccess("Recipe deleted successfully.");
      await getChallenges();
    } catch (error) {
      setError(error.response?.data?.message || "Failed to delete recipe from week. Please try again.");
      console.error("Error deleting week recipe:", error);
    } finally {
      setLoading(false);
    }
  };

  const getChallenges = async (page = 1, limit = itemsPerPage) => {
    setLoading(true);
    setError(null);
    setSuccess(null);
    try {
      const response = await get(`/admin/challenges?page=${page}&limit=${limit}`);
      console.log("API Response Data - GET /admin/challenges:", response.data);
      const challengesData =
        response.data?.data?.challenges ||
        response.data?.challenges ||
        response.data ||
        [];

      // Extract pagination info from server response
      const pagination = response.data?.pagination || {
        current: page,
        pages: Math.ceil((response.data?.pagination?.total || challengesData.length) / limit),
        total: response.data?.pagination?.total || challengesData.length
      };

      setRows(challengesData);
      setPaginationInfo(pagination);
      setCurrentPage(page);
    } catch (error) {
      setError(error.response?.data?.message || "Failed to fetch challenges. Please try again.");
      console.error("Error fetching challenges:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getChallenges();
    getRecipes();
  }, []);

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= paginationInfo.pages) {
      getChallenges(newPage, itemsPerPage);
    }
    console.log("newPage", newPage);
  };

  useEffect(() => {
    const handleResize = () => {
      const newItemsPerPage = window.innerWidth < 768 ? 5 : 10;
      console.log('Window resize:', {
        windowWidth: window.innerWidth,
        newItemsPerPage,
        currentItemsPerPage: itemsPerPage
      });
      setItemsPerPage(newItemsPerPage);
      // Refetch current page with new limit
      if (currentPage > 0) {
        getChallenges(currentPage, newItemsPerPage);
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [itemsPerPage, currentPage]);

  const handleAddWeek = async (challengeId) => {
    setLoading(true);
    setError(null);
    setSuccess(null);
    try {
      const payload = {
        weekNumber: weekData.weekNumber,
        title: weekData.title,
        description: weekData.description,
        recipes: weekData.recipes,
      };
      console.log(`add week in challenge ${challengeId}/weeks:`, payload);
      const response = await post(
        `/admin/challenges/${challengeId}/weeks`,
        payload
      );
      console.log(
        "API Response Data - POST /admin/challenges/:id/weeks:",
        response.data?.data
      );
      setWeekData({
        ...weekData,
        weekId: response.data.data.challengeWeek._id,
        challengeId: challengeId,
      });
      setSuccess("Week added successfully.");
      setShowWeekModal(false);
      setShowWeekRecipesModal(true);
      setSelectedRecipes([]);
      await getChallenges();
    } catch (error) {
      setError(error.response?.data?.message || "Failed to add week. Please try again.");
      console.error("Error adding week:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleActivate = async (id) => {
    if (!window.confirm("Are you sure you want to activate this challenge?"))
      return;
    setLoading(true);
    setError(null);
    setSuccess(null);
    try {
      console.log(`API Request - PUT /admin/challenges/${id}/activate`);
      const response = await put(`/admin/challenges/${id}/activate`, {});
      console.log(
        "API Response - PUT /admin/challenges/:id/activate:",
        response
      );
      setSuccess("Challenge activated successfully.");
      await getChallenges();
    } catch (error) {
      setError(error.response?.data?.message || "Failed to activate challenge. Please try again.");
      console.error("Error activating challenge:", error);
    } finally {
      setLoading(false);
    }
  };

  

  const handleViewWeekDetails = async (challengeId) => {
    setLoading(true);
    setError(null);
    try {
      const response = await get(`/admin/challenges/${challengeId}/weeks`);
      const weeks = response.data?.data?.weeks || [];

      if (weeks.length > 0) {
        // Navigate to the first week
        history.push(`/challenge-weeks/${weeks[0]._id} `);
        console.log(weeks[0]._id)
      } else {
        setError('No weeks found for this challenge. Please add a week first.');
      }
    } catch (error) {
      setError('Failed to fetch weeks. Please try again.');
      console.error('Error fetching weeks:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = async () => {
    setLoading(true);
    setError(null);
    setSuccess(null);
    try {
      const payload = {
        title: newData.title,
        description: newData.description,
        duration: newData.duration,
        startDate: newData.startDate.toISOString().split("T")[0],
      };
      console.log("API Request Payload - POST /admin/challenges:", payload);
      const response = await post("/admin/challenges", payload);
      console.log("API Response Data - POST /admin/challenges:", response.data);
      setSuccess("Challenge added successfully.");
      await getChallenges();
      setShowAddModal(false);
      setNewData({
        title: "",
        description: "",
        duration: newData.duration,
        startDate: newData.startDate,
      });
    } catch (error) {
      setError(error.response?.data?.message || "Failed to add challenge. Please try again.");
      console.error("Error adding challenge:", error);
    } finally {
      setLoading(false);
    }
  };

  const truncateText = (text, maxWords = 5) => {
    if (!text) return "";
    const words = text.toString().split(" ");
    if (words.length <= maxWords) return text;
    return words.slice(0, maxWords).join(" ") + "...";
  };

  const truncateToChars = (text, maxChars = 10) => {
    if (!text) return "";
    if (text.length <= maxChars) return text;
    return text.substring(0, maxChars) + "...";
  };

  const TableRow = ({
    _id,
    title,
    description,
    duration,
    startDate,
    endDate,
    isActive,
    status,
    createdAt,
    createdBy,
  }) => {
    const statusColor =
      status === "active"
        ? "success"
        : status === "draft"
        ? "warning"
        : "danger";

    return (
      <tr>
        <td>
          <span className="fw-normal">{truncateText(title, 2)}</span>
        </td>
        <td>
          <span
            className="fw-normal"
            style={{
              maxWidth: "140px",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            {truncateToChars(description, 10)}
          </span>
        </td>
        <td>
          <span className="fw-normal">{duration}</span>
        </td>
        <td>
          <span className="fw-normal">
            {new Date(startDate).toLocaleDateString()}
          </span>
        </td>
        <td>
          <span className="fw-normal">
            {new Date(endDate).toLocaleDateString()}
          </span>
        </td>
        <td>
          <span className={`fw-normal text-${statusColor}`}>{status}</span>
        </td>
        <td>
          <span className="fw-normal">
            {new Date(createdAt).toLocaleDateString()}
          </span>
        </td>
        <td>
          <Button
            variant="info"
            size="sm"
            className="me-2"
            onClick={() => {
              handleViewWeekDetails(_id);
            }}
          >
            Details
          </Button>
          {status === "active" && (
            <Button
              variant="primary"
              size="sm"
              className="me-2"
              onClick={() => {
                setWeekData({
                  ...weekData,
                  challengeId: _id,
                });
                setShowWeekModal(true);
              }}
              disabled={loading}
            >
              Add Week
            </Button>
          )}
          {/* {status === "active" && (
            <Button
              variant="info"
              size="sm" 
              className="me-2"
              onClick={() => weekRecipes(_id)}
            >
              Week Recipes
            </Button>
          )} */}
          {!isActive && (
            <Button
              variant="success"
              size="sm"
              className="me-2"
              onClick={() => handleActivate(_id)}
            >
              Activate
            </Button>
          )}
          {isActive && (
            <Button
              variant="danger"
              size="sm"
              className="me-2"
              onClick={() => handleDelWeekRecipe(recipeId, weekData.weekId)}
            >
              Delete
            </Button>
          )}
        </td>
      </tr>
    );
  };

  return (
    <Card border="light" className="table-wrapper table-responsive shadow-sm">
      <Card.Header style={{ backgroundColor: "#001f3f", color: "white" }}>
        <div className="d-flex justify-content-between align-items-center">
          <h5 className="mb-0 text-white">Challenges Table</h5>
          <Button
            variant="light"
            onClick={() => setShowAddModal(true)}
            disabled={loading}
          >
            Add New
          </Button>
        </div>
      </Card.Header>
      <Card.Body className="pt-0">
        {success && <Alert variant="success">{success}</Alert>}
        {error && <Alert variant="danger">{error}</Alert>}
        {loading && (
          <div className="text-center">
            <Spinner animation="border" />
          </div>
        )}
        {!loading && rows.length === 0 && !error && (
          <Alert variant="info">No challenges found.</Alert>
        )}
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
                {rows.map((r) => (
                  <TableRow key={`challenge-${r._id}`} {...r} />
                ))}
              </tbody>
            </Table>
            <Card.Footer className="px-3 border-0 d-lg-flex align-items-center justify-content-between">
              <Nav>
                <Pagination className="mb-2 mb-lg-0">
                  <Pagination.Prev
                    onClick={() => handlePageChange(currentPage - 1)}
                    // disabled={currentPage === 1 || loading}
                  >
                    Previous
                  </Pagination.Prev>
                  {paginationInfo.pages > 0 && [...Array(paginationInfo.pages)].map((_, i) => (
                    <Pagination.Item
                      key={i}
                      active={i + 1 === currentPage}
                      onClick={() => handlePageChange(i + 1)}
                      // disabled={loading}
                    >
                      {i + 1}
                    </Pagination.Item>
                  ))}
                  <Pagination.Next
                    onClick={() => handlePageChange(currentPage + 1)}

                    disabled={currentPage === paginationInfo.pages || loading}
                  >
                    Next
                  </Pagination.Next>
                </Pagination>
              </Nav>
              <small className="fw-bold">
                Showing <b>{rows.length}</b> out of{" "}
                <b>{paginationInfo.total}</b> entries (Page {currentPage} of {paginationInfo.pages})
              </small>
            </Card.Footer>
          </>
        )}

        {/* Add Modal */}
        <Modal
          show={showAddModal}
          onHide={() => setShowAddModal(false)}
          size="lg"
        >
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
                  onChange={(e) =>
                    setNewData({ ...newData, title: e.target.value })
                  }
                  disabled={loading}
                />
              </div>
              <div className="mb-3">
                <label>Description</label>
                <textarea
                  className="form-control"
                  rows={2}
                  value={newData.description}
                  onChange={(e) =>
                    setNewData({ ...newData, description: e.target.value })
                  }
                  disabled={loading}
                />
              </div>
              <div className="mb-3">
                <label>Duration (weeks)</label>
                <select
                  className="form-control"
                  value={newData.duration}
                  onChange={(e) =>
                    setNewData({
                      ...newData,
                      duration: parseInt(e.target.value),
                    })
                  }
                  disabled={loading}
                >
                  <option value={13}>13 weeks</option>
                  <option value={26}>26 weeks</option>
                </select>
              </div>
              <div className="mb-3">
                <label>Start Date</label>
                <DatePicker
                  selected={newData.startDate}
                  onChange={(date) =>
                    setNewData({ ...newData, startDate: date })
                  }
                  className="form-control"
                  disabled={loading}
                />
              </div>
            </form>
          </Modal.Body>
          <Modal.Footer>
            <Button
              variant="secondary"
              onClick={() => setShowAddModal(false)}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button variant="primary" onClick={handleAdd} disabled={loading}>
              {loading ? <Spinner animation="border" size="sm" /> : "Add"}
            </Button>
          </Modal.Footer>
        </Modal>

        {/* Details Modal */}
        <Modal
          show={showDetailsModal}
          onHide={() => setShowDetailsModal(false)}
          size="lg"
        >
          <Modal.Header closeButton>
            <Modal.Title>Challenge Details</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            {detailsData && (
              <>
                <p>
                  <strong>ID:</strong> {detailsData._id}
                </p>
                <p>
                  <strong>Title:</strong> {detailsData.title}
                </p>
                <p>
                  <strong>Description:</strong> {detailsData.description}
                </p>
                <p>
                  <strong>Duration:</strong> {detailsData.duration} weeks
                </p>
                <p>
                  <strong>Start Date:</strong>{" "}
                  {new Date(detailsData.startDate).toLocaleDateString()}
                </p>
                <p>
                  <strong>End Date:</strong>{" "}
                  {new Date(detailsData.endDate).toLocaleDateString()}
                </p>
                <p>
                  <strong>Status:</strong> {detailsData.status}
                </p>
                <p>
                  <strong>Active:</strong> {detailsData.isActive ? "Yes" : "No"}
                </p>
                <p>
                  <strong>Participant Count:</strong>{" "}
                  {detailsData.participantCount}
                </p>
                <p>
                  <strong>Created By:</strong> {detailsData.createdBy?.name} (
                  {detailsData.createdBy?.email})
                </p>
                <p>
                  <strong>Created At:</strong>{" "}
                  {new Date(detailsData.createdAt).toLocaleString()}
                </p>
                <p>
                  <strong>Updated At:</strong>{" "}
                  {new Date(detailsData.updatedAt).toLocaleString()}
                </p>
              </>
            )}
          </Modal.Body>
          <Modal.Footer>
            <Button
              variant="secondary"
              onClick={() => setShowDetailsModal(false)}
              disabled={loading}
            >
              Close
            </Button>
          </Modal.Footer>
        </Modal>

        {/* Add Week Modal */}
        <Modal
          show={showWeekModal}
          onHide={() => setShowWeekModal(false)}
          size="lg"
        >
          <Modal.Header closeButton>
            <Modal.Title>Add New Week</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <form>
              <div className="mb-3">
                <label>Week Number</label>
                <input
                  type="number"
                  className="form-control"
                  value={weekData.weekNumber}
                  onChange={(e) =>
                    setWeekData({
                      ...weekData,
                      weekNumber: parseInt(e.target.value),
                    })
                  }
                  disabled={loading || uploading}
                />
              </div>
              <div className="mb-3">
                <label>Title</label>
                <input
                  type="text"
                  className="form-control"
                  value={weekData.title}
                  onChange={(e) =>
                    setWeekData({ ...weekData, title: e.target.value })
                  }
                  disabled={loading || uploading}
                />
              </div>
              <div className="mb-3">
                <label>Description</label>
                <textarea
                  className="form-control"
                  rows={2}
                  value={weekData.description}
                  onChange={(e) =>
                    setWeekData({ ...weekData, description: e.target.value })
                  }
                  disabled={loading || uploading}
                />
              </div>
              <div className="mb-3">
                <label className="form-label fw-bold text-dark">
                  Select Recipe
                </label>
                <div className="recipe-dropdown-container">
                  <Form.Select
                    value={
                      weekData.recipes.length > 0 ? weekData.recipes[0] : ""
                    }
                    onChange={(e) => {
                      setWeekData({ ...weekData, recipes: [e.target.value] });
                    }}
                    disabled={loading || uploading}
                    className="form-select recipe-select"
                    style={{
                      minHeight: "45px",
                      fontSize: "16px",
                      borderRadius: "8px",
                      border: "2px solid #e3e6f0",
                      boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
                      transition: "all 0.3s ease",
                      backgroundColor: "#fff",
                      padding: "12px 16px",
                    }}
                    onFocus={(e) => {
                      e.target.style.borderColor = "#0d6efd";
                      e.target.style.boxShadow =
                        "0 4px 8px rgba(13, 110, 253, 0.2)";
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = "#e3e6f0";
                      e.target.style.boxShadow = "0 2px 4px rgba(0,0,0,0.1)";
                    }}
                  >
                    <option value="">Choose a recipe...</option>
                    {recipes.map((recipe) => (
                      <option key={recipe._id} value={recipe._id}>
                        {`${recipe.title} - ${recipe.description?.substring(
                          0,
                          50
                        )}${recipe.description?.length > 50 ? "..." : ""}`}
                      </option>
                    ))}
                  </Form.Select>
                </div>
                {recipes.length === 0 && !loading && (
                  <div className="text-center text-muted mt-2">
                    <small>
                      No recipes available. Please add recipes first.
                    </small>
                  </div>
                )}
              </div>
            </form>
          </Modal.Body>
          <Modal.Footer>
            <Button
              variant="secondary"
              onClick={() => setShowWeekModal(false)}
              disabled={loading || uploading}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              onClick={() => handleAddWeek(weekData.challengeId)}
              disabled={loading || uploading}
            >
              {loading || uploading ? (
                <Spinner animation="border" size="sm" />
              ) : (
                "Add Week"
              )}
            </Button>
            



          </Modal.Footer>
        </Modal>

        {/* Week Recipes Modal */}
        <Modal
          show={showWeekRecipesModal}
          onHide={() => setShowWeekRecipesModal(false)}
          size="lg"
        >
          <Modal.Header closeButton>
            <Modal.Title>Add Week Recipes</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <form>
              <div className="mb-3">
                <label className="form-label fw-bold text-dark">
                  Select Recipe
                </label>
                <div className="recipe-dropdown-container">
                  <Form.Select
                    value={selectedRecipes.length > 0 ? selectedRecipes[0] : ""}
                    onChange={(e) => {
                      setSelectedRecipes([e.target.value]);
                      setRecipeId(e.target.value);
                    }}
                    disabled={loading || uploading}
                    className="form-select recipe-select"
                    style={{
                      minHeight: "45px",
                      fontSize: "16px",
                      borderRadius: "8px",
                      border: "2px solid #e3e6f0",
                      boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
                      transition: "all 0.3s ease",
                      backgroundColor: "#fff",
                      padding: "12px 16px",
                    }}
                    onFocus={(e) => {
                      e.target.style.borderColor = "#0d6efd";
                      e.target.style.boxShadow =
                        "0 4px 8px rgba(13, 110, 253, 0.2)";
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = "#e3e6f0";
                      e.target.style.boxShadow = "0 2px 4px rgba(0,0,0,0.1)";
                    }}
                  >
                    <option value="">Choose a recipe...</option>
                    {recipes.map((recipe) => (
                      <option key={recipe._id} value={recipe._id}>
                        {`${recipe.title} - ${recipe.description?.substring(
                          0,
                          50
                        )}${recipe.description?.length > 50 ? "..." : ""}`}
                      </option>
                    ))}
                  </Form.Select>
                </div>
                {recipes.length === 0 && !loading && (
                  <div className="text-center text-muted mt-2">
                    <small>
                      No recipes available. Please add recipes first.
                    </small>
                  </div>
                )}
              </div>
              {selectedRecipes.length > 0 && (
                <div className="mb-3">
                  <label className="form-label fw-bold text-dark">
                    Selected Recipe
                  </label>
                  <ul>
                    {selectedRecipes.map((recipeId) => {
                      const recipe = recipes.find((r) => r._id === recipeId);
                      return recipe ? (
                        <li
                          key={recipeId}
                          className="d-flex justify-content-between align-items-center"
                        >
                          <span>
                            {recipe.title} -{" "}
                            {recipe.description?.substring(0, 50)}
                            {recipe.description?.length > 50 ? "..." : ""}
                          </span>
                          
                        </li>
                      ) : null;
                    })}
                  </ul>
                </div>
              )}
            </form>
          </Modal.Body>
          <Modal.Footer>
            <Button
              variant="secondary"
              onClick={() => setShowWeekRecipesModal(false)}
              disabled={loading || uploading}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              onClick={handleAddWeekRecipe}
              disabled={
                loading ||
                uploading ||
                !selectedRecipes.length ||
                !weekData.weekId
              }
            >
              {loading || uploading ? (
                <Spinner animation="border" size="sm" />
              ) : (
                "Add Recipe"
              )}
            </Button>
          </Modal.Footer>
        </Modal>
      </Card.Body>
    </Card>
  );
};