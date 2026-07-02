import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';
import { Heart, MessageCircle } from 'lucide-react';

export default function Home() {
    const [posts, setPosts] = useState([]);
    const [newPost, setNewPost] = useState('');
    const [loading, setLoading] = useState(true);
    const token = localStorage.getItem('token');
    const user = JSON.parse(localStorage.getItem('user'));

    const fetchPosts = async () => {
        try {
            const res = await api.get('/posts');
            setPosts(res.data);
            setLoading(false);
        } catch (error) {
            console.error("Error fetching posts", error);
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPosts();
    }, []);

    const handleCreatePost = async (e) => {
        e.preventDefault();
        if (!newPost.trim()) return;
        try {
            await api.post('/posts', { content: newPost });
            setNewPost('');
            fetchPosts(); // refresh feed
        } catch (error) {
            console.error("Error creating post", error);
        }
    };

    const handleLike = async (postId) => {
        if (!token) return alert("Please login to like posts");
        try {
            await api.post(`/posts/${postId}/like`);
            fetchPosts(); // refresh feed to update likes count
        } catch (error) {
            console.error("Error liking post", error);
        }
    };

    if (loading) return <div className="container" style={{textAlign: 'center'}}>Loading feed...</div>;

    return (
        <div className="container">
            {token && (
                <div className="card create-post-card">
                    <form onSubmit={handleCreatePost}>
                        <div className="input-group">
                            <textarea 
                                className="input-field" 
                                placeholder="What's on your mind?" 
                                value={newPost}
                                onChange={(e) => setNewPost(e.target.value)}
                            ></textarea>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                            <button type="submit" className="btn">Post</button>
                        </div>
                    </form>
                </div>
            )}

            <div className="feed">
                {posts.map(post => (
                    <div key={post.id} className="card">
                        <div className="post-header">
                            <img src={post.avatar} alt={post.username} className="avatar" />
                            <div className="post-meta">
                                <h3><Link to={`/profile/${post.username}`} style={{color: 'var(--text-main)', textDecoration: 'none'}}>{post.username}</Link></h3>
                                <span>{new Date(post.created_at).toLocaleString()}</span>
                            </div>
                        </div>
                        <div className="post-content">
                            {post.content}
                        </div>
                        <div className="post-actions">
                            <button className="action-btn" onClick={() => handleLike(post.id)}>
                                <Heart size={18} /> {post.likes_count}
                            </button>
                            <button className="action-btn">
                                <MessageCircle size={18} /> {post.comments_count}
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
