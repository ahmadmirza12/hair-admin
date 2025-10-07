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

export const RecipesTable = () => {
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
    image: '',
    videoUrl: '',
    ingredients: [{ title: '', quantity: '' }],
    steps: [''],
    benefits: [''],
    weekStartDate: new Date('2025-10-03'),
    weekEndDate: new Date('2025-10-03'),
    isActive: true,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [uploading, setUploading] = useState(false);
  const getRecipes = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await get("/admin/recipes");
 
      console.log('API Response Data - GET /admin/recipes:', response.data);
      const recipesData = response.data?.data?.recipes || response.data?.recipes || response.data || [];
      setRows(recipesData);
    } catch (error) {
      setError("Failed to fetch recipes. Please try again.");
      console.error("Error fetching recipes:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getRecipes();
  }, []);

  const itemsPerPage = window.innerWidth < 768 ? 5 : 10;
  const totalPages = Math.ceil(rows.length / itemsPerPage);
  const paginatedRows = rows.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this recipe?")) return;
    setLoading(true);
    setError(null);
    try {
      console.log(`API Request - DELETE /admin/recipes/${id}`);
      const response = await del(`/admin/recipes/${id}`);
      console.log('API Response - DELETE /admin/recipes/:id:', response);
      await getRecipes();
    } catch (error) {
      setError("Failed to delete recipe. Please try again.");
      console.error("Error deleting recipe:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleUploadImage = async (file) => {
    if (!file) return;
    setUploading(true);
    const formData = new FormData();
    formData.append('file', file);
    try {
      const response = await post("/files/upload", formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      console.log('API Response Data - POST /files/upload:', response.data);
      return response.data?.data?.fileUrl || response.data?.fileUrl || response.data?.url || ''; // Handle unified file upload response structure
    } catch (error) {
      console.error("Error uploading video:", error);
      setError("Failed to upload video.");
      return '';
    } finally {
      setUploading(false);
    }
  };
  const handleUploadVideo = async (file) => {
    if (!file) return;
    setUploading(true);
    const formData = new FormData();
    formData.append('file', file);
    try {
      const response = await post("/files/upload", formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      console.log('API Response Data - POST /files/upload:', response.data);
      return response.data?.data?.fileUrl || response.data?.fileUrl || response.data?.url || ''; // Handle unified file upload response structure
    } catch (error) {
      console.error("Error uploading video:", error);
      setError("Failed to upload video.");
      return '';
    } finally {
      setUploading(false);
    }
  };

  const handleEdit = (row) => {
    setEditData({
      ...row,
      weekStartDate: new Date(row.weekStartDate),
      weekEndDate: new Date(row.weekEndDate),
      ingredients: Array.isArray(row.ingredients) ? row.ingredients : [],
      steps: Array.isArray(row.steps) ? row.steps : [],
      benefits: Array.isArray(row.benefits) ? row.benefits : [],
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
        image: editData.image,
        videoUrl: editData.videoUrl,
        ingredients: editData.ingredients.filter(ing => ing.title && ing.quantity),
        steps: editData.steps.filter(step => step.trim()),
        benefits: editData.benefits.filter(ben => ben.trim()),
        weekStartDate: editData.weekStartDate.toISOString().split('T')[0],
        weekEndDate: editData.weekEndDate.toISOString().split('T')[0],
        isActive: editData.isActive,
      };
      console.log('API Request Payload - PUT /admin/recipes/:id:', payload);
      const response = await put(`/admin/recipes/${editData._id}`, payload);
      console.log('API Response Data - PUT /admin/recipes/:id:', response.data);
      await getRecipes();
      setShowModal(false);
      setEditData(null);
    } catch (error) {
      setError("Failed to update recipe. Please try again.");
      console.error("Error updating recipe:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleViewDetails = async (id) => {
    setLoading(true);
    setError(null);
    try {
      const response = await get(`/admin/recipes/${id}`);
      console.log('API Response Data - GET /admin/recipes/:id:', response.data);
      const recipeData = response.data?.data?.recipe || response.data?.recipe || response.data || {};
      setDetailsData({
        ...recipeData,
        weekStartDate: new Date(recipeData.weekStartDate),
        weekEndDate: new Date(recipeData.weekEndDate),
      });
      setShowDetailsModal(true);
    } catch (error) {
      setError("Failed to fetch recipe details. Please try again.");
      console.error("Error fetching recipe details:", error);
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
        image: newData.image,
        videoUrl: newData.videoUrl,
        ingredients: newData.ingredients.filter(ing => ing.title && ing.quantity),
        steps: newData.steps.filter(step => step.trim()),
        benefits: newData.benefits.filter(ben => ben.trim()),
        weekStartDate: newData.weekStartDate.toISOString().split('T')[0],
        weekEndDate: newData.weekEndDate.toISOString().split('T')[0],
        isActive: newData.isActive,
      };
      console.log('API Request Payload - POST /admin/recipes:', payload);
      const response = await post("/admin/recipes", payload);
      console.log('API Response Data - POST /admin/recipes:', response.data);
      await getRecipes();
      setShowAddModal(false);
      setNewData({
        title: '',
        description: '',
        image: '',
        videoUrl: '',
        ingredients: [{ title: '', quantity: '' }],
        steps: [''],
        benefits: [''],
        weekStartDate: new Date('2025-10-03'),
        weekEndDate: new Date('2025-10-03'),
        isActive: true,
      });
    } catch (error) {
      setError("Failed to add recipe. Please try again.");
      console.error("Error adding recipe:", error);
    } finally {
      setLoading(false);
    }
  };

  const updateArrayField = (field, value, index, subField = null) => {
    const updater = (data) => {
      if (subField) {
        const newArr = [...data[field]];
        newArr[index] = { ...newArr[index], [subField]: value };
        return { ...data, [field]: newArr };
      } else {
        const newArr = [...data[field]];
        newArr[index] = value;
        return { ...data, [field]: newArr };
      }
    };
    if (editData) {
      setEditData(updater(editData));
    } else {
      setNewData(updater(newData));
    }
  };

  const addArrayItem = (field) => {
    const adder = (data) => {
      const newArr = [...data[field]];
      if (field === 'ingredients') {
        newArr.push({ title: '', quantity: '' });
      } else {
        newArr.push('');
      }
      return { ...data, [field]: newArr };
    };
    if (editData) {
      setEditData(adder(editData));
    } else {
      setNewData(adder(newData));
    }
  };

  const handleImageChange = async (e, isEdit = false) => {
    const file = e.target.files[0];
    if (file) {
      // Check if it's a video file
      const isVideo = file.type.startsWith('video/');

      let uploadUrl;
      if (isVideo) {
        uploadUrl = await handleUploadVideo(file);
      } else {
        uploadUrl = await handleUploadImage(file);
      }

      if (uploadUrl) {
        if (isEdit && editData) {
          if (isVideo) {
            setEditData({ ...editData, videoUrl: uploadUrl });
          } else {
            setEditData({ ...editData, image: uploadUrl });
          }
        } else {
          if (isVideo) {
            setNewData({ ...newData, videoUrl: uploadUrl });
          } else {
            setNewData({ ...newData, image: uploadUrl });
          }
        }
      }
    }
  };

  const removeArrayItem = (field, index) => {
    const remover = (data) => {
      const newArr = [...data[field]];
      newArr.splice(index, 1);
      return { ...data, [field]: newArr };
    };
    if (editData) {
      setEditData(remover(editData));
    } else {
      setNewData(remover(newData));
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

  const TableRow = ({ _id, title, description, ingredients, steps, benefits, image, videoUrl, weekStartDate, weekEndDate, isActive, createdAt, createdBy }) => {
    const formatArray = (arr, type) => {
      if (!Array.isArray(arr) || arr.length === 0) return 'None';
      if (type === 'ingredients') {
        const firstIngredient = arr.slice(0, 1).map(ing => `${ing.title}: ${ing.quantity}`).join(', ');
        return truncateToChars(firstIngredient, 10) + (arr.length > 1 ? '...' : '');
      }
      // For steps and benefits, truncate each item to 20 characters and show first 2
      const truncatedItems = arr.slice(0, 2).map(item => truncateToChars(item, 10));
      return truncatedItems.join(', ') + (arr.length > 2 ? '...' : '');
    };

    return (
      <tr>
        {/* <td><span className="fw-normal">{_id?.substring(0, 8)}...</span></td> */}
        <td><span className="fw-normal">{truncateText(title, 2)}</span></td>
        <td><span className="fw-normal" style={{ maxWidth: '140px', overflow: 'hidden', textOverflow: 'ellipsis' }}>{truncateToChars(description, 10)}</span></td>
        <td><span className="fw-normal">{formatArray(ingredients, 'ingredients')}</span></td>
        <td><span className="fw-normal">{formatArray(steps, 'steps')}</span></td>
        {/* <td><span className="fw-normal">{formatArray(benefits, 'benefits')}</span></td> */}
        <td><span className="fw-normal">{new Date(weekStartDate).toLocaleDateString()}</span></td>
        <td><span className="fw-normal">{new Date(weekEndDate).toLocaleDateString()}</span></td>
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
          <Button variant="warning" size="sm" className="me-2" onClick={() => handleEdit({ _id, title, description, ingredients, steps, benefits, image, videoUrl, weekStartDate, weekEndDate, isActive, createdAt, createdBy })}>
            Edit
          </Button>
          <Button variant="danger" size="sm" onClick={() => handleDelete(_id)}>
            Delete
          </Button>
        </td>
      </tr>
    );
  };

  const renderArrayInputs = (field, type, data) => {
    const arr = data[field] || (type === 'ingredients' ? [{ title: '', quantity: '' }] : ['']);
    return (
      <div className="mb-3">
        <label>{type.charAt(0).toUpperCase() + type.slice(1)}</label>
        {arr.map((item, index) => (
          <div key={index} className="row mb-2">
            {type === 'ingredients' ? (
              <>
                <div className="col-md-5">
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Ingredient title"
                    value={item.title}
                    onChange={(e) => updateArrayField(field, e.target.value, index, 'title')}
                    disabled={loading}
                  />
                </div>
                <div className="col-md-5">
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Quantity"
                    value={item.quantity}
                    onChange={(e) => updateArrayField(field, e.target.value, index, 'quantity')}
                    disabled={loading}
                  />
                </div>
              </>
            ) : (
              <div className="col-md-10">
                <input
                  type="text"
                  className="form-control"
                  value={item}
                  onChange={(e) => updateArrayField(field, e.target.value, index)}
                  disabled={loading}
                />
              </div>
            )}
            <div className="col-md-2">
              <Button variant="danger" size="sm" onClick={() => removeArrayItem(field, index)} disabled={loading || arr.length === 1}>
                Remove
              </Button>
            </div>
          </div>
        ))}
        <Button variant="secondary" size="sm" onClick={() => addArrayItem(field)} disabled={loading}>
          Add {type}
        </Button>
      </div>
    );
  };

  return (
    <Card border="light" className="table-wrapper table-responsive shadow-sm">
      <Card.Header style={{ backgroundColor: '#001f3f', color: 'white' }}>
        <div className="d-flex justify-content-between align-items-center">
          <h5 className="mb-0 text-white">Recipes Table</h5>
          <Button variant="light" onClick={() => setShowAddModal(true)} disabled={loading}>
            Add New
          </Button>
        </div>
      </Card.Header>
      <Card.Body className="pt-0">
        {error && <Alert variant="danger">{error}</Alert>}
        {loading && <div className="text-center"><Spinner animation="border" /></div>}
        {!loading && rows.length === 0 && !error && <Alert variant="info">No recipes found.</Alert>}
        {rows.length > 0 && (
          <>
            <Table hover className="user-table align-items-center">
              <thead>
                <tr>
                  {/* <th className="border-bottom">#ID</th> */}
                  <th className="border-bottom">Title</th>
                  <th className="border-bottom">Description</th>
                  <th className="border-bottom">Ingredients</th>
                  <th className="border-bottom">Steps</th>
                  {/* <th className="border-bottom">Benefits</th> */}
                  <th className="border-bottom">Week Start</th>
                  <th className="border-bottom">Week End</th>
                  <th className="border-bottom">Status</th>
                  <th className="border-bottom">Created At</th>
                  <th className="border-bottom">Action</th>
                </tr>
              </thead>
              <tbody>
                {paginatedRows.map(r => <TableRow key={`recipe-${r._id}`} {...r} />)}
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
            <Modal.Title>Edit Recipe</Modal.Title>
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
                  <label>Image</label>
                  <input
                    type="file"
                    className="form-control"
                    onChange={(e) => handleImageChange(e, true)}
                    disabled={loading || uploading}
                  />
                  {editData.image && <small className="text-muted">Current: {editData.image}</small>}
                </div>
                <div className="mb-3">
                  <label>Video</label>
                  <input
                    type="file"
                    className="form-control"
                    accept="video/*"
                    onChange={(e) => handleImageChange(e, true)}
                    disabled={loading || uploading}
                  />
                  {editData.videoUrl && <small className="text-muted">Current: {editData.videoUrl}</small>}
                </div>
                {renderArrayInputs('ingredients', 'ingredients', editData)}
                {renderArrayInputs('steps', 'steps', editData)}
                {renderArrayInputs('benefits', 'benefits', editData)}
                <div className="row mb-3">
                  <div className="col-md-6">
                    <label>Week Start Date</label>
                    <DatePicker
                      selected={editData.weekStartDate}
                      onChange={(date) => setEditData({ ...editData, weekStartDate: date })}
                      className="form-control"
                      disabled={loading}
                    />
                  </div>
                  <div className="col-md-6">
                    <label>Week End Date</label>
                    <DatePicker
                      selected={editData.weekEndDate}
                      onChange={(date) => setEditData({ ...editData, weekEndDate: date })}
                      className="form-control"
                      disabled={loading}
                    />
                  </div>
                </div>
                <div className="mb-3">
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
            <Button variant="primary" onClick={handleSave} disabled={loading || uploading}>
              {loading ? <Spinner animation="border" size="sm" /> : 'Save Changes'}
            </Button>
          </Modal.Footer>
        </Modal>

        {/* Add Modal */}
        <Modal show={showAddModal} onHide={() => setShowAddModal(false)} size="lg">
          <Modal.Header closeButton>
            <Modal.Title>Add New Recipe</Modal.Title>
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
                <label>Image</label>
                <input
                  type="file"
                  className="form-control"
                  onChange={(e) => handleImageChange(e, false)}
                  disabled={loading || uploading}
                />
                {newData.image && <small className="text-muted">Uploaded: {newData.image}</small>}
              </div>
              <div className="mb-3">
                <label>Video</label>
                <input
                  type="file"
                  className="form-control"
                  accept="video/*"
                  onChange={(e) => handleImageChange(e, false)}
                  disabled={loading || uploading}
                />
                {newData.videoUrl && <small className="text-muted">Uploaded: {newData.videoUrl}</small>}
              </div>
              {renderArrayInputs('ingredients', 'ingredients', newData)}
              {renderArrayInputs('steps', 'steps', newData)}
              {renderArrayInputs('benefits', 'benefits', newData)}
              <div className="row mb-3">
                <div className="col-md-6">
                  <label>Week Start Date</label>
                  <DatePicker
                    selected={newData.weekStartDate}
                    onChange={(date) => setNewData({ ...newData, weekStartDate: date })}
                    className="form-control"
                    disabled={loading}
                  />
                </div>
                <div className="col-md-6">
                  <label>Week End Date</label>
                  <DatePicker
                    selected={newData.weekEndDate}
                    onChange={(date) => setNewData({ ...newData, weekEndDate: date })}
                    className="form-control"
                    disabled={loading}
                  />
                </div>
              </div>
              <div className="mb-3">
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
            <Button variant="primary" onClick={handleAdd} disabled={loading || uploading}>
              {loading ? <Spinner animation="border" size="sm" /> : 'Add'}
            </Button>
          </Modal.Footer>
        </Modal>

        {/* Details Modal */}
        <Modal show={showDetailsModal} onHide={() => setShowDetailsModal(false)} size="lg">
          <Modal.Header closeButton style={{ backgroundColor: "#001f3f", color: "white" }}>
            <Modal.Title className="d-flex align-items-center">
              <i className="fas fa-utensils me-2"></i>
              Recipe Details
            </Modal.Title>
          </Modal.Header>
          <Modal.Body style={{ backgroundColor: "#f8f9fa" }}>
            {detailsData && (
              <div className="recipe-details-container">
                {/* Header Section */}
                <div className=" mb-4 p-3" style={{ backgroundColor: "white", borderRadius: "10px", boxShadow: "0 2px 4px rgba(0,0,0,0.1)" }}>
                  <h3 className="mb-2" style={{ color: "#001f3f" }}>{detailsData.title}</h3>
                  <p className="text-muted mb-0">{detailsData.description}</p>
                </div>

                <div className="row">
                  {/* Left Column - Main Info */}
                  <div className="col-md-8">
                    {/* Recipe Image */}
                    {detailsData.image && (
                      <div className="mb-4">
                        <h5 className="mb-3" style={{ color: "#001f3f" }}>
                          <i className="fas fa-image me-2"></i>Recipe Image
                        </h5>
                        <div>
                          <img
                            src={detailsData.image}
                            alt="Recipe"
                            style={{
                              width: '200px',
                              height: '200px',
                              objectFit: 'cover',
                              borderRadius: '10px',
                              boxShadow: '0 4px 8px rgba(0,0,0,0.1)'
                            }}
                          />
                        </div>
                      </div>
                    )}

                    {/* Video URL */}
                    {detailsData.videoUrl && (
                      <div className="mb-4">
                        <h5 className="mb-3" style={{ color: "#001f3f" }}>
                          <i className="fab fa-youtube me-2"></i>Video Tutorial
                        </h5>
                        <div style={{ backgroundColor: "#e3f2fd", padding: "10px", borderRadius: "8px", borderLeft: "4px solid #2196f3" }}>
                          <a href={detailsData.videoUrl} target="_blank" rel="noopener noreferrer" style={{ color: "#1976d2", textDecoration: "none" }}>
                            <i className="fas fa-external-link-alt me-2"></i>
                            {detailsData.videoUrl}
                          </a>
                        </div>
                      </div>
                    )}

                    {/* Ingredients */}
                    <div className="mb-4">
                      <h5 className="mb-3" style={{ color: "#001f3f" }}>
                        <i className="fas fa-list-ul me-2"></i>Ingredients
                      </h5>
                      <div style={{ backgroundColor: "white", padding: "15px", borderRadius: "8px", boxShadow: "0 2px 4px rgba(0,0,0,0.05)" }}>
                        {Array.isArray(detailsData.ingredients) && detailsData.ingredients.length > 0 ? (
                          <div className="row">
                            {detailsData.ingredients.map((ing, index) => (
                              <div key={index} className="col-md-6 mb-2">
                                <div style={{ backgroundColor: "#f8f9fa", padding: "8px 12px", borderRadius: "6px", borderLeft: "3px solid #28a745" }}>
                                  <strong>{ing.title}:</strong> {ing.quantity}
                                </div>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="text-muted mb-0">No ingredients listed</p>
                        )}
                      </div>
                    </div>

                    {/* Steps */}
                    <div className="mb-4">
                      <h5 className="mb-3" style={{ color: "#001f3f" }}>
                        <i className="fas fa-list-ol me-2"></i>Instructions
                      </h5>
                      <div style={{ backgroundColor: "white", padding: "15px", borderRadius: "8px", boxShadow: "0 2px 4px rgba(0,0,0,0.05)" }}>
                        {Array.isArray(detailsData.steps) && detailsData.steps.length > 0 ? (
                          <ol style={{ paddingLeft: "20px" }}>
                            {detailsData.steps.map((step, index) => (
                              <li key={index} style={{ marginBottom: "10px", lineHeight: "1.6" }}>
                                {step}
                              </li>
                            ))}
                          </ol>
                        ) : (
                          <p className="text-muted mb-0">No instructions available</p>
                        )}
                      </div>
                    </div>

                    {/* Benefits */}
                    <div className="mb-4">
                      <h5 className="mb-3" style={{ color: "#001f3f" }}>
                        <i className="fas fa-star me-2"></i>Benefits
                      </h5>
                      <div style={{ backgroundColor: "white", padding: "15px", borderRadius: "8px", boxShadow: "0 2px 4px rgba(0,0,0,0.05)" }}>
                        {Array.isArray(detailsData.benefits) && detailsData.benefits.length > 0 ? (
                          <ul style={{ paddingLeft: "20px" }}>
                            {detailsData.benefits.map((benefit, index) => (
                              <li key={index} style={{ marginBottom: "8px", lineHeight: "1.6" }}>
                                {benefit}
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <p className="text-muted mb-0">No benefits listed</p>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Right Column - Recipe Info */}
                  <div className="col-md-4">
                    <div style={{ backgroundColor: "white", padding: "20px", borderRadius: "10px", boxShadow: "0 2px 4px rgba(0,0,0,0.05)" }}>
                      <h5 className="mb-3" style={{ color: "#001f3f", borderBottom: "2px solid #e9ecef", paddingBottom: "10px" }}>
                        <i className="fas fa-info-circle me-2"></i>Recipe Information
                      </h5>

                      <div className="mb-3">
                        <strong>Week Period:</strong><br />
                        <span style={{ fontSize: "14px", color: "#6c757d" }}>
                          {new Date(detailsData.weekStartDate).toLocaleDateString()} - {new Date(detailsData.weekEndDate).toLocaleDateString()}
                        </span>
                      </div>

                      <div className="mb-3">
                        <strong>Status:</strong><br />
                        <span className={`badge ${detailsData.isActive ? 'bg-success' : 'bg-secondary'}`} style={{ fontSize: "14px" }}>
                          {detailsData.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </div>

                      <div className="mb-3">
                        <strong>Created By:</strong><br />
                        <span style={{ fontSize: "14px", color: "#6c757d" }}>
                          {detailsData.createdBy?.name}<br />
                          <small>{detailsData.createdBy?.email}</small>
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