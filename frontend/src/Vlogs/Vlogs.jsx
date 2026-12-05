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
        const data = await response.json();
        setTopVlogs(data);
      }
    } catch (e) {
      console.log("Eroare la leaderboard:", e);
    }
  }

  async function loadVlogs(tagsList) {
    try {
      let url = server + "/vlogs";
      if (tagsList && tagsList.length > 0) {
        url = server + "/vlogs?tags=" + tagsList.join(",");
      }

      const response = await fetch(url);
      if (response.ok) {
        const data = await response.json();
        setVlogs(data);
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
        const data = await response.json();
        setAvailableTags(data);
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
    const val = e.target.value;
    setTagSearch(val);
    loadTags(val);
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
        headers: {
          Authorization: "Bearer " + token,
        },
      });

      const data = await response.json();

      if (response.ok) {
        const vlogsActualizate = [];
        for (let i = 0; i < vlogs.length; i++) {
          if (vlogs[i]._id === vlogId) {
            vlogsActualizate.push({ ...vlogs[i], likes: data.likes });
          } else {
            vlogsActualizate.push(vlogs[i]);
          }
        }
        setVlogs(vlogsActualizate);

        if (openedVlog && openedVlog._id === vlogId) {
          setOpenedVlog({ ...openedVlog, likes: data.likes });
        }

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
        const vlogDetalii = await response.json();
        setOpenedVlog(vlogDetalii);

        const vlogsActualizate = [];
        for (let i = 0; i < vlogs.length; i++) {
          if (vlogs[i]._id === vlogId) {
            vlogsActualizate.push(vlogDetalii);
          } else {
            vlogsActualizate.push(vlogs[i]);
          }
        }
        setVlogs(vlogsActualizate);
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
        headers: {
          Authorization: "Bearer " + token,
        },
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
    if (!currentUserId || !vlog.likes) {
      return false;
    }
    for (let i = 0; i < vlog.likes.length; i++) {
      if (vlog.likes[i].toString() === currentUserId) {
        return true;
      }
    }
    return false;
  }

  function getLikesCount(vlog) {
    if (vlog.likes) {
      return vlog.likes.length;
    }
    return 0;
  }

  function getLikeClass(vlog) {
    if (hasLiked(vlog)) {
      return "like-btn liked";
    }
    return "like-btn";
  }

  function getBigLikeClass(vlog) {
    if (hasLiked(vlog)) {
      return "like-btn like-btn-big liked";
    }
    return "like-btn like-btn-big";
  }

  function getLikeTitle(vlog) {
    if (hasLiked(vlog)) {
      return "Unlike";
    }
    return "Like";
  }

  function getTagPillClass(tag) {
    if (selectedTags.includes(tag)) {
      return "filter-tag-pill active";
    }
    return "filter-tag-pill";
  }

  function scrollList(id, direction) {
    const el = document.getElementById(id);

    if (el) {
      el.scrollBy({ left: direction * el.clientWidth, behavior: "smooth" });
    }
  }

  function timeAgo(dateString) {
    if (!dateString) {
      return "";
    }

    const seconds = Math.floor((Date.now() - new Date(dateString)) / 1000);
    if (seconds < 60) {
      return "acum cateva secunde";
    }

    const minutes = Math.floor(seconds / 60);

    if (minutes < 60) {
      return minutes + " min ago";
    }

    const hours = Math.floor(minutes / 60);

    if (hours < 24) {
      return hours + "h ago";
    }

    const days = Math.floor(hours / 24);

    return days + " days ago";
  }

  function renderCard(vlog) {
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
            className={getLikeClass(vlog)}
            onClick={(e) => handleLike(e, vlog._id)}
            title={getLikeTitle(vlog)}
          >
            <img src={turtleIcon} alt="Like" />
            <span>{getLikesCount(vlog)}</span>
          </button>
        </div>

        <p className="feed-card-views">{vlog.views} views</p>

        <div className="feed-card-tags">
          <span className="tags-label">Tags:</span>
          {vlog.tags &&
            vlog.tags.map((tag, idx) => (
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
    const cautareMica = searchText.toLowerCase();
    if (titluMic.includes(cautareMica)) {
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
      <div className="carousel-wrap">
        <button
          type="button"
          className="carousel-arrow left"
          onClick={() => scrollList("feed-list", -1)}
        >
          ‹
        </button>

        <div className="feed-grid" id="feed-list">
          {vlogsCautate.map((vlog) => renderCard(vlog))}
        </div>

        <button
          type="button"
          className="carousel-arrow right"
          onClick={() => scrollList("feed-list", 1)}
        >
          ›
        </button>
      </div>
    );
  }
  
  let modalMedia = null;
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
            </button>

            {modalMedia}

            <div className="vlog-modal-titlerow">
              <h2>{openedVlog.title}</h2>

              <button
                type="button"
                className={getBigLikeClass(openedVlog)}
                onClick={(e) => handleLike(e, openedVlog._id)}
              >
                <img src={turtleIcon} alt="Like" />
                <span>{getLikesCount(openedVlog)}</span>
              </button>
            </div>

            <div className="vlog-modal-meta">
              <span>{openedVlog.views} views</span>
              <span>{timeAgo(openedVlog.createdAt)}</span>
              <span className="vlog-modal-tags">
                <span className="tags-label">Tags:</span>
                {openedVlog.tags &&
                  openedVlog.tags.map((tag, idx) => (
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