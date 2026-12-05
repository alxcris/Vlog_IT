import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./Profile.css";
import turtleIcon from "../assets/turtle.png";
import placeholderImg from "../assets/placeholder.png";
import cameraIcon from "../assets/camera.png";

const TAGURI = ["Travel", "Gaming", "Sidequest", "Coding", "Regie", "Random"];

export default function Profile() {
  const navigate = useNavigate();
  const server = "http://localhost:6969";
  const [user, setUser] = useState(null);
  const [vlogs, setVlogs] = useState([]);
  const [showEditProfile, setShowEditProfile] = useState(false);
  const [editName, setEditName] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [filterTags, setFilterTags] = useState([]);
  const [showCreate, setShowCreate] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [image, setImage] = useState("");
  const [videoNameFile, setVideoNameFile] = useState("");
  const [videoFile, setVideoFile] = useState(null);
  const [selectedTags, setSelectedTags] = useState([]);
  const [selectedVlog, setSelectedVlog] = useState(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editImage, setEditImage] = useState("");
  const [editTags, setEditTags] = useState([]);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login");
      return;
    }

    async function loadProfile() {
      try {
        const response = await fetch(server + "/profile", {
          headers: {
            Authorization: "Bearer " + token,
          },
        });

        if (!response.ok) {
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          navigate("/login");
          return;
        }

        const data = await response.json();
        setUser(data.user);
        setVlogs(data.vlogs);
      } catch (e) {
        alert("Nu s-a putut incarca profilul!");
      }
    }

    loadProfile();
  }, [navigate]);

  function processFile(file, setPoza) {
    if (!file) {
      return;
    }

    if (file.type.startsWith("image/")) {
      const reader = new FileReader();

      reader.onloadend = () => {
        setPoza(reader.result);
        setVideoNameFile("");
        setVideoFile(null);
      };
      reader.readAsDataURL(file);
    } else if (file.type.startsWith("video/")) {
      setVideoFile(file);
      setVideoNameFile(file.name);
      setPoza("");
    } else {
      alert("Selecteaza o poza sau un video!");
    }
  }

  function handleFileChange(e, setPoza) {
    const file = e.target.files[0];
    processFile(file, setPoza);
  }

  function handleDrop(e) {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    processFile(file, setImage);
  }

  function openEditProfile() {
    setEditName(user.fullName);
    setEditPhone(user.telephone);
    setShowEditProfile(true);
  }

  async function handleSaveProfile(e) {
    e.preventDefault();
    const token = localStorage.getItem("token");

    try {
      const response = await fetch(server + "/profile", {
        method: "PUT",
        headers: {
          "content-type": "application/json",
          Authorization: "Bearer " + token,
        },
        body: JSON.stringify({
          fullName: editName,
          telephone: editPhone,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        alert("Profil actualizat!");
        setUser(data);
        localStorage.setItem("user", JSON.stringify(data));
        setShowEditProfile(false);
      } else {
        alert(data.message || "Eroare la actualizare!");
      }
    } catch (e) {
      alert("Nu s-a putut conecta la server!");
    }
  }

  function toggleTag(tag, listaCurenta, setLista) {
    if (listaCurenta.includes(tag)) {
      const listaNoua = [];
      for (let i = 0; i < listaCurenta.length; i++) {
        if (listaCurenta[i] !== tag) {
          listaNoua.push(listaCurenta[i]);
        }
      }
      setLista(listaNoua);
    } else {
      setLista([...listaCurenta, tag]);
    }
  }

  function getTagClass(lista, tag) {
    if (lista.includes(tag)) {
      return "tag-btn active";
    }
    return "tag-btn";
  }

  function getLikesCount(vlog) {
    if (vlog.likes) {
      return vlog.likes.length;
    }
    return 0;
  }

  async function handleCreatePost(e) {
    e.preventDefault();
    const token = localStorage.getItem("token");

    try {
      const formData = new FormData();
      formData.append("title", title);
      formData.append("description", description);
      formData.append("image", image);
      formData.append("tags", JSON.stringify(selectedTags));
      if (videoFile) {
        formData.append("video", videoFile);
      }

      const response = await fetch(server + "/vlogs", {
        method: "POST",
        headers: { Authorization: "Bearer " + token },
        body: formData,
      });

      const data = await response.json();

      if (response.ok) {
        alert("Vlog postat cu succes!");
        setVlogs([data, ...vlogs]);
        setTitle("");
        setDescription("");
        setImage("");
        setVideoNameFile("");
        setVideoFile(null);
        setSelectedTags([]);
        setShowCreate(false);
      } else {
        alert(data.message || "Eroare la postarea vlogului!");
      }
    } catch (e) {
      alert("Nu s-a putut conecta la server!");
    }
  }

  function openPopup(vlog) {
    setSelectedVlog(vlog);
    setEditTitle(vlog.title);
    setEditDescription(vlog.description);
    setEditImage(vlog.image || "");
    setEditTags(vlog.tags || []);
  }

  async function handleEditVlog() {
    const token = localStorage.getItem("token");

    try {
      const response = await fetch(server + "/vlogs/" + selectedVlog._id, {
        method: "PUT",
        headers: {
          "content-type": "application/json",
          Authorization: "Bearer " + token,
        },
        body: JSON.stringify({
          title: editTitle,
          description: editDescription,
          image: editImage,
          tags: editTags,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        alert("Vlog modificat cu succes!");
        const listaNoua = [];
        for (let i = 0; i < vlogs.length; i++) {
          if (vlogs[i]._id === selectedVlog._id) {
            listaNoua.push(data);
          } else {
            listaNoua.push(vlogs[i]);
          }
        }
        setVlogs(listaNoua);
        setSelectedVlog(null);
      } else {
        alert(data.message || "Eroare la editare!");
      }
    } catch (e) {
      alert("Nu s-a putut conecta la server!");
    }
  }

  async function handleDeleteVlog() {
    const token = localStorage.getItem("token");

    try {
      const response = await fetch(server + "/vlogs/" + selectedVlog._id, {
        method: "DELETE",
        headers: {
          Authorization: "Bearer " + token,
        },
      });

      if (response.ok) {
        alert("Vlog sters!");
        const listaRamasa = [];
        for (let i = 0; i < vlogs.length; i++) {
          if (vlogs[i]._id !== selectedVlog._id) {
            listaRamasa.push(vlogs[i]);
          }
        }
        setVlogs(listaRamasa);
        setSelectedVlog(null);
      } else {
        alert("Eroare la stergere!");
      }
    } catch (e) {
      alert("Nu s-a putut conecta la server!");
    }
  }

  let unici = [];

  for (let i = 0; i < vlogs.length; i++) {
    if (vlogs[i].likes) {
      for (let j = 0; j < vlogs[i].likes.length; j++) {

        const idLike = vlogs[i].likes[j].toString();
        if (user && idLike !== user._id && !unici.includes(idLike)) {
          unici.push(idLike);
        }
      }
    }
  }
  const totalSubscribers = unici.length;

  let vloguriAfisate = [];
  if (filterTags.length === 0) {
    vloguriAfisate = vlogs;
  } else {
    for (let i = 0; i < vlogs.length; i++) {
      for (let j = 0; j < filterTags.length; j++) {
        if (vlogs[i].tags && vlogs[i].tags.includes(filterTags[j])) {
          vloguriAfisate.push(vlogs[i]);
          break;
        }
      }
    }
  }

  let vlogsContent;
  if (vloguriAfisate.length === 0) {
    vlogsContent = <p className="empty-text">Nu ai niciun vlog postat inca.</p>;
  } else {
    vlogsContent = (
      <div className="my-vlogs-grid">
        {vloguriAfisate.map((vlog) => (
          <div key={vlog._id} className="vlog-card">
            <img
              src={vlog.image || placeholderImg}
              alt={vlog.title}
              className="vlog-thumb"
              onClick={() => openPopup(vlog)}
            />

            <div className="vlog-card-bottom">
              <div>
                <p className="vlog-card-title">{vlog.title}</p>
                <div className="vlog-card-stats">
                  <span> {vlog.views}</span>
                  <span className="likes-box">
                    <img src={turtleIcon} alt="likes" />
                    {getLikesCount(vlog)}
                  </span>
                </div>
              </div>

              <button className="dots-btn" onClick={() => openPopup(vlog)}>
              </button>
            </div>
          </div>
        ))}
      </div>
    );
  }

  let uploadContent;

  if (image) {
    uploadContent = (
      <div className="uploaded-preview-wrap">
        <img src={image} alt="Preview" className="uploaded-full-img" />
        <label className="upload-pill-btn overlay-change-btn">
          Change file
          <input
            type="file"
            accept="image/*,video/*"
            onChange={(e) => handleFileChange(e, setImage)}
            hidden
          />
        </label>
      </div>
    );
  } else {
    uploadContent = (
      <div className="upload-center-content">
        <label className="upload-pill-btn">
          Upload video
          <input
            type="file"
            accept="image/*,video/*"
            onChange={(e) => handleFileChange(e, setImage)}
            hidden
          />
        </label>
        {videoNameFile && (
          <p className="video-selected-name">Selectat: {videoNameFile}</p>
        )}
      </div>
    );
  }

  return (
    <div className="bg-profile">
      <div className="profile-board">
        {user && (
          <div className="profile-header">
            <div className="profile-avatar" onClick={openEditProfile}>
              <img src={cameraIcon} alt="Avatar" className="camera-icon" />
            </div>

            <div className="profile-info">
              <h2>
                {user.fullName}
                {user.role === "admin" && <span className="admin-tag">ADMIN</span>}
              </h2>

              <div className="profile-details-row">
                <p>Subscribers : {totalSubscribers}</p>
                <p>Email: {user.email}</p>
                <p>Phone Number: {user.telephone}</p>

                <button className="profile-dark-btn" onClick={openEditProfile}>
                  Edit Profile
                </button>
              </div>
            </div>
          </div>
        )}

        <hr className="profile-line" />

        <h3 className="my-vlogs-heading">My Vlogs</h3>

        <div className="profile-controls">
          <button className="profile-dark-btn" onClick={() => setShowCreate(true)}>
            Create Post
          </button>

          <button
            className="profile-dark-btn filter-icon-btn"
            onClick={() => setShowFilters(!showFilters)}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
              <path d="M3 4h18l-7 8v6l-4 2v-8L3 4z" />
            </svg>
            Filters
          </button>
        </div>

        {showFilters && (
          <div className="filters-box">
            {TAGURI.map((tag) => (
              <button
                key={tag}
                type="button"
                className={getTagClass(filterTags, tag)}
                onClick={() => toggleTag(tag, filterTags, setFilterTags)}
              >
                {tag}
              </button>
            ))}

            {filterTags.length > 0 && (
              <button
                type="button"
                className="clear-btn"
                onClick={() => setFilterTags([])}
              >
                Reset
              </button>
            )}
          </div>
        )}

        {vlogsContent}

        {selectedVlog && (
          <div className="modal-bg" onClick={() => setSelectedVlog(null)}>
            <div className="popup-box" onClick={(e) => e.stopPropagation()}>
              <button className="close-btn" onClick={() => setSelectedVlog(null)}>
              </button>

              <div className="popup-body">
                <div className="popup-left-col">
                  <img
                    src={editImage || placeholderImg}
                    alt={selectedVlog.title}
                    className="popup-img"
                  />
                  <label className="upload-pill-btn">
                    Change image
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleFileChange(e, setEditImage)}
                      hidden
                    />
                  </label>
                </div>

                <div className="popup-inputs">
                  <div className="line-input">
                    <label>Video name:</label>
                    <input
                      type="text"
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                    />
                  </div>

                  <div className="line-input">
                    <label>Description:</label>
                    <input
                      type="text"
                      value={editDescription}
                      onChange={(e) => setEditDescription(e.target.value)}
                    />
                  </div>

                  <div className="line-input">
                    <label>Tags:</label>
                    <div className="tags-row">
                      {TAGURI.map((tag) => (
                        <button
                          type="button"
                          key={tag}
                          className={getTagClass(editTags, tag)}
                          onClick={() => toggleTag(tag, editTags, setEditTags)}
                        >
                          {tag}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="popup-buttons">
                <button className="save-btn" onClick={handleEditVlog}>
                  Save changes
                </button>
                <button className="profile-dark-btn" onClick={handleDeleteVlog}>
                  Delete video
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {showEditProfile && (
        <div className="modal-bg" onClick={() => setShowEditProfile(false)}>
          <div className="popup-box" onClick={(e) => e.stopPropagation()}>
            <button className="close-btn" onClick={() => setShowEditProfile(false)}>
            </button>

            <h3>Edit Profile</h3>

            <form onSubmit={handleSaveProfile} className="popup-inputs">
              <div className="line-input">
                <label>Email</label>
                <input type="text" value={user.email} disabled />
              </div>

              <div className="line-input">
                <label>Full Name</label>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  required
                />
              </div>

              <div className="line-input">
                <label>Telephone</label>
                <input
                  type="text"
                  value={editPhone}
                  onChange={(e) => setEditPhone(e.target.value)}
                  required
                />
              </div>

              <div className="popup-buttons">
                <button type="submit" className="save-btn">
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showCreate && (
        <div className="modal-bg" onClick={() => setShowCreate(false)}>
          <div className="create-modal-box" onClick={(e) => e.stopPropagation()}>
            <button className="create-close-btn" onClick={() => setShowCreate(false)}>
            </button>

            <form onSubmit={handleCreatePost} className="create-modal-grid">
              <div
                className="upload-drop-area"
                onDragOver={(e) => e.preventDefault()}
                onDrop={handleDrop}
              >
                {uploadContent}
              </div>

              <div className="create-right-col">
                <div className="figma-field">
                  <label>Video name:</label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                  />
                </div>

                <div className="figma-field">
                  <label>Description:</label>
                  <input
                    type="text"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    required
                  />
                </div>

                <div className="figma-field">
                  <label>Tags:</label>
                  <div className="tags-row">
                    {TAGURI.map((tag) => (
                      <button
                        type="button"
                        key={tag}
                        className={getTagClass(selectedTags, tag)}
                        onClick={() => toggleTag(tag, selectedTags, setSelectedTags)}
                      >
                        {tag}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="create-submit-wrap">
                  <button type="submit" className="post-vlog-submit-btn">
                    Post vlog
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}