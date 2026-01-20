import { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import './App.css'

function App() {
  const [posts, setposts] = useState([]);
  const [search, setSearch] = useState("");
  const [userIdFilter, setUserIdFilter] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
    const [postsperpage] = useState(5);
  const [debouncedSearch, setdebouncedSearch] = useState("");

  const API_URL = 'https://jsonplaceholder.typicode.com/posts';

  // debounce search
  useEffect(() => {
    const handler = setTimeout(() => {
      setdebouncedSearch(search);
    }, 500);

    return () => { clearTimeout(handler); }
  }, [search]);

  // fetch posts
  useEffect(() => {
    const fetchPosts = async () => {
      try {
        const res = await axios.get(API_URL);
        if(Array.isArray(res.data)){
          setposts(res.data);
          console.log(res.data);
        } else {
          console.error("error", res.data);
          setposts([]);
        }
      } catch(err){
        console.error("error ", err);
        setposts([]);
      }
    }
    fetchPosts();
  }, [API_URL]);

  // filter posts
  const filteredPosts =  useMemo(() => {
    return posts.filter((post) => {
      const matchesTitle = post.title
        .toLowerCase() 
        .includes(debouncedSearch.toLowerCase());
    const matchUser = userIdFilter ? post.userId === parseInt(userIdFilter) : true;
      return matchesTitle && matchUser;
    });
  }, [posts, debouncedSearch, userIdFilter]);

  // pagination
  const indexofLastPost = currentPage * postsperpage;
  const indexofFirstPost = indexofLastPost - postsperpage;
  const currentPosts = filteredPosts.slice(indexofFirstPost, indexofLastPost);
  const totalpages = Math.ceil(filteredPosts.length / postsperpage);

  return (
    <>
      <div>
    Posts
        <div>
          <input
            type="text"
            placeholder='search by title'
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div>
          <input
            type="number"
            placeholder='filter by userId'
            value={userIdFilter}
            onChange={(e) => setUserIdFilter(e.target.value)}
          />
        </div>
      </div>

      <ul>
        {currentPosts.map((post) => {
          return (
            <li key={post.id}>
              {post.title} (User {post.userId}, Id {post.id})
              <p>{post.body}</p>
            </li>
          )
        })}
      </ul>

      <div>
        <button
          onClick={() => setCurrentPage(p => Math.max(p - 1, 1))}
          disabled={currentPage === 1}
        >
          Prev
        </button>
        <span> Page {currentPage} of {totalpages} </span>
        <button
          onClick={() => setCurrentPage(p => Math.min(p + 1, totalpages))}
          disabled={currentPage === totalpages}
        >
          Next
        </button>
      </div>
    </>
  )
}

export default App;
