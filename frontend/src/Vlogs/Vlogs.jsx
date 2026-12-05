import { useState, useEffect } from "react";
import "./Vlogs.css";
import turtleIcon from "../assets/turtle.png";
import placeholderImg from "../assets/placeholder.png";

export default function Vlogs() {
  const server = "http://localhost:6969";
  const [vlogs, setVlogs] = useState([]);
  const [topVlogs, setTopVlogs] = useState([]);
  const [searchText, setSearchText] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [availableTags, setAvailableTags] = useState([]);
  const [tagSearch, setTagSearch] = useState("");
  const [selectedTags, setSelectedTags] = useState([]);
  const [openedVlog, setOpenedVlog] = useState(null);

  let currentUser = null;
  const savedUser = localStorage.getItem("user");
  if (savedUser) {
    currentUser = JSON.parse(savedUser);
  }

  let currentUserId = null;
  if (currentUser) {
    currentUserId = currentUser.id || currentUser._id;
  }

  async function loadLeaderboard() {
    try {
      const response = await fetch(server + "/vlogs/top");
      if (response.ok) {
        setTopVlogs(await response.json());
      }
    } catch (e) {
      console.log("Eroare la leaderboard:", e);
    }
  }

  async function loadVlogs(tagsList) {
    try {
      let url = server + "/vlogs";
      if (tagsList.length > 0) {
        url = server + "/vlogs?tags=" + tagsList.join(",");
      }

      const response = await fetch(url);
      if (response.ok) {
        setVlogs(await response.json());
      }
    } catch (e) {
      console.log("Eroare la incarcarea vlogurilor:", e);
    }
  }

  async function loadTags(searchQuery) {
    try {
      let url = server + "/tags";
      if (searchQuery) {
        url = server + "/tags?search=" + searchQuery;
      }

      const response = await fetch(url);
      if (response.ok) {
        setAvailableTags(await response.json());
      }
    } catch (e) {
      console.log("Eroare la tag-uri:", e);
    }
  }

  useEffect(() => {
    loadLeaderboard();
    loadVlogs([]);
    loadTags("");
  }, []);

  function handleTagSearchChange(e) {
    setTagSearch(e.target.value);
    loadTags(e.target.value);
  }

  function toggleFilterTag(tag) {
    let listaNoua = [];
    if (selectedTags.includes(tag)) {
      for (let i = 0; i < selectedTags.length; i++) {
        if (selectedTags[i] !== tag) {
          listaNoua.push(selectedTags[i]);
        }
      }
    } else {
      listaNoua = [...selectedTags, tag];
    }

    setSelectedTags(listaNoua);
    loadVlogs(listaNoua);
  }

  function clearFilters() {
    setSelectedTags([]);
    setTagSearch("");
    loadTags("");
    loadVlogs([]);
  }

  function getTagPillClass(tag) {
    if (selectedTags.includes(tag)) {
      return "filter-tag-pill active";
    }
    return "filter-tag-pill";
  }

  async function handleLike(e, vlogId) {
    e.stopPropagation();

    const token = localStorage.getItem("token");
    if (!token) {
      alert("Trebuie sa fii logat ca sa dai like!");
      return;
    }

    try {
      const response = await fetch(server + "/vlogs/" + vlogId + "/like", {
        method: "POST",
        headers: { Authorization: "Bearer " + token },
      });
      const data = await response.json();

      if (response.ok) {
        if (openedVlog && openedVlog._id === vlogId) {
          setOpenedVlog({ ...openedVlog, likes: data.likes });
        }
        loadVlogs(selectedTags);
        loadLeaderboard();
      } else {
        alert(data.message || "Eroare la like!");
      }
    } catch (e) {
      alert("Nu s-a putut conecta la server!");
    }
  }

  async function handleOpenVlog(vlogId) {
    try {
      const response = await fetch(server + "/vlogs/" + vlogId);
      if (response.ok) {
        setOpenedVlog(await response.json());
        loadVlogs(selectedTags);
        loadLeaderboard();
      }
    } catch (e) {
      console.log("Eroare la deschiderea vlogului:", e);
    }
  }

  async function handleAdminDelete(vlogId) {
    const token = localStorage.getItem("token");

    try {
      const response = await fetch(server + "/vlogs/" + vlogId, {
        method: "DELETE",
        headers: { Authorization: "Bearer " + token },
      });

      if (response.ok) {
        alert("Postare stearsa de Admin!");
        setOpenedVlog(null);
        loadVlogs(selectedTags);
        loadLeaderboard();
      } else {
        alert("Nu ai permisiunea sa stergi acest vlog!");
      }
    } catch (e) {
      alert("Nu s-a putut conecta la server!");
    }
  }

  function hasLiked(vlog) {
    if (!currentUserId) {
      return false;
    }
    for (let i = 0; i < vlog.likes.length; i++) {
      if (vlog.likes[i].toString() === currentUserId) {
        return true;
      }
    }
    return false;
  }

  function renderCard(vlog) {
    let likeClass = "like-btn";
    if (hasLiked(vlog)) {
      likeClass = "like-btn liked";
    }

    return (
      <div
        key={vlog._id}
        className="feed-card"
        onClick={() => handleOpenVlog(vlog._id)}
      >
        <img
          src={vlog.image || placeholderImg}
          alt={vlog.title}
          className="feed-card-img"
        />

        <div className="feed-card-header">
          <h4 className="feed-card-title">{vlog.title}</h4>

          <button
            type="button"
            className={likeClass}
            onClick={(e) => handleLike(e, vlog._id)}
          >
            <img src={turtleIcon} alt="Like" />
            <span>{vlog.likes.length}</span>
          </button>
        </div>

        <p className="feed-card-views">{vlog.views} views</p>

        <div className="feed-card-tags">
          <span className="tags-label">Tags:</span>
          {vlog.tags.map((tag, idx) => (
            <span key={idx} className="vlog-tag-badge">
              {tag}
            </span>
          ))}
        </div>
      </div>
    );
  }

  const vlogsCautate = [];
  for (let i = 0; i < vlogs.length; i++) {
    const titluMic = vlogs[i].title.toLowerCase();
    if (titluMic.includes(searchText.toLowerCase())) {
      vlogsCautate.push(vlogs[i]);
    }
  }

  let filtersLabel = "Filters";
  if (selectedTags.length > 0) {
    filtersLabel = "Filters (" + selectedTags.length + ")";
  }

  let feedContent;
  if (vlogsCautate.length === 0) {
    feedContent = <p className="no-vlogs-msg">Nu s-a gasit niciun vlog.</p>;
  } else {
    feedContent = (
      <div className="feed-grid">
        {vlogsCautate.map((vlog) => renderCard(vlog))}
      </div>
    );
  }

  let modalMedia = null;
  let modalLikeClass = "like-btn like-btn-big";
  let authorName = "Anonim";

  if (openedVlog) {
    if (openedVlog.videoUrl) {
      modalMedia = (
        <video
          src={server + openedVlog.videoUrl}
          controls
          poster={openedVlog.image || undefined}
          className="vlog-modal-img"
        />
      );
    } else {
      modalMedia = (
        <img
          src={openedVlog.image || placeholderImg}
          alt={openedVlog.title}
          className="vlog-modal-img"
        />
      );
    }

    if (hasLiked(openedVlog)) {
      modalLikeClass = "like-btn like-btn-big liked";
    }

    if (openedVlog.author) {
      authorName = openedVlog.author.fullName;
    }
  }

  return (
    <div className="bg-vlogs">
      <div className="top-search-wrapper">
        <div className="top-search-bar">
          <input
            type="text"
            placeholder="Search"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
          />
        </div>
      </div>

      <div className="vlogs-columns">
        <div className="vlogs-feed-box">
          <h2 className="section-heading">VLOGURI IT</h2>

          <div className="feed-filter-row">
            <button
              className="vlogs-dark-btn"
              onClick={() => setShowFilters(!showFilters)}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                <path d="M3 4h18l-7 8v6l-4 2v-8L3 4z" />
              </svg>
              {filtersLabel}
            </button>
          </div>

          {showFilters && (
            <div className="filters-dropdown">
              <div className="filters-top-bar">
                <input
                  type="text"
                  placeholder="Cauta tag-uri..."
                  value={tagSearch}
                  onChange={handleTagSearchChange}
                  className="tag-search-input"
                />

                {selectedTags.length > 0 && (
                  <button className="clear-filters-btn" onClick={clearFilters}>
                    Clear filters
                  </button>
                )}
              </div>

              <div className="filters-tags-list">
                {availableTags.map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    className={getTagPillClass(tag)}
                    onClick={() => toggleFilterTag(tag)}
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>
          )}

          {feedContent}
        </div>

        <div className="most-liked-box">
          <h2 className="section-heading">MOST LIKED</h2>

          <div className="leaderboard-list">
            {topVlogs.map((vlog) => renderCard(vlog))}
          </div>
        </div>
      </div>

      {openedVlog && (
        <div className="vlog-modal-bg" onClick={() => setOpenedVlog(null)}>
          <div className="vlog-modal-box" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close-btn" onClick={() => setOpenedVlog(null)}>
              ✕
            </button>

            {modalMedia}

            <div className="vlog-modal-titlerow">
              <h2>{openedVlog.title}</h2>

              <button
                type="button"
                className={modalLikeClass}
                onClick={(e) => handleLike(e, openedVlog._id)}
              >
                <img src={turtleIcon} alt="Like" />
                <span>{openedVlog.likes.length}</span>
              </button>
            </div>

            <div className="vlog-modal-meta">
              <span>{openedVlog.views} views</span>
              <span className="vlog-modal-tags">
                <span className="tags-label">Tags:</span>
                {openedVlog.tags.map((tag, idx) => (
                  <span key={idx} className="vlog-tag-badge">
                    {tag}
                  </span>
                ))}
              </span>
            </div>

            <p className="vlog-modal-desc">{openedVlog.description}</p>

            <p className="vlog-modal-author">
              Postat de: <strong>{authorName}</strong>
            </p>

            {currentUser && currentUser.role === "admin" && (
              <button
                type="button"
                className="admin-delete-btn"
                onClick={() => handleAdminDelete(openedVlog._id)}
              >
                Delete (Admin)
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}