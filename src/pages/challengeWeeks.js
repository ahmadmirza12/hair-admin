import React, { useEffect, useState, useCallback } from "react";
import { useParams } from "react-router-dom";
import { get, post, put, del } from "../services/api";
import { Modal, Button, Spinner, Form } from "@themesberg/react-bootstrap";

const ChallengeWeeks = () => {
  const { weekId } = useParams();
  const [weekData, setWeekData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [data, setData] = useState(null);
  const [tips, setTips] = useState([]);
  const [selectedTip, setSelectedTip] = useState("");
  const [showAddTipsModal, setShowAddTipsModal] = useState(false);
  const [showEditTipsModal, setShowEditTipsModal] = useState(false);
  const [showEditTipModal, setShowEditTipModal] = useState(false);
  const [editingTipId, setEditingTipId] = useState(null);
  const [recipes, setRecipes] = useState([]);
  const [selectedRecipe, setSelectedRecipe] = useState("");
  const [editTitle, setEditTitle] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [showAddDayModal, setShowAddDayModal] = useState(false);
  const [newDayNumber, setNewDayNumber] = useState("");
  const [newDayTitle, setNewDayTitle] = useState("");
  const [newDayDescription, setNewDayDescription] = useState("");
  const [newTasks, setNewTasks] = useState([{ title: "", description: "", type: "", estimatedTime: "" }]);
  const [selectedDayTips, setSelectedDayTips] = useState("");
  const [selectedDayRecipes, setSelectedDayRecipes] = useState("");

  const getWeekDetail = useCallback(async () => {
    try {
      setLoading(true);
      let cleanWeekId = weekId?.trim();
      if (cleanWeekId && cleanWeekId.includes("%")) {
        try {
          cleanWeekId = decodeURIComponent(cleanWeekId);
        } catch (decodeError) {
          console.error("Failed to decode weekId:", decodeError);
        }
      }

      const response = await get(`/admin/weeks/${encodeURIComponent(cleanWeekId)}/details`);
      if (response.data?.data?.challengeWeek) {
        setWeekData(response.data.data.challengeWeek);
        setData(response.data.data);
      } else {
        setError("Invalid response format");
      }
    } catch (error) {
      console.error("Error fetching week details:", error);
      setError(error.response?.data?.message || "Failed to fetch week details");
    } finally {
      setLoading(false);
    }
  }, [weekId]);

  const getTips = useCallback(async () => {
    try {
      const response = await get("/admin/tips");
      if (response.data?.data?.tips) {
        setTips(response.data.data.tips);
      } else {
        setError("Invalid tips response format");
      }
    } catch (error) {
      console.error("Error fetching tips:", error);
      setError(error.response?.data?.message || "Failed to fetch tips");
    }
  }, []);

  const getRecipes = useCallback(async () => {
    try {
      const response = await get("/admin/recipes");
      if (response.data?.data?.recipes) {
        setRecipes(response.data.data.recipes);
      } else {
        setError("Invalid recipes response format");
      }
    } catch (error) {
      console.error("Error fetching recipes:", error);
      setError(error.response?.data?.message || "Failed to fetch recipes");
    }
  }, []);

  const addTipToWeek = useCallback(async () => {
    if (!selectedTip) {
      alert("Please select a tip");
      return;
    }

    try {
      setLoading(true);
      let cleanWeekId = weekId?.trim();
      if (cleanWeekId && cleanWeekId.includes("%")) {
        try {
          cleanWeekId = decodeURIComponent(cleanWeekId);
        } catch (decodeError) {
          console.error("Failed to decode weekId:", decodeError);
        }
      }

      const payload = { tipId: selectedTip };
      const response = await post(`/admin/weeks/${encodeURIComponent(cleanWeekId)}/tips`, payload);

      if (response.data?.data?.challengeWeek) {
        setWeekData(response.data.data.challengeWeek);
        setData(response.data.data);
      } else {
        await getWeekDetail();
      }

      setShowAddTipsModal(false);
      setSelectedTip("");
      alert("Tip added successfully!");
    } catch (error) {
      console.error("Error adding tip:", error);
      alert(error.response?.data?.message || "Failed to add tip");
    } finally {
      setLoading(false);
    }
  }, [weekId, selectedTip, getWeekDetail]);

  const editTipToWeek = useCallback(async (tipIdToReplace = null) => {
    if (!tipIdToReplace && !selectedTip && !selectedRecipe && !editTitle && !editDescription) {
      alert("Please select a tip, recipe, or modify title/description");
      return;
    }

    try {
      setLoading(true);
      let cleanWeekId = weekId?.trim();
      if (cleanWeekId && cleanWeekId.includes("%")) {
        try {
          cleanWeekId = decodeURIComponent(cleanWeekId);
        } catch (decodeError) {
          console.error("Failed to decode weekId:", decodeError);
        }
      }

      let updatedTips = weekData?.tips?.map(tip => tip._id) || [];
      if (tipIdToReplace && selectedTip) {
        const index = updatedTips.indexOf(tipIdToReplace);
        if (index !== -1) {
          updatedTips[index] = selectedTip;
        }
      } else if (selectedTip) {
        updatedTips = [selectedTip];
      }

      const payload = {
        tips: updatedTips,
        recipes: selectedRecipe ? [selectedRecipe] : (weekData?.recipes?.map(recipe => recipe._id) || []),
        isPublished: weekData?.isPublished || false,
        title: editTitle || weekData?.title || "",
        description: editDescription || weekData?.description || "",
      };

      console.log("Updating week with payload:", payload);

      const response = await put(`/admin/weeks/${encodeURIComponent(cleanWeekId)}`, payload);

      if (response.data?.data?.challengeWeek) {
        setWeekData(response.data.data.challengeWeek);
        setData(response.data.data);
      } else {
        await getWeekDetail();
      }

      setShowEditTipsModal(false);
      setShowEditTipModal(false);
      setSelectedTip("");
      setSelectedRecipe("");
      setEditTitle("");
      setEditDescription("");
      setEditingTipId(null);
      alert("Week updated successfully!");
    } catch (error) {
      console.error("Error updating week:", error);
      alert(error.response?.data?.message || "Failed to update week");
    } finally {
      setLoading(false);
    }
  }, [weekId, selectedTip, selectedRecipe, editTitle, editDescription, weekData, getWeekDetail]);

  const deleteTipFromWeek = useCallback(async (tipId) => {
    if (!window.confirm("Are you sure you want to delete this tip from the week?")) {
      return;
    }

    try {
      setLoading(true);
      let cleanWeekId = weekId?.trim();
      if (cleanWeekId && cleanWeekId.includes("%")) {
        try {
          cleanWeekId = decodeURIComponent(cleanWeekId);
        } catch (decodeError) {
          console.error("Failed to decode weekId:", decodeError);
        }
      }

      const response = await del(`/admin/weeks/${encodeURIComponent(cleanWeekId)}/tips/${encodeURIComponent(tipId)}`);

      if (response.data?.data?.challengeWeek) {
        setWeekData(response.data.data.challengeWeek);
        setData(response.data.data);
      } else {
        await getWeekDetail();
      }

      alert("Tip deleted successfully!");
    } catch (error) {
      console.error("Error deleting tip:", error);
      alert(error.response?.data?.message || "Failed to delete tip");
    } finally {
      setLoading(false);
    }
  }, [weekId, getWeekDetail]);

  const addDayToWeek = useCallback(async () => {
    if (!newDayNumber || !newDayTitle || !newDayDescription || newTasks.some(task => !task.title || !task.description || !task.type || !task.estimatedTime)) {
      alert("Please fill in all day and task fields");
      return;
    }

    try {
      setLoading(true);
      let cleanWeekId = weekId?.trim();
      if (cleanWeekId && cleanWeekId.includes("%")) {
        try {
          cleanWeekId = decodeURIComponent(cleanWeekId);
        } catch (decodeError) {
          console.error("Failed to decode weekId:", decodeError);
        }
      }

      const payload = {
        dayNumber: parseInt(newDayNumber),
        title: newDayTitle,
        description: newDayDescription,
        tasks: newTasks.map(task => ({
          title: task.title,
          description: task.description,
          type: task.type,
          estimatedTime: parseInt(task.estimatedTime)
        })),
        tips: selectedDayTips || undefined,
        recipes: selectedDayRecipes || undefined
      };

      const response = await post(`/admin/weeks/${encodeURIComponent(cleanWeekId)}`, payload);

      if (response.data?.data?.challengeWeek) {
        setWeekData(response.data.data.challengeWeek);
        setData(response.data.data);
      } else {
        await getWeekDetail();
      }

      setShowAddDayModal(false);
      setNewDayNumber("");
      setNewDayTitle("");
      setNewDayDescription("");
      setNewTasks([{ title: "", description: "", type: "", estimatedTime: "" }]);
      setSelectedDayTips([]);
      setSelectedDayRecipes([]);
      alert("Day added successfully!");
    } catch (error) {
      console.error("Error adding day:", error);
      alert(error.response?.data?.message || "Failed to add day");
    } finally {
      setLoading(false);
    }
  }, [weekId, newDayNumber, newDayTitle, newDayDescription, newTasks, selectedDayTips, selectedDayRecipes, getWeekDetail]);

  const handleAddTask = () => {
    setNewTasks([...newTasks, { title: "", description: "", type: "", estimatedTime: "" }]);
  };

  const handleRemoveTask = (index) => {
    const updatedTasks = newTasks.filter((_, i) => i !== index);
    setNewTasks(updatedTasks);
  };

  const handleTaskChange = (index, field, value) => {
    const updatedTasks = [...newTasks];
    updatedTasks[index][field] = value;
    setNewTasks(updatedTasks);
  };

  const handleCloseAddDayModal = () => {
    setShowAddDayModal(false);
    setNewDayNumber("");
    setNewDayTitle("");
    setNewDayDescription("");
    setNewTasks([{ title: "", description: "", type: "", estimatedTime: "" }]);
    setSelectedDayTips("");
    setSelectedDayRecipes("");
  };

  useEffect(() => {
    getWeekDetail();
    getTips();
    getRecipes();
  }, [getWeekDetail, getTips, getRecipes]);

  const handleCloseEditModal = () => {
    setShowEditTipsModal(false);
    setSelectedTip("");
    setSelectedRecipe("");
    setEditTitle("");
    setEditDescription("");
  };

  const handleCloseEditTipModal = () => {
    setShowEditTipModal(false);
    setSelectedTip("");
    setEditingTipId(null);
  };

  const handleOpenEditTipModal = (tipId) => {
    setEditingTipId(tipId);
    setSelectedTip("");
    setShowEditTipModal(true);
  };

  if (loading) {
    return <div>Loading...</div>;
  }

  if (error) {
    return <div>Error: {error}</div>;
  }

  return (
    <div className="container-fluid">
      <div className="d-flex justify-content-between align-items-center py-2">
        <h2>Challenge Week Details</h2>
        <div>
          <button
            className="btn btn-primary me-2"
            onClick={() => setShowAddTipsModal(true)}
          >
            Add Tip to Week
          </button>
          <button
            className="btn btn-primary"
            onClick={() => setShowAddDayModal(true)}
          >
            Add Day to Week
          </button>
        </div>
      </div>
      {weekData && (
        <div className="row">
          <div className="col-md-8">
            <div className="card">
              <div className="card-body">
                <h5 className="card-title">{weekData.title}</h5>
                <p className="card-text">{weekData.description}</p>
                <div className="row">
                  <div className="col-md-6">
                    <p><strong>Week Number:</strong> {weekData.weekNumber}</p>
                    <p><strong>Week ID:</strong> {weekData._id}</p>
                    <p><strong>Challenge:</strong> {weekData.challengeId?.title}</p>
                    <p><strong>Status:</strong> {weekData.isPublished ? "Published" : "Draft"}</p>
                  </div>
                  <div className="col-md-6">
                    <p><strong>Start Date:</strong> {new Date(weekData.weekStartDate).toLocaleDateString()}</p>
                    <p><strong>End Date:</strong> {new Date(weekData.weekEndDate).toLocaleDateString()}</p>
                    <p><strong>Created By:</strong> {weekData.createdBy?.name}</p>
                    <p><strong>Created At:</strong> {new Date(weekData.createdAt).toLocaleDateString()}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="col-md-4">
            <div className="card">
              <div className="card-body">
                <h6 className="card-title">Week Statistics</h6>
                {data?.statistics && (
                  <>
                    <p><strong>Participants:</strong> {data.statistics.participantCount}</p>
                    <p><strong>Total Days:</strong> {data.statistics.totalDays}</p>
                    <p><strong>Total Tasks:</strong> {data.statistics.totalTasks}</p>
                    <p><strong>Recipes:</strong> {data.statistics.recipeCount}</p>
                    <p><strong>Tips:</strong> {data.statistics.tipCount}</p>
                  </>
                )}
              </div>
            </div>
          </div>
          {weekData.recipes?.length > 0 && (
            <div className="col-12 mt-4">
              <div className="card">
                <div className="card-body">
                  <div className="d-flex justify-content-between align-items-center mb-3">
                    <h6 className="card-title">Associated Recipes ({weekData.recipes.length})</h6>
                    <button
                      className="btn btn-primary btn-sm"
                      onClick={() => setShowEditTipsModal(true)}
                    >
                      Edit Week
                    </button>
                  </div>
                  <div className="row">
                    {weekData.recipes.map((recipe) => (
                      <div key={recipe._id} className="col-md-6 mb-3">
                        <div className="card h-100">
                          {recipe.image && (
                            <img
                              src={recipe.image}
                              className="card-img-top"
                              alt={recipe.title}
                              style={{ height: "200px", objectFit: "cover" }}
                            />
                          )}
                          <div className="card-body">
                            <h6 className="card-title">{recipe.title}</h6>
                            <p className="card-text small">{recipe.description}</p>
                            {recipe.videoUrl && (
                              <p>
                                <strong>Video:</strong>{" "}
                                <a href={recipe.videoUrl} target="_blank" rel="noopener noreferrer">
                                  Watch Video
                                </a>
                              </p>
                            )}
                            <p><strong>Ingredients:</strong></p>
                            <ul className="small">
                              {recipe.ingredients?.map((ingredient, idx) => (
                                <li key={idx}>
                                  {ingredient.title} - {ingredient.quantity}
                                </li>
                              ))}
                            </ul>
                            <p><strong>Steps:</strong></p>
                            <ol className="small">
                              {recipe.steps?.map((step, idx) => (
                                <li key={idx}>{step}</li>
                              ))}
                            </ol>
                            {recipe.benefits?.length > 0 && (
                              <>
                                <p><strong>Benefits:</strong></p>
                                <ul className="small">
                                  {recipe.benefits.map((benefit, idx) => (
                                    <li key={idx}>{benefit}</li>
                                  ))}
                                </ul>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
          {weekData.tips?.length > 0 && (
            <div className="col-12 mt-4">
              <div className="card">
                <div className="card-body">
                  <div className="d-flex justify-content-between align-items-center mb-3">
                    <h6 className="card-title">Week Tips ({weekData.tips.length})</h6>
                    <div>
                      <button
                        className="btn btn-primary btn-sm me-2"
                        onClick={() => setShowAddTipsModal(true)}
                      >
                        Add Tip
                      </button>
                      {/* <button
                        className="btn btn-primary btn-sm"
                        onClick={() => setShowEditTipsModal(true)}
                      >
                        Edit Week
                      </button> */}
                    </div>
                  </div>
                  <div className="row">
                    {weekData.tips.map((tip, index) => (
                      <div key={tip._id || index} className="col-md-6 mb-3">
                        <div className="card h-100">
                          <div className="card-body">
                            <div className="d-flex justify-content-between align-items-center">
                              <h6 className="card-title">{tip.title}</h6>
                              <div>
                                <button
                                  className="btn btn-warning btn-sm me-2"
                                  onClick={() => handleOpenEditTipModal(tip._id)}
                                  disabled={loading}
                                >
                                  Edit
                                </button>
                                <button
                                  className="btn btn-danger btn-sm"
                                  onClick={() => deleteTipFromWeek(tip._id)}
                                  disabled={loading}
                                >
                                  Delete
                                </button>
                              </div>
                            </div>
                            {tip.content?.length > 0 && (
                              <ul className="small">
                                {tip.content.map((contentItem, idx) => (
                                  <li key={idx}>{contentItem}</li>
                                ))}
                              </ul>
                            )}
                            <p className="small text-muted mb-0">
                              Category: {tip.category} | Created: {new Date(tip.createdAt).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
          {/* Add Tip Modal */}
          <Modal show={showAddTipsModal} onHide={() => setShowAddTipsModal(false)} size="lg">
            <Modal.Header closeButton>
              <Modal.Title>Add Tip to Week</Modal.Title>
            </Modal.Header>
            <Modal.Body>
              <div className="mb-3">
                <label className="form-label">Select Tip</label>
                <select
                  className="form-select"
                  value={selectedTip}
                  onChange={(e) => setSelectedTip(e.target.value)}
                >
                  <option value="">Choose a tip...</option>
                  {tips
                    .filter((tip) => tip.isActive)
                    .map((tip) => (
                      <option key={tip._id} value={tip._id}>
                        {tip.title} - {tip.category}
                      </option>
                    ))}
                </select>
              </div>
              {selectedTip && (
                <div className="mb-3">
                  <label className="form-label">Preview Selected Tip</label>
                  <div className="card">
                    <div className="card-body">
                      {(() => {
                        const tip = tips.find((t) => t._id === selectedTip);
                        return tip ? (
                          <>
                            <h6>{tip.title}</h6>
                            <ul>
                              {tip.content?.map((content, idx) => (
                                <li key={idx}>{content}</li>
                              ))}
                            </ul>
                            <p className="small text-muted">Category: {tip.category}</p>
                          </>
                        ) : null;
                      })()}
                    </div>
                  </div>
                </div>
              )}
            </Modal.Body>
            <Modal.Footer>
              <Button variant="secondary" onClick={() => setShowAddTipsModal(false)}>
                Cancel
              </Button>
              <Button
                variant="success"
                onClick={addTipToWeek}
                disabled={loading || !selectedTip}
              >
                {loading ? <Spinner animation="border" size="sm" /> : "Add Tip"}
              </Button>
            </Modal.Footer>
          </Modal>
          {/* Edit Week Modal */}
          <Modal show={showEditTipsModal} onHide={handleCloseEditModal} size="lg">
            <Modal.Header closeButton>
              <Modal.Title>Edit Week</Modal.Title>
            </Modal.Header>
            <Modal.Body>
              <div className="mb-3">
                <label className="form-label">Week Title</label>
                <input
                  type="text"
                  className="form-control"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  placeholder={weekData?.title || "Enter week title"}
                />
              </div>
              <div className="mb-3">
                <label className="form-label">Week Description</label>
                <textarea
                  className="form-control"
                  rows="3"
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  placeholder={weekData?.description || "Enter week description"}
                />
              </div>
              <div className="mb-3">
                <label className="form-label">Select Tip (optional)</label>
                <select
                  className="form-select"
                  value={selectedTip}
                  onChange={(e) => setSelectedTip(e.target.value)}
                >
                  <option value="">Choose a tip...</option>
                  {tips
                    .filter((tip) => tip.isActive)
                    .map((tip) => (
                      <option key={tip._id} value={tip._id}>
                        {tip.title} - {tip.category}
                      </option>
                    ))}
                </select>
              </div>
              {selectedTip && (
                <div className="mb-3">
                  <label className="form-label">Preview Selected Tip</label>
                  <div className="card">
                    <div className="card-body">
                      {(() => {
                        const tip = tips.find((t) => t._id === selectedTip);
                        return tip ? (
                          <>
                            <h6>{tip.title}</h6>
                            <ul>
                              {tip.content?.map((content, idx) => (
                                <li key={idx}>{content}</li>
                              ))}
                            </ul>
                            <p className="small text-muted">Category: {tip.category}</p>
                          </>
                        ) : null;
                      })()}
                    </div>
                  </div>
                </div>
              )}
              <div className="mb-3">
                <label className="form-label">Select Recipe (optional)</label>
                <select
                  className="form-select"
                  value={selectedRecipe}
                  onChange={(e) => setSelectedRecipe(e.target.value)}
                >
                  <option value="">Choose a recipe...</option>
                  {recipes
                    .filter((recipe) => recipe.isActive)
                    .map((recipe) => (
                      <option key={recipe._id} value={recipe._id}>
                        {recipe.title}
                      </option>
                    ))}
                </select>
              </div>
              {selectedRecipe && (
                <div className="mb-3">
                  <label className="form-label">Preview Selected Recipe</label>
                  <div className="card">
                    <div className="card-body">
                      {(() => {
                        const recipe = recipes.find((r) => r._id === selectedRecipe);
                        return recipe ? (
                          <>
                            <h6>{recipe.title}</h6>
                            <p className="small">{recipe.description}</p>
                            {recipe.image && (
                              <img
                                src={recipe.image}
                                alt={recipe.title}
                                style={{ maxHeight: "100px", objectFit: "cover" }}
                              />
                            )}
                          </>
                        ) : null;
                      })()}
                    </div>
                  </div>
                </div>
              )}
            </Modal.Body>
            <Modal.Footer>
              <Button variant="secondary" onClick={handleCloseEditModal}>
                Cancel
              </Button>
              <Button
                variant="primary"
                onClick={() => editTipToWeek()}
                disabled={loading || (!selectedTip && !selectedRecipe && !editTitle && !editDescription)}
              >
                {loading ? <Spinner animation="border" size="sm" /> : "Update Week"}
              </Button>
            </Modal.Footer>
          </Modal>
          {/* Edit Tip Modal */}
          <Modal show={showEditTipModal} onHide={handleCloseEditTipModal} size="lg">
            <Modal.Header closeButton>
              <Modal.Title>Edit Tip</Modal.Title>
            </Modal.Header>
            <Modal.Body>
              <div className="mb-3">
                <label className="form-label">Select New Tip</label>
                <select
                  className="form-select"
                  value={selectedTip}
                  onChange={(e) => setSelectedTip(e.target.value)}
                >
                  <option value="">Choose a tip...</option>
                  {tips
                    .filter((tip) => tip.isActive)
                    .map((tip) => (
                      <option key={tip._id} value={tip._id}>
                        {tip.title} - {tip.category}
                      </option>
                    ))}
                </select>
              </div>
              {selectedTip && (
                <div className="mb-3">
                  <label className="form-label">Preview Selected Tip</label>
                  <div className="card">
                    <div className="card-body">
                      {(() => {
                        const tip = tips.find((t) => t._id === selectedTip);
                        return tip ? (
                          <>
                            <h6>{tip.title}</h6>
                            <ul>
                              {tip.content?.map((content, idx) => (
                                <li key={idx}>{content}</li>
                              ))}
                            </ul>
                            <p className="small text-muted">Category: {tip.category}</p>
                          </>
                        ) : null;
                      })()}
                    </div>
                  </div>
                </div>
              )}
            </Modal.Body>
            <Modal.Footer>
              <Button variant="secondary" onClick={handleCloseEditTipModal}>
                Cancel
              </Button>
              <Button
                variant="primary"
                onClick={() => editTipToWeek(editingTipId)}
                disabled={loading || !selectedTip}
              >
                {loading ? <Spinner animation="border" size="sm" /> : "Update Tip"}
              </Button>
            </Modal.Footer>
          </Modal>
          {/* Add Day Modal */}
          <Modal show={showAddDayModal} onHide={handleCloseAddDayModal} size="lg" centered>
            <Modal.Header closeButton className="bg-primary text-white">
              <Modal.Title className="d-flex align-items-center">
                <i className="bi bi-plus-circle me-2"></i>
                Add New Day to Challenge Week
              </Modal.Title>
            </Modal.Header>
            <Modal.Body className="p-4">
              <Form>
                {/* Basic Day Information */}
                <div className="row mb-4">
                  <div className="col-md-4">
                    <Form.Group>
                      <Form.Label className="fw-bold text-primary">
                        <i className="bi bi-hash me-1"></i>
                        Day Number
                      </Form.Label>
                      <Form.Control
                        type="number"
                        value={newDayNumber}
                        onChange={(e) => setNewDayNumber(e.target.value)}
                        placeholder="Enter day number (e.g., 1, 2, 3...)"
                        className="form-control-lg"
                        min="1"
                      />
                    </Form.Group>
                  </div>
                  <div className="col-md-8">
                    <Form.Group>
                      <Form.Label className="fw-bold text-primary">
                        <i className="bi bi-tag me-1"></i>
                        Day Title
                      </Form.Label>
                      <Form.Control
                        type="text"
                        value={newDayTitle}
                        onChange={(e) => setNewDayTitle(e.target.value)}
                        placeholder="Enter a catchy title for this day"
                        className="form-control-lg"
                      />
                    </Form.Group>
                  </div>
                </div>

                {/* Day Description */}
                <Form.Group className="mb-4">
                  <Form.Label className="fw-bold text-primary">
                    <i className="bi bi-card-text me-1"></i>
                    Day Description
                  </Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={4}
                    value={newDayDescription}
                    onChange={(e) => setNewDayDescription(e.target.value)}
                    placeholder="Describe what participants will learn or accomplish on this day..."
                    className="form-control-lg"
                    style={{ resize: 'vertical' }}
                  />
                </Form.Group>

                {/* Tasks Section */}
                <div className="mb-4">
                  <div className="d-flex justify-content-between align-items-center mb-3">
                    <h5 className="text-primary mb-0">
                      <i className="bi bi-check-circle me-2"></i>
                      Daily Tasks
                    </h5>
                    <Button
                      variant="outline-primary"
                      size="sm"
                      onClick={handleAddTask}
                      className="d-flex align-items-center"
                    >
                      <i className="bi bi-plus-circle me-1"></i>
                      Add Task
                    </Button>
                  </div>

                  <div className="row">
                    {newTasks.map((task, index) => (
                      <div key={index} className="col-md-6 mb-3">
                        <div className="card border-primary">
                          <div className="card-body">
                            <div className="d-flex justify-content-between align-items-start mb-2">
                              <h6 className="card-title text-primary mb-0">Task {index + 1}</h6>
                              <Button
                                variant="outline-danger"
                                size="sm"
                                onClick={() => handleRemoveTask(index)}
                                disabled={newTasks.length === 1}
                              >
                                <i className="bi bi-trash"></i>
                              </Button>
                            </div>

                            <div className="row g-2">
                              <div className="col-12">
                                <Form.Control
                                  type="text"
                                  value={task.title}
                                  onChange={(e) => handleTaskChange(index, "title", e.target.value)}
                                  placeholder="Task title"
                                  className="mb-2"
                                />
                              </div>
                              <div className="col-12">
                                <Form.Control
                                  as="textarea"
                                  rows={2}
                                  value={task.description}
                                  onChange={(e) => handleTaskChange(index, "description", e.target.value)}
                                  placeholder="Task description"
                                  className="mb-2"
                                />
                              </div>
                              <div className="col-6">
                                <Form.Select
                                  value={task.type}
                                  onChange={(e) => handleTaskChange(index, "type", e.target.value)}
                                >
                                  <option value="">Select task type</option>
                                  <option value="hair_care">Hair Care</option>
                                  <option value="styling">Styling</option>
                                  <option value="maintenance">Maintenance</option>
                                  <option value="exercise">Exercise</option>
                                  <option value="nutrition">Nutrition</option>
                                  <option value="general">General</option>
                                </Form.Select>
                              </div>
                              <div className="col-6">
                                <Form.Control
                                  type="number"
                                  value={task.estimatedTime}
                                  onChange={(e) => handleTaskChange(index, "estimatedTime", e.target.value)}
                                  placeholder="Minutes"
                                  min="1"
                                />
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Tips and Recipes Selection */}
                <div className="row">
                  <div className="col-md-6">
                    <Form.Group className="mb-3">
                      <Form.Label className="fw-bold text-success">
                        <i className="bi bi-lightbulb me-1"></i>
                        Select Tips (Optional)
                      </Form.Label>
                      <Form.Select
                        value={selectedDayTips}
                        onChange={(e) => setSelectedDayTips(e.target.value)}
                        className="form-select-lg"
                      >
                        <option value="">Choose a tip...</option>
                        {tips
                          .filter((tip) => tip.isActive)
                          .map((tip) => (
                            <option key={tip._id} value={tip._id}>
                              {tip.title} - {tip.category}
                            </option>
                          ))}
                      </Form.Select>
                    </Form.Group>
                  </div>

                  <div className="col-md-6">
                    <Form.Group className="mb-3">
                      <Form.Label className="fw-bold text-info">
                        <i className="bi bi-egg-fried me-1"></i>
                        Select Recipes (Optional)
                      </Form.Label>
                      <Form.Select
                        value={selectedDayRecipes}
                        onChange={(e) => setSelectedDayRecipes(e.target.value)}
                        className="form-select-lg"
                      >
                        <option value="">Choose a recipe...</option>
                        {recipes
                          .filter((recipe) => recipe.isActive)
                          .map((recipe) => (
                            <option key={recipe._id} value={recipe._id}>
                              {recipe.title}
                            </option>
                          ))}
                      </Form.Select>
                    </Form.Group>
                  </div>
                </div>
              </Form>
            </Modal.Body>
            <Modal.Footer className="bg-light">
              <Button variant="secondary" onClick={handleCloseAddDayModal} className="px-4">
                <i className="bi bi-x-circle me-2"></i>
                Cancel
              </Button>
              <Button
                variant="success"
                onClick={addDayToWeek}
                disabled={loading || !newDayNumber || !newDayTitle || !newDayDescription}
                className="px-4"
              >
                {loading ? (
                  <>
                    <Spinner animation="border" size="sm" className="me-2" />
                    Adding Day...
                  </>
                ) : (
                  <>
                    <i className="bi bi-plus-circle me-2"></i>
                    Add Day to Week
                  </>
                )}
              </Button>
            </Modal.Footer>
          </Modal>
        </div>
      )}
    </div>
  );
};

export default React.memo(ChallengeWeeks);